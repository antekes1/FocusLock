package com.focuslock

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

class BlockOverlayActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val blockedPkg = intent.getStringExtra("blocked_package") ?: "ta aplikacja"

        // Budujemy UI programowo — bez potrzeby pliku layout XML
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#0D0D0D"))
            setPadding(64, 64, 64, 64)
        }

        val emoji = TextView(this).apply {
            text = "🔒"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 64f)
            gravity = Gravity.CENTER
        }

        val title = TextView(this).apply {
            text = "Aplikacja zablokowana"
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f)
            setTypeface(null, Typeface.BOLD)
            gravity = Gravity.CENTER
            setPadding(0, 32, 0, 16)
        }

        val message = TextView(this).apply {
            text = "Wróć do FocusLock i wykonaj swoje zadania,\naby odblokować dostęp."
            setTextColor(Color.parseColor("#9CA3AF"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            gravity = Gravity.CENTER
            lineSpacingExtra = 6f
        }

        val button = Button(this).apply {
            text = "Wróć do FocusLock"
            setTextColor(Color.parseColor("#0D0D0D"))
            setBackgroundColor(Color.parseColor("#4ADE80"))
            setTypeface(null, Typeface.BOLD)
            val lp = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = 64 }
            layoutParams = lp
            setOnClickListener { goToFocusLock() }
        }

        root.addView(emoji)
        root.addView(title)
        root.addView(message)
        root.addView(button)
        setContentView(root)
    }

    private fun goToFocusLock() {
        val intent = packageManager.getLaunchIntentForPackage(packageName)
        startActivity(intent)
        finish()
    }

    // Blokuj Back — nie pozwól wrócić do zablokowanej apki
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        goToFocusLock()
    }
}