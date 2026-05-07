package com.focuslock

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle

class BlockOverlayActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        goToBlockScreen()
    }

    private fun goToBlockScreen() {
        val intent = Intent(
            Intent.ACTION_VIEW,
            Uri.parse("focuslock://elements/blocked")
        ).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        startActivity(intent)
        finish()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        goToBlockScreen()
    }
}