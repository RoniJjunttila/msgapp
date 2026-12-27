package com.screenshotapp

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.ImageFormat
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Handler
import android.os.Looper
import android.util.Base64
import android.util.Log
import androidx.core.app.ActivityCompat
import com.facebook.react.bridge.*
import java.io.ByteArrayOutputStream
import java.nio.ByteBuffer
import androidx.core.content.ContextCompat
import android.graphics.PixelFormat
import android.util.DisplayMetrics;
import com.facebook.react.modules.core.DeviceEventManagerModule

class MediaProjectionModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext), ActivityEventListener {
    private var promise: Promise? = null
    private var mediaProjection: MediaProjection? = null
    private var virtualDisplay: VirtualDisplay? = null
    private var imageReader: ImageReader? = null
    private var hasCapturedScreenshot = false

    override fun getName(): String = "MediaProjectionModule"
    
    @ReactMethod
    fun startScreenCapture(promise: Promise) {
        Log.d("ScreenCaptureService", "start capturinggg")
        this.promise = promise
        val currentActivity = currentActivity ?: run {
            promise.reject("Activity doesn't exist")
            return
        }
        if (mediaProjection == null) {
            Log.d("projection", "media projection gets set")
            val mediaProjectionManager = currentActivity.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager;
            val captureIntent = mediaProjectionManager.createScreenCaptureIntent();
            ActivityCompat.startActivityForResult(currentActivity, captureIntent, SCREENSHOT_REQUEST_CODE, null); //Grant prompt
        }
    }

    @ReactMethod
    fun stopScreenCapture(promise: Promise) {
        this.promise = promise
        Log.d("ScreenCaptureService", "Stopping screen capture service")
        val currentActivity = currentActivity
        if(currentActivity != null && mediaProjection != null) {
            val serviceIntent = Intent(reactContext, ScreenCaptureService::class.java)
            reactContext.stopService(serviceIntent)
            mediaProjection?.stop()
            mediaProjection = null
        }
    }

    init {
        reactContext.addActivityEventListener(this)
    }

    override fun onNewIntent(intent: Intent?) {
        // You can leave this empty if you have no use for it
    }

    override fun onActivityResult(activity: Activity?, requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == SCREENSHOT_REQUEST_CODE) {
            Log.d("ScreenCaptureService", "first stage")
            if (resultCode == Activity.RESULT_OK && data != null) {
                Log.d("ScreenCaptureService", "second stage")
                 val mediaProjectionManager = reactContext.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager 
                try {
                    if(true) {
                        Log.d("MediaProjectionModule", "Starting ScreenCaptureService...")
                        val serviceIntent = Intent(reactContext, ScreenCaptureService::class.java)
                       ContextCompat.startForegroundService(reactContext, serviceIntent)
                       Log.d("MediaProjectionModule", "Calling getMediaProjection...")
                       mediaProjection = mediaProjectionManager.getMediaProjection(resultCode, data)
                       setupImageReaderAndCapture(0) {
                        Log.d("ScreenCaptureService", "setupImageReaderAndCapture executed")
                       }
                    } else {
                        val serviceIntent = Intent(reactContext, ScreenCaptureService::class.java)
                        ContextCompat.startForegroundService(reactContext, serviceIntent)
                    }
                } catch (e: Exception) {
                    Log.e("MediaProjectionModule", "Exception getting MediaProjection", e)    
                    promise?.reject("Exception getting MediaProjection", e.message)
                    return
                }
            } else {
                promise?.reject("Screen capture failed", "Permission not granted or an error occurred.")
            }
        }
    }
    
    fun setupImageReaderAndCapture(selector: Int, onCaptureComplete: () -> Unit) {
        hasCapturedScreenshot = false // Maybe remove?
        val metrics = reactContext.resources.displayMetrics
        val screenWidth = metrics.widthPixels
        val screenHeight = metrics.heightPixels
        imageReader = ImageReader.newInstance(screenWidth, screenHeight, PixelFormat.RGBA_8888, 2)
        virtualDisplay = mediaProjection?.createVirtualDisplay(
            "ScreenCapture",
            screenWidth,
            screenHeight,
            reactContext.resources.displayMetrics.densityDpi,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
            imageReader?.surface, null, null
        )
        Log.d("ScreenCaptureService", "Image capture function")
    
        imageReader?.setOnImageAvailableListener({ reader: ImageReader ->
            val image = reader.acquireLatestImage()
            if (image != null) {
                val planes = image.planes
                val buffer: ByteBuffer = planes[0].buffer
                val pixelStride = planes[0].pixelStride
                val rowStride = planes[0].rowStride
                val rowPadding = rowStride - pixelStride * screenWidth
    
                val bitmap = Bitmap.createBitmap(
                    screenWidth + rowPadding / pixelStride,
                    screenHeight,
                    Bitmap.Config.ARGB_8888
                )
    
                bitmap.copyPixelsFromBuffer(buffer)
    
                val croppedBitmap = Bitmap.createBitmap(bitmap, 0, 0, screenWidth, screenHeight)
    
                val byteArrayOutputStream = ByteArrayOutputStream()
                croppedBitmap.compress(Bitmap.CompressFormat.JPEG, 50, byteArrayOutputStream)
                val byteArray = byteArrayOutputStream.toByteArray()
                val encodedImage = Base64.encodeToString(byteArray, Base64.DEFAULT)
    
                if (selector == 0) {
                    promise?.resolve(encodedImage) 
                } else {
                    if (!hasCapturedScreenshot) {
                        // Emit the event with the screenshot data for indirect calls like BroadcastReceiver
                        reactContext
                            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                            .emit("ScreenshotEvent", encodedImage)
                        hasCapturedScreenshot = true
                    }
                }
    
                image.close()
                bitmap.recycle() // Recycle bitmap to free memory
                croppedBitmap.recycle() // Recycle cropped bitmap to free memory
            } else {
                Log.e("MediaProjectionModule", "Failed to acquire latest image")
                if (selector == 0) {
                    promise?.reject("Image Capture Failure", "Failed to acquire latest image")
                }
            }
            onCaptureComplete()
        }, Handler(Looper.getMainLooper()))
    }

    private fun cleanup() {
        virtualDisplay?.release()
        imageReader?.close()
        mediaProjection?.stop()
        // Reset objects to null if necessary
        virtualDisplay = null
        imageReader = null
        mediaProjection = null
    }

    companion object {
        const val SCREENSHOT_REQUEST_CODE = 10001

        private var instance: MediaProjectionModule? = null

        fun getInstance(): MediaProjectionModule? {
            return instance
        }
    }

    init {
        instance = this
    }
}
