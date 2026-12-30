package org.recall.probe

import android.content.Context
import androidx.work.*
import java.util.concurrent.TimeUnit

class CheckWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        val event = inputData.getString("event") ?: return Result.failure()
        // Inject one transient failure. This job never transmits content.
        if (runAttemptCount == 0) return Result.retry()
        return try {
            Library(applicationContext).use { library ->
                check(library.read(event)?.getString("eventId") == event)
                library.writableDatabase.execSQL("UPDATE captures SET pending=0 WHERE event=?", arrayOf(event))
            }
            Result.success()
        } catch (_: Exception) {
            Result.failure()
        }
    }

    companion object {
        fun recover(context: Context) {
            val manager = WorkManager.getInstance(context)
            Library(context).use { library ->
                for (id in library.events(pendingOnly = true)) {
                    val request = OneTimeWorkRequest.Builder(CheckWorker::class.java)
                        .setInputData(Data.Builder().putString("event", id).build())
                        .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                        .setBackoffCriteria(BackoffPolicy.LINEAR, 10, TimeUnit.SECONDS)
                        .build()
                    manager.enqueueUniqueWork(id, ExistingWorkPolicy.KEEP, request)
                }
            }
        }
    }
}
