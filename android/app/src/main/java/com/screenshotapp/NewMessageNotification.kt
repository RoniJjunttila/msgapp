package com.screenshotapp

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import java.io.Serializable
import android.text.Html

/* 
Dismis viestit kun aukasee sovelluksen?     
Update viestit? 
Custom tyylit headerin ainakin, font size pienemmäks, timestamp iha tiny  
*/
data class NotificationItem(val title: String, val message: String, val timestamp: String) : Serializable

class NewMessageNotification : Service() {

    companion object {
        private const val NOTIFICATION_ID = 2
        private const val CHANNEL_ID = "NewMessageChannel"
    }

    override fun onBind(intent: Intent?): IBinder? {
        return null
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val messageList = intent?.getSerializableExtra("messages") as? List<NotificationItem> ?: listOf()
        val totalCount = intent?.getIntExtra("totalCount", 0) ?: 0
        if (intent?.action == "ACTION_STOP_SERVICE") {
            stopForeground(true) // Remove the notification and stop the foreground service
            stopSelf() // Stop the service entirely
            return START_NOT_STICKY
        }

        if(messageList.isNotEmpty()) {
            val notification = newMessageNotification(messageList, totalCount)
            startForeground(NOTIFICATION_ID, notification)
        }
        return START_STICKY
    }


    private fun newMessageNotification(messages: List<NotificationItem>, totalCount: Int): Notification {
        val name = "NewMessageChannel"
        val importance = NotificationManager.IMPORTANCE_HIGH
        val channel = NotificationChannel(CHANNEL_ID, name, importance).apply {
            description = "Channel description"
        }
       
        val inboxStyle = NotificationCompat.InboxStyle().also { style ->
            messages.forEach { message ->
                val formattedMessage = "<b>${message.title}:</b> ${message.message}" 
                style.addLine(Html.fromHtml(formattedMessage))
            }
        }
        
    
        /*  val bigText = items.joinToString(separator = "\n") { item -> 
        "${item.title} ${item.message} ${item.timestamp}"
        } */
        
      /*   val bigTextStyle = NotificationCompat.BigTextStyle().bigText(bigText) */
        /* 
            messages.forEach { message ->
            
            }
        */

        val stopSelfIntent = Intent(this, NewMessageNotification::class.java).apply {
            action = "ACTION_STOP_SERVICE"
        }
        val stopSelfPendingIntent = PendingIntent.getService(
            this, 
            1, 
            stopSelfIntent, 
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    
        
        val notificationManager: NotificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
    
        val openAppIntent = Intent(this, MainActivity::class.java).apply {
            action = "com.screenshotapp.ACTION_OPEN_APPLICATION"
        }
            
         val pendingIntent = PendingIntent.getActivity(
            this, 
            0, 
            openAppIntent, 
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
                // startService(new Intent(this, UpdateNotificationMessages::class.java));
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Yotta ${totalCount} messages ${messages.last().timestamp}")
            .setStyle(inboxStyle)
            .setSmallIcon(android.R.drawable.ic_menu_camera)
            .setContentIntent(pendingIntent)
            .addAction(android.R.drawable.ic_delete, "Dismiss", stopSelfPendingIntent)
            .setAutoCancel(true)
            .build()
    }
}
