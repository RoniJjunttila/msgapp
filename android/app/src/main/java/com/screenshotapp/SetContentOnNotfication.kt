package com.screenshotapp

import android.app.Activity
import android.content.Intent
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.modules.core.DeviceEventManagerModule.RCTDeviceEventEmitter
import android.util.Log

class SetContentOnNotification(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext), ActivityEventListener {
    
    override fun getName(): String = "SetContentOnNotification"

    init {
        reactContext.addActivityEventListener(this)
    }

    override fun onNewIntent(intent: Intent?) {
        // Implement this method if you need to handle new intents
    }

    override fun onActivityResult(activity: Activity?, requestCode: Int, resultCode: Int, data: Intent?) {
        // You can emit events back to React Native or handle the activity result here
    }

    fun emitToReactNative(eventName: String, data: String) {
        Log.d("OpenChat", "emittoreactnativecalled")
        reactContext
            .getJSModule(RCTDeviceEventEmitter::class.java)
            .emit(eventName, data)
    }

    companion object {
        private var instance: SetContentOnNotification? = null
    
        fun getInstance(): SetContentOnNotification? {
            return instance
        }
    }    
}
