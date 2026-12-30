package org.recall.probe

import android.content.Context
import androidx.work.*
import java.util.concurrent.TimeUnit

class CheckWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result = try {
        Library(applicationContext).use { library ->
            val pending = library.events(pendingOnly = true)
            if (pending.isNotEmpty() && runAttemptCount == 0) return Result.retry()
            val destination = library.destination()
            for (event in pending) {
                val record = checkNotNull(library.read(event))
                check(record.getString("eventId") == event)
                check(record.getString("account") == ACCOUNT)
                check(record.getString("device") == destination)
                library.writableDatabase.execSQL("UPDATE captures SET pending=0 WHERE event=?", arrayOf(event))
            }
        }
        Result.success()
    } catch (_: Exception) {
        Result.failure()
    }

    companion object {
        fun recover(context: Context) {
            // A generic wake-up contains no account, destination, event or content.
            // Append so a save racing the active scan cannot be stranded.
            val request = OneTimeWorkRequest.Builder(CheckWorker::class.java)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .setBackoffCriteria(BackoffPolicy.LINEAR, 10, TimeUnit.SECONDS)
                .build()
            WorkManager.getInstance(context).enqueueUniqueWork(
                "verify-local", ExistingWorkPolicy.APPEND_OR_REPLACE, request
            )
        }
    }
}
