// Umbra - PolyForm Noncommercial License 1.0.0, see LICENSE.md and NOTICE.md.
package app.umbra.client

/** Outgoing text transforms. Links, @mentions, /commands and #tags are never touched. */
object TextTools {
    private val protectedRe = Regex(
        "(?i)\\b(?:https?://|tg://|www\\.)\\S+|[\\p{L}\\p{N}._%+-]+@[\\p{L}\\p{N}-]+(?:\\.[\\p{L}\\p{N}-]+)+|(?<![\\p{L}\\p{N}_@])@\\w{3,32}|(?<![\\p{L}\\p{N}_/])/\\w{1,64}|(?<![\\p{L}\\p{N}_#])#[\\p{L}\\p{N}_]+"
    )

    private fun mapOutside(text: String, f: (String) -> String): String {
        val sb = StringBuilder()
        var last = 0
        for (m in protectedRe.findAll(text)) {
            sb.append(f(text.substring(last, m.range.first)))
            sb.append(m.value)
            last = m.range.last + 1
        }
        sb.append(f(text.substring(last)))
        return sb.toString()
    }

    fun tidySpaces(text: String): String =
        mapOutside(text) { part ->
            part.replace(Regex("[ \\t]+(?=\\R)"), "")
                .replace(Regex("(?<=\\S)[ ]{2,}"), " ")
                .replace(Regex("(\\R){3,}"), "\n\n")
        }.trimEnd()

    fun smartPunctuation(text: String): String =
        mapOutside(text) { part ->
            part.replace(Regex("\\.{3,}"), "…")
                .replace(Regex("(?<= )-{1,2}(?= )"), "—")
        }

    fun antiCaps(text: String): String {
        val letters = text.filter { it.isLetter() }
        if (letters.length < 4) return text
        val upper = letters.count { it.isUpperCase() }
        val lower = letters.count { it.isLowerCase() }
        if (lower != 0 && upper.toDouble() / letters.length < 0.8) return text
        return mapOutside(text) { part ->
            val sb = StringBuilder()
            var start = true
            for (c in part) {
                when {
                    c.isLetter() -> { sb.append(if (start) c.uppercaseChar() else c.lowercaseChar()); start = false }
                    c == '.' || c == '!' || c == '?' || c == '…' || c == '\n' -> { sb.append(c); start = true }
                    else -> { sb.append(c); if (c.isDigit()) start = false }
                }
            }
            sb.toString()
        }
    }

    private val zwRe = Regex("[\\u200B-\\u200F\\u202A-\\u202E\\u2060\\uFEFF]")
    private val spaceCommaRe = Regex("([,;:])(?=[^\\s\\d,;:])")
    private val repeatBangRe = Regex("!{2,}")
    private val repeatAskRe = Regex("\\?{2,}")

    fun stripInvisible(text: String): String =
        mapOutside(text) { it.replace(zwRe, "") }

    fun autoCap(text: String): String {
        val idx = text.indexOfFirst { !it.isWhitespace() }
        if (idx < 0 || !text[idx].isLowerCase()) return text
        return text.substring(0, idx) + text[idx].uppercaseChar() + text.substring(idx + 1)
    }

    fun spaceComma(text: String): String =
        mapOutside(text) { it.replace(spaceCommaRe, "$1 ") }

    fun repeatPunct(text: String): String =
        mapOutside(text) { it.replace(repeatBangRe, "!").replace(repeatAskRe, "?") }

    fun apply(text: String, p: Prefs): String {
        if (text.isNotBlank()) p.sentCount += 1
        if (text.startsWith("/")) return text
        var t = text
        if (p.stripInvisible) t = stripInvisible(t)
        if (p.antiCaps) t = antiCaps(t)
        if (p.autoCap) t = autoCap(t)
        if (p.tidySpaces) t = tidySpaces(t)
        if (p.spaceComma) t = spaceComma(t)
        if (p.repeatPunct) t = repeatPunct(t)
        if (p.smartPunctuation) t = smartPunctuation(t)
        if (p.autoSign && p.autoSignText.isNotBlank() && t.isNotBlank() && !t.contains(p.autoSignText)) {
            t = "$t\n${p.autoSignText}"
        }
        return t
    }
}
