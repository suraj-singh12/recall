package org.recall.probe

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import android.util.Base64
import net.zetetic.database.DatabaseErrorHandler
import net.zetetic.database.sqlcipher.SQLiteDatabase
import java.io.Closeable
import java.io.File
import java.security.KeyStore
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

object Vault {
    private const val ALIAS = "recall-probe-db-v2"
    private val binding = "recall/library.db/v2".toByteArray()

    init {
        System.loadLibrary("sqlcipher")
    }

    fun key(create: Boolean): SecretKey {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        val existing = store.getKey(ALIAS, null)
        if (existing != null) return existing as SecretKey
        check(create)
        val spec = KeyGenParameterSpec.Builder(ALIAS,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build()
        return KeyGenerator.getInstance("AES", "AndroidKeyStore").run {
            init(spec)
            generateKey()
        }
    }

    fun wrap(secret: ByteArray, wrappingKey: SecretKey): ByteArray {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, wrappingKey)
        cipher.updateAAD(binding)
        check(cipher.iv.size == 12)
        return cipher.iv + cipher.doFinal(secret)
    }

    fun unwrap(bytes: ByteArray, wrappingKey: SecretKey): ByteArray {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, wrappingKey, GCMParameterSpec(128, bytes, 0, 12))
        cipher.updateAAD(binding)
        return cipher.doFinal(bytes, 12, bytes.size - 12)
    }

    fun envelope(context: Context) = AtomicFile(File(context.noBackupFilesDir, "library.wrap"))

    // Serialize first-time key creation with the initial database save.
    @Synchronized
    fun wrapEvent(context: Context, event: String): ByteArray {
        val fresh = !envelope(context).baseFile.exists() && !context.getDatabasePath("library.db").exists()
        return wrap(event.toByteArray(), key(fresh))
    }

    @Synchronized
    fun open(context: Context): Handle {
        val file = context.getDatabasePath("library.db")
        val wrapped = envelope(context)
        // Never adopt an existing unkeyed file or generate a replacement key on read failure.
        if (!wrapped.baseFile.exists()) {
            check(!file.exists())
            val secret = ByteArray(32).also { SecureRandom().nextBytes(it) }
            val bytes = try { wrap(secret, key(true)) } finally { secret.fill(0) }
            val output = wrapped.startWrite()
            try {
                output.write(bytes)
                wrapped.finishWrite(output)
            } catch (error: Exception) {
                wrapped.failWrite(output)
                throw error
            }
        }
        val secret = unwrap(wrapped.readFully(), key(false))
        return try {
            openFile(file, secret, if (file.exists()) SQLiteDatabase.OPEN_READWRITE else SQLiteDatabase.CREATE_IF_NECESSARY)
        } finally {
            secret.fill(0)
        }
    }

    // SQLCipher retains the input array for additional pooled connections (including WAL).
    class Handle(val db: SQLiteDatabase, private val passphrase: ByteArray) : Closeable {
        override fun close() {
            try {
                db.close()
            } finally {
                passphrase.fill(0)
            }
        }
    }

    private fun openFile(file: File, secret: ByteArray, flags: Int): Handle {
        require(secret.size == 32)
        val passphrase = Base64.encode(secret, Base64.NO_WRAP)
        // Override the default corruption handler, which may delete the database.
        val refuse = DatabaseErrorHandler { _, error -> throw error }
        val db = try {
            SQLiteDatabase.openDatabase(file.path, passphrase, null, flags, refuse, null)
        } catch (error: Exception) {
            passphrase.fill(0)
            throw error
        }
        val handle = Handle(db, passphrase)
        try {
            db.rawQuery("PRAGMA cipher_version", emptyArray<String>()).use {
                check(it.moveToFirst() && it.getString(0).isNotBlank())
            }
            db.rawQuery("SELECT count(*) FROM sqlite_master", emptyArray<String>()).use { check(it.moveToFirst()) }
            return handle
        } catch (error: Exception) {
            handle.close()
            throw error
        }
    }
}
