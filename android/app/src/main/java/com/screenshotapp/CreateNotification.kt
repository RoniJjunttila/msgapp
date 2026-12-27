package com.screenshotapp

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import android.content.Intent
import android.os.Build
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper 
import com.fasterxml.jackson.module.kotlin.readValue
import com.screenshotapp.NewMessageNotification 
import android.app.PendingIntent

class CreateNotificationModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "CreateNotificationModule"
    }

    @ReactMethod
    fun createNotification(messageString: String, totalCount: String) {
        val mapper = jacksonObjectMapper()
        val messages: List<NotificationItem> = mapper.readValue(messageString) 
        val totalCount = totalCount.toIntOrNull() ?: 0

        val serviceIntent = Intent(reactApplicationContext, NewMessageNotification::class.java).apply {
            putExtra("messages", ArrayList(messages))
            putExtra("totalCount", totalCount)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            reactApplicationContext.startForegroundService(serviceIntent)
        } else {
            reactApplicationContext.startService(serviceIntent)
        }
    }

    @ReactMethod
    fun dismisNotification() {
        val stopSelfIntent = Intent(reactApplicationContext, NewMessageNotification::class.java).apply {
            action = "ACTION_STOP_SERVICE"
        }
    
        val stopSelfPendingIntent = PendingIntent.getService(
            reactApplicationContext, 
            1, 
            stopSelfIntent, 
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    
        try {
            stopSelfPendingIntent.send()
        } catch (e: PendingIntent.CanceledException) {
            e.printStackTrace()
        }
    }
}
