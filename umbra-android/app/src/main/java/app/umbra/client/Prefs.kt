// Umbra - PolyForm Noncommercial License 1.0.0, see LICENSE.md and NOTICE.md.
package app.umbra.client

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf

/** Umbra feature switches, stored locally. */
class Prefs(context: Context) {
    private val sp: SharedPreferences = context.getSharedPreferences("umbra", Context.MODE_PRIVATE)

    /** Do not tell the sender that messages were read; chat history is opened silently. */
    var ghostMode: Boolean
        get() = sp.getBoolean("ghostMode", false)
        set(v) = sp.edit().putBoolean("ghostMode", v).apply()

    /** Keep messages that the sender (or an admin) deleted. They are shown with a mark. */
    var keepDeleted: Boolean
        get() = sp.getBoolean("keepDeleted", true)
        set(v) = sp.edit().putBoolean("keepDeleted", v).apply()

    /** Collapse double spaces / extra blank lines before sending. */
    var tidySpaces: Boolean
        get() = sp.getBoolean("tidySpaces", false)
        set(v) = sp.edit().putBoolean("tidySpaces", v).apply()

    /** "..." -> "…", " - " -> " — " before sending. */
    var smartPunctuation: Boolean
        get() = sp.getBoolean("smartPunctuation", false)
        set(v) = sp.edit().putBoolean("smartPunctuation", v).apply()

    /** ALL CAPS -> Sentence case before sending. */
    var antiCaps: Boolean
        get() = sp.getBoolean("antiCaps", false)
        set(v) = sp.edit().putBoolean("antiCaps", v).apply()

    /** Seconds to wait before a message really goes out; can be cancelled meanwhile (0 = off). */
    var sendDelaySeconds: Int
        get() = sp.getInt("sendDelay", 0)
        set(v) = sp.edit().putInt("sendDelay", v).apply()

    private val themeState = mutableStateOf(sp.getString("theme", Themes.NONE) ?: Themes.NONE)
    private val amountState = mutableIntStateOf(sp.getInt("themeAmount", 50))

    /** One of [Themes]; changes at once everywhere the app reads it in Compose. */
    var theme: String
        get() = themeState.value
        set(v) { themeState.value = v; sp.edit().putString("theme", v).apply() }

    /** 10..100: how much snow, rain or how many bubbles. */
    var themeAmount: Int
        get() = amountState.intValue
        set(v) { amountState.intValue = v; sp.edit().putInt("themeAmount", v).apply() }

    /** exteraGram plugins see outgoing text before it is sent. */
    var pluginsEnabled: Boolean
        get() = sp.getBoolean("plugins", false)
        set(v) = sp.edit().putBoolean("plugins", v).apply()

    /** Remove invisible / zero-width unicode characters before sending. */
    var stripInvisible: Boolean
        get() = sp.getBoolean("stripInvisible", false)
        set(v) = sp.edit().putBoolean("stripInvisible", v).apply()

    /** Capitalize the first letter of outgoing messages. */
    var autoCap: Boolean
        get() = sp.getBoolean("autoCap", false)
        set(v) = sp.edit().putBoolean("autoCap", v).apply()

    /** Insert a space after commas, semicolons and colons when missing. */
    var spaceComma: Boolean
        get() = sp.getBoolean("spaceComma", false)
        set(v) = sp.edit().putBoolean("spaceComma", v).apply()

    /** Collapse repeated "!!" and "??" into a single mark. */
    var repeatPunct: Boolean
        get() = sp.getBoolean("repeatPunct", false)
        set(v) = sp.edit().putBoolean("repeatPunct", v).apply()

    /** Append a custom signature to outgoing messages. */
    var autoSign: Boolean
        get() = sp.getBoolean("autoSign", false)
        set(v) = sp.edit().putBoolean("autoSign", v).apply()

    var autoSignText: String
        get() = sp.getString("autoSignText", "") ?: ""
        set(v) = sp.edit().putString("autoSignText", v.trim()).apply()

    /** Block screenshots and recents preview (FLAG_SECURE). */
    var secureScreen: Boolean
        get() = sp.getBoolean("secureScreen", false)
        set(v) = sp.edit().putBoolean("secureScreen", v).apply()

    /** Keep the screen awake while Umbra is open. */
    var keepScreenOn: Boolean
        get() = sp.getBoolean("keepScreenOn", false)
        set(v) = sp.edit().putBoolean("keepScreenOn", v).apply()

    /** Personal scratchpad saved locally on the device. */
    var notes: String
        get() = sp.getString("notes", "") ?: ""
        set(v) = sp.edit().putString("notes", v).apply()

    /** Count of messages sent through Umbra. */
    var sentCount: Int
        get() = sp.getInt("sentCount", 0)
        set(v) = sp.edit().putInt("sentCount", v).apply()
}
