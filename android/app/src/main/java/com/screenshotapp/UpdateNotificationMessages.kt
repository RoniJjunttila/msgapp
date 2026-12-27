package com.screenshotapp

import android.content.Context
import android.os.PowerManager
import android.content.Intent
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import android.util.Log
import com.facebook.react.bridge.Arguments

class UpdateNotificationMessages : HeadlessJsTaskService() {
    override fun getTaskConfig(intent: Intent): HeadlessJsTaskConfig? {
     
        // Acquire wake lock
        val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
        val wakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "screenshottapp::BackgroundTaskNotification")
        wakeLock.acquire() 
        
        val taskConfig = if (intent.extras != null) {
            Log.d("backgroundtask", "Success")
            HeadlessJsTaskConfig(
                "SomeTaskName",
                Arguments.fromBundle(intent.extras), // or Arguments.fromBundle(intent.extras)
                0, // timeout for the task -> 0 infinite
                true // optional: defines whether or not the task is allowed in foreground.
            )
        } else {
            Log.d("backgroundtask", "No extras found in the intent") 
            null
        }
        
        // Release wake lock
        wakeLock.release()
        
        return taskConfig
    }
}

