package com.focuslock

import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import com.facebook.react.bridge.*

class AppBlockerModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "AppBlocker"

    private fun getPrefs(): SharedPreferences =
        reactApplicationContext.getSharedPreferences("focuslock_blocked", Context.MODE_PRIVATE)

    @ReactMethod
    fun setBlockedApps(packages: ReadableArray, promise: Promise) {
    val set = mutableSetOf<String>()
    for (i in 0 until packages.size()) {
        val pkg = packages.getString(i) ?: continue  // ← zmiana
        set.add(pkg)
    }
    getPrefs().edit().putStringSet("blocked_packages", set).apply()
    promise.resolve(true)
    }

    @ReactMethod
    fun getBlockedApps(promise: Promise) {
        val set = getPrefs().getStringSet("blocked_packages", emptySet()) ?: emptySet()
        val arr = Arguments.createArray()
        set.forEach { arr.pushString(it) }
        promise.resolve(arr)
    }

    @ReactMethod
    fun setBlockingEnabled(enabled: Boolean, promise: Promise) {
        getPrefs().edit().putBoolean("blocking_enabled", enabled).apply()
        promise.resolve(true)
    }

    @ReactMethod
    fun isAccessibilityEnabled(promise: Promise) {
        val enabled = android.provider.Settings.Secure.getString(
            reactApplicationContext.contentResolver,
            android.provider.Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: ""
        promise.resolve(enabled.contains(reactApplicationContext.packageName))
    }

    @ReactMethod
    fun openAccessibilitySettings(promise: Promise) {
        val intent = Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
        reactApplicationContext.startActivity(intent)
        promise.resolve(true)
    }
}