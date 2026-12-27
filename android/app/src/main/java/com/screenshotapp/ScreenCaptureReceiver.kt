package com.screenshotapp

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.util.Log
import com.screenshotapp.MediaProjectionModule 
import com.screenshotapp.NewMessageNotification
import com.screenshotapp.SetContentOnNotification

//// pitäskö kokiella viellä kerran buildaa. Voiko olla että main activity pitäs tapahtua ennen ennen ku ss voi tapahtua

class ScreenCaptureReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == "com.screenshotapp.ACTION_START_SCREEN_CAPTURE") {
            Log.d("ScreenCaptureService", "From screen capture receiver")
            
            // Delay before starting screen capture and opening MainActivity
            Handler(Looper.getMainLooper()).postDelayed({
                // Start screen capture
                MediaProjectionModule.getInstance()?.setupImageReaderAndCapture(1) {
                    Log.d("ScreenCaptureService", "From screen capture receiver")
                }
                
                // Delay before opening MainActivity
                Handler(Looper.getMainLooper()).postDelayed({
                    val openAppIntent = Intent(context, MainActivity::class.java)
                    openAppIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
                    context.startActivity(openAppIntent)
                }, 50) // Adjust delay according to your requirement
            }, 350) // Adjust delay according to your requirement
        }
        
        if(intent.action == "com.screenshotapp.ACTION_OPEN_APPLICATION") {
            val openAppIntent = Intent(context, MainActivity::class.java)
            SetContentOnNotification.getInstance()?.emitToReactNative("OpenChats", "1")
            Log.d("OpenChat", "open app called")
            openAppIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
            context.startActivity(openAppIntent)
        }
    }
}


/* class ScreenCaptureReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == "com.screenshotapp.ACTION_START_SCREEN_CAPTURE") {
            Log.d("ScreenCaptureService", "From screen capture receiver")
            Handler(Looper.getMainLooper()).postDelayed({
                MediaProjectionModule.getInstance()?.setupImageReaderAndCapture(1)
            }, 100) //500
            Handler(Looper.getMainLooper()).postDelayed({
                val openAppIntent = Intent(context, MainActivity::class.java) //voisko tää tulla aktiviseksi vasta kun main activity callataan? ei ehkä kato logit
                openAppIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
                context.startActivity(openAppIntent)
            }, 250) // Screenshot delay 3000
        }
        if(intent.action == "com.screenshotapp.ACTION_OPEN_APPLICATION") {
            val openAppIntent = Intent(context, MainActivity::class.java)
            SetContentOnNotification.getInstance()?.emitToReactNative("OpenChats", "1")
            Log.d("OpenChat", "open app called")
            openAppIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
            context.startActivity(openAppIntent)
          
        }
    }
}

if (intent.action == "com.screenshotapp.ACTION_START_SCREEN_CAPTURE") { /////////aiheuttaa loopin että aukasee uudestaan ja uudestaan sovelluksen
            Log.d("ScreenCaptureService", "From screen capture receiver")
            val handler = Handler(Looper.getMainLooper())
            Log.d("ScreenCaptureService", "setupImageReaderAndCapture executed")
            MediaProjectionModule.getInstance()?.setupImageReaderAndCapture(1) {
                handler.postDelayed({
                    val openAppIntent = Intent(context, MainActivity::class.java)
                    openAppIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
                    context.startActivity(openAppIntent) 
                    Log.d("ScreenCaptureService", "MainActivity started")
                }, 150) // This delay should be the remaining time to achieve the desired 250ms after the initial 100ms
            }
        }

 */