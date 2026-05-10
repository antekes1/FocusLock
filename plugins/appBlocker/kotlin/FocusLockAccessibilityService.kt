package com.focuslock

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.content.Intent
import android.view.accessibility.AccessibilityEvent

import java.text.SimpleDateFormat
import java.util.Date          
import java.util.Locale

class FocusLockAccessibilityService : AccessibilityService() {

    override fun onServiceConnected() {
        super.onServiceConnected()
        val info = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            notificationTimeout = 100
        }
        serviceInfo = info
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return

        checkAndResetIfNewDay()

        val prefs = getSharedPreferences("focuslock_blocked", Context.MODE_PRIVATE)
        val isEnabled = prefs.getBoolean("blocking_enabled", false)
        if (!isEnabled) return

        val packageName = event.packageName?.toString() ?: return

        // Ignoruj własną aplikację i launcher żeby nie zapętlić overlay
        if (packageName == applicationContext.packageName) return
        if (packageName == "com.android.launcher3") return

        val blocked = prefs.getStringSet("blocked_packages", emptySet()) ?: emptySet()

        if (blocked.contains(packageName)) {
            val intent = Intent(this, BlockOverlayActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra("blocked_package", packageName)
            }
            startActivity(intent)
        }
    }

    private fun checkAndResetIfNewDay() {
        // Używamy tego samego SharedPreferences co MMKV — "focuslock_blocked"
        val prefs = getSharedPreferences("focuslock_blocked", Context.MODE_PRIVATE)
        val lastReset = prefs.getString("last_reset_date_native", "")
        val today = SimpleDateFormat("EEE MMM dd yyyy", Locale.US).format(Date())

        if (lastReset == today) return

        prefs.edit()
            .putBoolean("blocking_enabled", true)
            .putString("last_reset_date_native", today)
            .apply()
    }

    override fun onInterrupt() {}
}