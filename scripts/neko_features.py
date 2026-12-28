#!/usr/bin/env python3
# Umbra - PolyForm Noncommercial License 1.0.0, see LICENSE.md and NOTICE.md.
"""Umbra features for the Nekogram-based Android client. Usage: neko_features.py <nekogram-dir>
Every edit asserts that it found its target."""
import pathlib, sys

root = pathlib.Path(sys.argv[1])


def edit(path, old, new):
    p = root / path
    s = p.read_text()
    assert s.count(old) == 1, f"{path}: expected exactly one match for {old[:70]!r}, got {s.count(old)}"
    p.write_text(s.replace(old, new))


java = root / "TMessagesProj/src/main/java/app/umbra"
java.mkdir(parents=True, exist_ok=True)

# ---- Keep chats you were removed from (kicked / banned) in the chat list with their saved messages ----
(java / "KeepKicked.java").write_text("""package app.umbra;

import android.content.Context;
import android.content.SharedPreferences;

import org.telegram.messenger.ApplicationLoader;
import org.telegram.tgnet.TLRPC;

/**
 * Telegram normally deletes a group from the chat list and wipes its saved messages when you are kicked.
 * Umbra keeps it. Only what is already stored on the phone can be read: the server sends nothing more
 * once you are out, and leaving a chat yourself still removes it as usual.
 */
public final class KeepKicked {
    private KeepKicked() {
    }

    public static boolean enabled() {
        SharedPreferences p = ApplicationLoader.applicationContext.getSharedPreferences("umbra", Context.MODE_PRIVATE);
        return p.getBoolean("keep_kicked", true);
    }

    public static void setEnabled(boolean value) {
        ApplicationLoader.applicationContext.getSharedPreferences("umbra", Context.MODE_PRIVATE).edit().putBoolean("keep_kicked", value).apply();
    }

    /** True when the chat must stay in the list although the account is no longer a member. */
    public static boolean keep(TLRPC.Chat chat) {
        if (chat == null || !enabled()) {
            return false;
        }
        if (chat.left) {
            return false;
        }
        return chat.kicked || chat instanceof TLRPC.TL_channelForbidden || chat instanceof TLRPC.TL_chatForbidden;
    }
}
""")
mc = "TMessagesProj/src/main/java/org/telegram/messenger/MessagesController.java"
edit(mc, "} else if (ChatObject.isNotInChat(chat) && dialog != null && (promoDialog == null || promoDialog.id != dialog.id)) {\n                                deleteDialog(dialog.id, 0);",
         "} else if (ChatObject.isNotInChat(chat) && !app.umbra.KeepKicked.keep(chat) && dialog != null && (promoDialog == null || promoDialog.id != dialog.id)) {\n                                deleteDialog(dialog.id, 0);")
edit(mc, "                            TLRPC.Dialog dialog = dialogs_dict.get(-chat.id);\n                            if (dialog != null) {\n                                deleteDialog(dialog.id, 0);\n                            }",
         "                            TLRPC.Dialog dialog = dialogs_dict.get(-chat.id);\n                            if (dialog != null && !app.umbra.KeepKicked.keep(chat)) {\n                                deleteDialog(dialog.id, 0);\n                            }")

# ---- Poppies theme: falling pink poppies over the whole app; catch three for a bouquet. Off until switched on. ----
(java / "UmbraPoppies.java").write_text("""package app.umbra;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.view.HapticFeedbackConstants;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;

import org.telegram.messenger.ApplicationLoader;

import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.Random;

/** Pink poppies fall over the whole app. Tap one to catch it; three caught fill the basket (a bouquet). */
public final class UmbraPoppies {
    private static final String PREFS = "umbra";
    private static WeakReference<Activity> current = new WeakReference<>(null);
    private static PoppyView view;

    private UmbraPoppies() {
    }

    private static SharedPreferences prefs() {
        return ApplicationLoader.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static boolean isEnabled() {
        return prefs().getBoolean("poppies", false);
    }

    /** Poppy opacity in percent, 20..100. */
    public static int opacity() {
        return Math.max(20, Math.min(100, prefs().getInt("poppy_opacity", 100)));
    }

    public static void setOpacity(int percent) {
        prefs().edit().putInt("poppy_opacity", percent).apply();
    }

    public static void setEnabled(boolean enabled) {
        prefs().edit().putBoolean("poppies", enabled).apply();
        refresh();
    }

    /** Size of the falling pictures in percent, 50..200. */
    public static int sizePercent() {
        return Math.max(50, Math.min(200, prefs().getInt("poppy_size", 100)));
    }

    public static void setSizePercent(int v) {
        prefs().edit().putInt("poppy_size", v).apply();
    }

    /** Falling speed in percent, 40..250. */
    public static int speedPercent() {
        return Math.max(40, Math.min(250, prefs().getInt("poppy_speed", 100)));
    }

    public static void setSpeedPercent(int v) {
        prefs().edit().putInt("poppy_speed", v).apply();
    }

    /** How many pictures are on screen at once, 2..30. */
    public static int count() {
        return Math.max(2, Math.min(30, prefs().getInt("poppy_count", 9)));
    }

    public static void setCount(int v) {
        prefs().edit().putInt("poppy_count", v).apply();
    }

    private static java.io.File customFile() {
        return new java.io.File(ApplicationLoader.applicationContext.getFilesDir(), "umbra_fall.png");
    }

    public static boolean hasCustom() {
        return customFile().exists();
    }

    static Bitmap loadCustom() {
        try {
            java.io.File f = customFile();
            return f.exists() ? android.graphics.BitmapFactory.decodeFile(f.getAbsolutePath()) : null;
        } catch (Throwable t) {
            return null;
        }
    }

    /** Takes a picture picked from the gallery, shrinks it and keeps it as the falling picture. */
    public static boolean setCustomImage(android.net.Uri uri) {
        try {
            android.graphics.BitmapFactory.Options bounds = new android.graphics.BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            try (java.io.InputStream in = ApplicationLoader.applicationContext.getContentResolver().openInputStream(uri)) {
                android.graphics.BitmapFactory.decodeStream(in, null, bounds);
            }
            int sample = 1;
            while (Math.max(bounds.outWidth, bounds.outHeight) / (sample * 2) >= 384) {
                sample *= 2;
            }
            android.graphics.BitmapFactory.Options o = new android.graphics.BitmapFactory.Options();
            o.inSampleSize = sample;
            Bitmap bmp;
            try (java.io.InputStream in = ApplicationLoader.applicationContext.getContentResolver().openInputStream(uri)) {
                bmp = android.graphics.BitmapFactory.decodeStream(in, null, o);
            }
            if (bmp == null) {
                return false;
            }
            float k = Math.min(1f, 256f / Math.max(bmp.getWidth(), bmp.getHeight()));
            if (k < 1f) {
                bmp = Bitmap.createScaledBitmap(bmp, Math.max(1, Math.round(bmp.getWidth() * k)), Math.max(1, Math.round(bmp.getHeight() * k)), true);
            }
            try (java.io.FileOutputStream out = new java.io.FileOutputStream(customFile())) {
                bmp.compress(Bitmap.CompressFormat.PNG, 100, out);
            }
            rebuild();
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    /** Puts Umbi, the Umbra mascot, in place of the falling picture. */
    public static void setUmbi() {
        try (java.io.FileOutputStream out = new java.io.FileOutputStream(customFile())) {
            out.write(android.util.Base64.decode(new StringBuilder()
                    .append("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")
                    .append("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")
                    .append("T5LogsZg/r4nhLSUci9et/kXNx1oBulBqwCB8PM/3ToNHl8BEosA/Vu65mU3TU4JmFbi47RmwZPdXLAfIJKHMWs23fMTWH9MmGNEsIQFiNAhELcIiCTEgmzwrGkd+Px7X41DpnfC2zNu+npG2qObIBaQUkCUHChP4Sf/8yj+85YH4SmFgi2hlAb7DZ+rdQ+WJLz15Sfj9ecuhbQkdKUOpVSDlCdMRzgI0xzL7unAtp3DeM8Xf4itQyNwLGkioDwB3hvhz7yvtYAkzerpQrF60j2PnzcCrGIchOOY6IAL/xd+cy40fQMkFoGgwOyA8Gd0zfL/4tWrJa1YoVpd/c9f9LZ/c+zyu1xV8wQJK76yR4UemFgxkHgeqUwxQkYooVLzMH9WD6750/Ox5MhZgKsB14uPPRIEt+LiDxs2Y/Vt6/Dgk9vQUbQhCNCaQ5SGmSEI8LTGaLWGk46cjTf2nYgzF8+HXXKMRfGHaUAIk0SzBNZtfA6f+s8b8eSWIZSLFpTWeynQ8fsTWw2AmT0pbMvzqt9ct+WGqw9WK0AHVPi/ePtJYO8GACUwRkzXTUwD8Ht8aPmrfAybWxH+C49+5wUk5G2atTJcLqK4yxPfz3OHoooQpz9EIdS0OyQFoVpXsKXA+SctwDnHH4bDZ3ajZEuMVlxs3z2GtU9uwz2PbcYfN+0CyCTRdCikCIUOkcotQcBYzYXWGkcd2oszjpmPkxfOxaxpHegsFTDuenhy2xBue+Bx3Hrvo3CVQtGxoJSKV4DtpRs0ifsMsCYS0lNe38NbbrjtYFQCOmBFD1+90YFb+hUYJ4MxDIIFkAZQBPiPGMV5tGq5F1QINeP5bOtbSuq5Z/4gpXOSZlcTSUE5wj2xO5QdH8RdpQS1OFIdphkYr7ogAjqKDhxLoup6qNY9eErDsQWKtvHNdVieGBF+Dh7hUDEEGUGu1F3UXANtFh0LBcdCre5htFIFa41yyQEB2W5PoiIs5ccnhXuylgIMZq0FWUJr9yGe3nHa+vVLvYPNFRIHZOIKEaNWvhyMMwDabYQ/rPawABrCquWKmZsJP/r7+8UABpS36al321bxJKVdZdid+WhP+pZFE6BYoJuCQymBnfvKYtr/E7rLBXSWCmAGKnUPBEJH0cG0jiKKtm3yWojnHqJJuiQ+r/34oeRYmNZRQkexAAKhUnXBzOgqF9DdUfQTV4xEf5ZcODOJBmXCn9QcDo2/XwjNypPSOZ6Hxt4NrNI+aQ5tBQi2dUHiUV8OUDJ5ogEugNVdBDA+vqYZpEYDA0v5jGPeMoMgVirtaiKiLM5LJssxUQKS5MHEKNEZgXCyQixaJBM0iRZEsIRpk2KAIA6VhGKFN4nPBTIf0+FnsM9ENVZJa/bLH5tDmBPfJuEjJBQisi+09rQgfGzRnIsPGcAAH0yltmK/FzyvIr+ihxYCqEdgFQaRBNMeCPv75h3LdLPVH1ilbVdeY8nCTM1mOnXL/lyegmQyJzPypRlwaHo1z+LgJwLqWGCOjMwzMgtZsoU9/7e3dr8V/H9C/RDMrCU5Mx2ivwWgD6bcwAE0VyxCiitIA+SCMRuCvkLXXPhYVn4AcbqDPnPRO+eTEH+pdF0TGfi9WeImnxbczB2KfGYCQYrHEclagch7KB4/IPG+2LFQwv+g7JWamkhzyvoh534e7WFCE5ClEBRdVKRiVxPRu0+Yd/H8QQwq04LxJa4ABHAD2hT3ATzDf6oA5kNB+Hccvu2z3L9aYlUz3389AWCLvQ/aotDJzDp9GVu7oNRSFhTRBinp7HGiViD3j6jROS6VXU72nqDc7G0zAW/Jz6cJzAJNxnpEFCEywoyZtSC7Uyn6EADux3pqo0CRJkf4zJp5sOibYD4O4J0AfYs+tPxrDA7WSs5b/YFVfO6St88Vih8hEp0+45KyIc7ncT/juSRNIqUIiYA5zG1zZD98jMPnoohKdkIKzxPP13v1/kTGN/81iTYrwQ/V0GNs68WPPH3TFv+k6Je0C0RETCCmDy9/lq5Z9mqQOA+jdA59aPnXImsg5/N91ggADI/fI2WhS4NVchbF5Hze+Mqb5QflFZE0WAmNvEAqWxwLkJHp9oTuEaFJ4Lq3fv1EaFgLKyJNzkIE72KwsoTdKVzxXgDchz7RzgMkRpA24NGWsr4EAOcueXsnlH5MCjmbzQeJJL5PEE3x/1YsQf77kWkhkl3jkghAZO0PWxVmN6nam2wsPy/ej7mvQ0vTksXIbbQVWjg2qJjaXq56i+8ZunlPenLZSzQIDoSfV64UDKZWKA99fX3SrP76KksW5iitdeOYkyvcxCskJvCH83Hy7IoqilaSJ/5ikGdG0N08Npn8EpYbJ0xi/aMWXk5oFguDNCttkTNrrCj7fSsg2ygQ4kUPrZLeBgeXad+0votZMyWDsJYUbwKlyHs+L7GUok5QDDXKRnviM/UmRqeaQZLUmqJjsgpBkz+3hpeYKsDR0EzAuwGIQQzqtgJg73r3A6v0WUe/+Uwh5GlauwyaxDyDFqWEJsDEKQ9/jxbZE1L8o3gtQbI2d+/9+uy8wOR/P7V0CvfKQ5bMHhPkacfMuvhMEwRP3dFMYgo39PTTjPJtkixiQDe9IJS94re24tEkdSkbESIkSympKQxJlG9tJhe0ZfQDfd6hIe1V5tPPcGpBEiTwZgDowzZq1wNM/ri4b+lfdNZrIxuEsOeAtTady+JBbJyikHE/FdCKCQLeSLA7wWuShTWN05kMOhEJOoP7esIgNQwyW3lNk0A2MwBu5TWRz8wP1NGARMP7WgNCMHubSdUWr98+OJpfc9+2AOng1w+cqpU9r5KiMEdrrZCgPUxOpSdeWmkvloVk9jjGE8oM0JOQaYuWp2WLQPkgJZ6PSzTZdZIEs1JC2HMV2S+LXtO2ArSwzcIs9vv29xv0iPn5XRuePOLR1I1uEqzSZD3n/WGEad+zuiZ/DGxGTcnXR69p2wVq0f05bWF/j43iRiHkTICZICgLx5/Y5aGwtUnLOYGW8gYi8/kst6WFEsOWcPvWXSIdulkTukQTZXsj7lX28WW5QOYVBCLNahu7xUWP7vzZyFR0g8QURH8EANiicKGU9kzNWk0mtM1er9LnnVv4AJ7gW7gxvaLh94eJoVaPlPfTQsz7aI3n0IJO8utJm4KZWWxXz4te27YCNNm29RnEgBVeQxDcoqw2vZIcnWjdHMCYnEJEPpaTvJ/Yd0aVghPH1MJv41Z/f/bp4n3i1fDe+BaaiFiAXwMA26YgGjTlFGBwcNDr6+uzQFiuWRFN8hhbESvOW3k5sZt3PyHwnLQAnFA8zlKKvVPmF8Sdn9Rnx75AMGtiplf0o18amnRbAdBshCkAVJ+eu5SIjtbssTlGbtltmfwVS97yLEjE1Ym+Nuk7owF3ptyhhPwzZz/e+oqPzGPn560HrVupCZAloVkzES9+YO7w0eaDp1adwJQ6mDWG+QlAni/JFsxQk/aXKecKc6teeNq3j5P6Gv85Yg5ihDFGuvg9R6gmOkzO1B7ej/ED72NTwUqQLaH0+QDQhzVtBciFPwdnBUb0wlZWbZ7QAqcBVObJ+d2ccnsiFiEq3BGOPEdRkbDtSYIdmmlRmt2PrsyT8PG5ddewZaGPfiZxa0pGWDYV4dApF5QsXdrvdFTsRyxhH2kG2gkxMV157+jQE2Z6IwmudL8hpGdvRVMOUYGPFZAgt83IgaZDM/TkCmYmoEPH+hw17mvTPcJ75NGt04/HFOsbJKZSm3MAKI1ZCwnicGaFaPZ34lWPm9yykZk4SpNedYUgSL8PvxC+AkiCkIFSJAQxqydP1Fpx1uqfsDA58UHufQKEEJDS3IQQqftI2Y/WV3ueeGWf6D3E0GDgqKNn7Vow1eTOmjr0hzViENAS4hRLWNLTnhIB+zOyqsb+R4WHUg9F7gcjaBv7CJFtaryWGwKlNWN8tAbPVUagLGmovsoIuO1YKJYcSCn8NocIPz+NFCUwI4779pzp7iSdvLTLJ6SA8jyMjVXh1l1A")
                    .append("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")
                    .append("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")
                    .append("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")
                    .append("SlnyegUlukXkYv6UY8KomWmLlD/mL2p5o4Q4RZ9uriiZnbOz4M8J3J5JxQaMHNcnhUxpIhKa1VPOrl1LNmJjLWa2D6C/jynYHt1vFx/+p/XbB0cJ+COFVzhJIsvmtzDyBIIzzXKsL3+E7RkfvJdghCZYnclb1mTFrIEf0e9FlFEZPQpGYsB1nOEZ1vUmvqvRhpEzAuPmbk+cTYpMOkU6ROYmyhscMQGMDb7wi8hJ03iBZwVMmfkAgKkb9k/besOzIc6dUBUISHJiQAKeiw7NiM4KyILsmHV8dGlEYKO8e07QijlDUbL2w0xcQtXCxzg+RxgJynMUekRWVpeRoZDZwplUlLz/ma9j5HetSFmtcGedf5WnlMxNTTKcxv3G4eboaKmwxz9H2DmNJFYkEcamnLGR3YpmEzhS0hhMmGy4PnFGqP89FC2BiQtEzO3h7P34TpxqzZkjSKPdH/JdnUAhiZAZcGdTIDLarrTk9qDJoJImgXeQwyS+fyqK2pRSgEHM8hdEXmvyACwRyfgi5O4kBdpMiYyFppz21Dnm8TfKuJgabExKZLQ4awB6ThUYR2JfzgGEmscFGQX03GQsUVYjtyb+fm4gzM2EfAKlyMhNxD6fIDUrkBBrzWtmcVsBcrcBDQBkq4dZYZhI9HA49Zcj0x+jHXb8VTpBTw75KtwocEeS6Rl9b6AMaJD8KQX6pxUivp9dK5yWdY3MLkEZ09Upt1QSuQM3YiNkW8kQNxHy3GxzTgvFROzFRESa9bYy249FrzHaM8Ly+SCPbR7coYFHfLBcc65fmsFFSfa5jAWVaR+WU60KI8FpONgOiS5qnAqo07cMakC0hJEjfn2Gf8+ZwXTaz0diCGA6ZE0EzxPRIxIrPOdZhGy8P6lQ2lfhdY/uvHMkEgC3FWCiQBjgu4lEFt/QX2w542LFcXPO6sMZKxjPQGhSsGTitREdayhG9j4S+2kFTYoqMo4iErxzzhjZ6JjVRJzBnN+OnTnf7Yn92KRFyAh6kdHRIqTQMe6eigHwlFSAiDtxmymCYcoMxjjLXCeeZ+TClszReb3JTg2cWEc5bSH2aj/bLiQVIgbBMhLqEVFsRsxaJXMH2cEup2jTWWhPFiTKTYJeznTFjPQz0++mov8/JUYk5SilPmLO8gW24kdBohDPCMf2kM0VyuYH5ZPaKBHgUtOzE+X8tLY/gd2PdF9Gk9m7WfFCbkY5BzrO7PPPrcUCWQtRfvFNmAGueVBLtuy+76ng2r4kLAAzE69eLXn1asmTUzQNgJ7ccuvTmrDeD3gZQJNEUzQvwGn/vuGXxCYxZo33TOUJoisjowkM2Gw/Y4eTlgi5cQSn4hzOhTeZk78py97kPxc9lxMJf/M8ApiMy//wlt33PR1k+l8SMCivXi2JSAF7NxA5aKRLTLcTiVM0a03EIqxX8rkATJwocaHG2FGKQpmNSt9YW0NOsZ4zmAkJ7J8RaWeIBoM08VIiilB+I6+PxeDcZA5OXqEJsgdXcBNUiNJ+PKcEuAUIdCJUKO4saZggbo15os/CAWp4+4IrAK1YofjXf+yBqh9nRqYf+3taQSpBKZs4H6D5Fib9PkATB6OQoomwGP4eSY75cGmD3Ba9PEnoM+hLhkjegNC81XlEuZhiypeGHINjaTYvICPFxVninuYONVUIyiLFNYFQsyBQzskQI9siRO4JsAYTbp6q/v8+VQBmbuSXblr3TqjqnwJ0CMAldD18LTP/XQ6HLDcfIJ2RO7TbMQwhevyrStFscCOfG6WexZfkuCIkBS3DMiSSYpzJJ82mI2T775yzdnOePGakyzh72F7OJF/kjV3iqAlKWBhq0e3JTIalOENMgNCshiTX75yK+P8+jQEYIHwcBAbhl+v/D0B/D8Y0MI8BGAJ4GW7cMIOImBvL5wQfuVI8tvmeHUx8h4AEIyjzTXPho3mBTNQmSUDLEEVO4ukxnD6DH5SJFGU/nuQFIZrHiJDikPHulI+fgDaTvjti7RZbyfo2x//T/Cu04B6xIggG446nh9cOTUX8f98GwatXC1pFGjc9/GYQrgJjCwDPXzhtELaiZI9MBnfqwxoBgFjjZ35sTEgNZU4ExbFgNwNPRxb0mUE8y8iUxgUVse9JdCNMPJ5lCTjB6ESaiQpksFZT6prZCjEl3DmJsqiypFb0XHpEYlJNZj1yQHPnn5n/fVMWbree/+rPRCtI8a1PFFGtXAVgD8zMG4ChQOgG40e0/Mgqr14taQWpFjtKa39G6I2K6lUiUeSQuUOhX5sMdkMHySfCRR2j+KpPYdcITkGoSYciUVATcS2Ioy0NkEF0S7+em8QXzegOmXucizmlgmPO6UWKZp0lJogNsodBQWqtxiHdG81LBvVUVQCxT8gLAFAf7gbxLMCvdAcsEOaA9Y9w8dLv80oWtGKFmiQcKh4fuuNpBn5LJBisdXKV5KwVLLrqJTowc2Y5IeIuCrJcpTzePzLAxUTr8pz3IjGilDlJa84sj0nRJ7JWfOYsq4DU1Hdkulv5bk+6DIYTECxrIsFM+vbndq191nR4wItXAUK//pUn7QBjEETTQdQBwm4o/jQuPv4jIDA+PnkfsM83nQReHV1gOcP88wTCicw4IeMWla9YIUwebMkt7CcXz4TPnxKyLH883fiW0ySQTEg0lV1GRq6A0aTwiDOKZtCkQgzETD80u2umLttgX2WCA3iTb73Vgjf3bLgeYJfW0kVHDe+LAvqFs8+ZxcraIEDdDMMwzM7rpmuEswvas+Zz5DU+oaZl/cmcwET7zRQoVU4Zw/Ap19WZTC5g4sB4ArSH8mcYB8xdDT0EZR29aeTunS9EofuUoUIYn3+F2hdtFRfOPO+7gpw3a3Y9gKx48Xo2NSKrHD5T3DPbnFBe95MJK4HRAgGCYyU4CRo1ZRHYJhL6Jq/nrOHc8fdyy9TnDGg1fER7gixLsfetTbvve+eBmvM1ZRJhDBBWrzYmr79f+9ng57UNNOTsG8zqzYHb1mgpQv5ohWgyjBqrGmUUwYQJCQZivhXFGv/HezBQjphzC/vJLEVCUDkxbI9zhmjkzBZG1qcGv4FzlINzqsMyWyxyZhF/RgdqoVmDVNDecABTfSMcHJsAwAt7z7uLpDxds9amaVZi/c/s8pBc6Sljpi1lEt4QlFXmtUBsqbohZz/kRVDSBuQIfX7pJOVy/LOG83E2Wylse4KJV/7EaznA/kkKxd5dm4fvP2cqEt8OLjp0PBw2iRRB/2TKvrIY9JFEUEaqKgYZMmcSx5CBanBixlYy4RRrO50q+03QspNJNc5CVNJBLXOClJdV+MLZjQKQLsFP10lwFmQa76aR300idiwkQF+Yqtz/g1gBBs1kvWmd1yrlbiASAv6QgSSaEVeENJKSqwxALuyZV7TCSGRdo61NOIu7mh60lxb4uLIkhTKVNEsKbV4SjDNew+kyoHir9HSwm6ZHmKH1REIordYtGu6+zhilqUd8y9okDpqtz9q16zduT2n+qBTytcYN8hWYchpbhT1EJwpuk30/ye8WQft5VGGETJcZMzdngabRm2zEBtnYTzYZL7e3Un6jLYBZkBDM/NcP1e560AS/6/lgkCo6eBTA7y6Npdb4jJ77BMljmbVGGAtQBrpJe9nrsxnYE0xO4cZ+HgYUg0G5RaCIJ2CA5nSVy3Br8gW5SWsTRk6yMJlhDpVBEQnJWt27ac/iM4GBLD5H2wXaNyBTP63H+jpr+lCA06Q6uTWhBeT70pzhiHDGaps1hYVjhLnYfkZlcprzzKmYJemzhwUqnJ/ESzbYQsYnpjlS6cKfTFSIE6S/DBoEkXWNgTz76WAR/oPMBQKMWe2Xw9WbHusuHnqKFPaxDK2CwdvJxrjNXB2KzviiiQ1kFpjTek4ge42nJhh/dgPdJlaCm9SiBahNU2uR3UAAmS0ew4XCE2RZzOoHm4bv++LBgPsfzC5QDBI9avrp8z1hryVQly+WIhMEpVRFcXMRTvo02dOBJ9vpJUPss5NfEwk9ZzTT")
                    .append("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")
                    .toString(), android.util.Base64.DEFAULT));
        } catch (Throwable t) {
            return;
        }
        rebuild();
    }

    public static void clearCustom() {
        customFile().delete();
        rebuild();
    }

    /** Drops the view so it is created again with the current picture. */
    public static void rebuild() {
        if (view != null && view.getParent() instanceof ViewGroup) {
            ((ViewGroup) view.getParent()).removeView(view);
        }
        view = null;
        refresh();
    }

    /** Call from the main activity's onResume. */
    public static void attach(Activity activity) {
        current = new WeakReference<>(activity);
        refresh();
    }

    public static void refresh() {
        Activity activity = current.get();
        if (activity == null || activity.isFinishing()) {
            return;
        }
        ViewGroup content = activity.findViewById(android.R.id.content);
        if (content == null) {
            return;
        }
        if (isEnabled()) {
            if (view != null && view.getParent() == content) {
                view.bringToFront();
                return;
            }
            if (view != null && view.getParent() instanceof ViewGroup) {
                ((ViewGroup) view.getParent()).removeView(view);
            }
            view = new PoppyView(activity);
            content.addView(view, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        } else if (view != null) {
            if (view.getParent() instanceof ViewGroup) {
                ((ViewGroup) view.getParent()).removeView(view);
            }
            view = null;
        }
    }

    private static final class Flower {
        float x, y, speed, sway, phase, size, spin, age;
        boolean caught;
        float catchT;
        float fromX, fromY;
    }

    private static final class PoppyView extends View {
        private final Random random = new Random();
        private final ArrayList<Flower> flowers = new ArrayList<>();
        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        private final Paint boxPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint textPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Matrix matrix = new Matrix();
        private final RectF box = new RectF();
        private final Bitmap poppy;
        private final float density;
        private long last;
        private float untilNext = 0.4f;
        private int inBasket;
        private long bouquetShownUntil;
        private Bitmap edgeLeft;
        private Bitmap edgeRight;
        private int edgeFor;

        /** Two strips of poppies along the left and right edges of the screen (drawn once per size). */
        private void buildEdges(int w, int h) {
            edgeFor = w * 31 + h;
            int stripW = (int) (74 * density);
            edgeLeft = Bitmap.createBitmap(stripW, Math.max(1, h), Bitmap.Config.ARGB_8888);
            edgeRight = Bitmap.createBitmap(stripW, Math.max(1, h), Bitmap.Config.ARGB_8888);
            Canvas left = new Canvas(edgeLeft);
            Canvas right = new Canvas(edgeRight);
            Random r = new Random(7);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
            Matrix m = new Matrix();
            int count = Math.max(4, (int) (h / (110 * density)));
            for (int side = 0; side < 2; side++) {
                Canvas c = side == 0 ? left : right;
                for (int i = 0; i < count; i++) {
                    float size = (56 + r.nextFloat() * 40) * density;
                    float y = (i + 0.3f + r.nextFloat() * 0.5f) * h / count;
                    float x = side == 0 ? (-10 + r.nextFloat() * 30) * density : stripW - (-10 + r.nextFloat() * 30) * density;
                    float scale = size / poppy.getWidth();
                    m.reset();
                    m.postTranslate(-poppy.getWidth() / 2f, -poppy.getHeight() / 2f);
                    m.postScale(scale, scale);
                    m.postRotate(r.nextFloat() * 360f);
                    m.postTranslate(x, y);
                    c.drawBitmap(poppy, m, p);
                }
            }
        }

        PoppyView(Context context) {
            super(context);
            density = context.getResources().getDisplayMetrics().density;
            Bitmap custom = loadCustom();
            poppy = custom != null ? custom : drawPoppy(96);
            boxPaint.setColor(0xEBFFE6EF);
            textPaint.setColor(0xFF9E1A54);
            textPaint.setTextSize(15 * density);
            textPaint.setTypeface(Typeface.DEFAULT_BOLD);
            textPaint.setTextAlign(Paint.Align.CENTER);
            setClickable(false);
        }

        private static Bitmap drawPoppy(int size) {
            Bitmap bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
            Canvas c = new Canvas(bitmap);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            float cx = size / 2f, cy = size / 2f;
            float pw = size * 0.46f, ph = size * 0.5f;
            for (int i = 0; i < 5; i++) {
                c.save();
                c.rotate(i * 72f, cx, cy);
                RectF petal = new RectF(cx - pw / 2, cy - ph * 0.92f, cx + pw / 2, cy - ph * 0.92f + ph);
                p.setStyle(Paint.Style.FILL);
                p.setColor(0xFFFF8CB8);
                c.drawOval(petal, p);
                RectF inner = new RectF(petal.left + pw * 0.16f, petal.top + ph * 0.2f, petal.right - pw * 0.16f, petal.bottom - ph * 0.08f);
                p.setColor(0xE6FFB8D6);
                c.drawOval(inner, p);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(1.2f);
                p.setColor(0xB3EB5494);
                c.drawOval(petal, p);
                c.restore();
            }
            p.setStyle(Paint.Style.FILL);
            p.setColor(0xFFFFD9EB);
            c.drawCircle(cx, cy, size * 0.13f, p);
            p.setColor(0xFF331429);
            c.drawCircle(cx, cy, size * 0.07f, p);
            for (int i = 0; i < 10; i++) {
                double a = i * Math.PI * 2 / 10;
                c.drawCircle(cx + (float) Math.cos(a) * size * 0.11f, cy + (float) Math.sin(a) * size * 0.11f, 1.6f, p);
            }
            return bitmap;
        }

        private float basketCx() {
            return getWidth() - 74 * density;
        }

        private float basketCy() {
            return getHeight() - 150 * density;
        }

        @Override
        protected void onDraw(Canvas canvas) {
            long now = System.nanoTime();
            float dt = last == 0 ? 0.016f : Math.min(0.1f, (now - last) / 1_000_000_000f);
            last = now;
            int w = getWidth(), h = getHeight();
            float op = opacity() / 100f;
            if (w > 0) {
                // The whole interface turns a little pink.
                canvas.drawColor(((int) (0x20 * op) << 24) | 0xFF6FA8);
                if (edgeLeft == null || edgeFor != w * 31 + h) {
                    buildEdges(w, h);
                }
                paint.setAlpha((int) (255 * 0.55f * op));
                canvas.drawBitmap(edgeLeft, 0, 0, paint);
                canvas.drawBitmap(edgeRight, w - edgeRight.getWidth(), 0, paint);
                untilNext -= dt;
                if (untilNext <= 0 && flowers.size() < count()) {
                    untilNext = 1.0f + random.nextFloat() * 1.2f;
                    Flower f = new Flower();
                    f.size = (44 + random.nextFloat() * 20) * density * sizePercent() / 100f;
                    f.x = 30 * density + random.nextFloat() * Math.max(1, w - 60 * density);
                    f.y = -40 * density;
                    f.speed = (55 + random.nextFloat() * 55) * density * speedPercent() / 100f;
                    f.sway = (12 + random.nextFloat() * 22) * density;
                    f.phase = random.nextFloat() * 6.28f;
                    f.spin = random.nextFloat() * 1.6f - 0.8f;
                    flowers.add(f);
                }
                for (Iterator<Flower> it = flowers.iterator(); it.hasNext(); ) {
                    Flower f = it.next();
                    f.age += dt;
                    if (f.caught) {
                        f.catchT += dt / 0.35f;
                        if (f.catchT >= 1f) {
                            it.remove();
                            continue;
                        }
                        float t = f.catchT * f.catchT;
                        float x = f.fromX + (basketCx() - f.fromX) * t;
                        float y = f.fromY + (basketCy() - f.fromY) * t;
                        drawFlower(canvas, x, y, f.size * (1f - 0.75f * f.catchT), f.age, f.spin, 1f - f.catchT);
                    } else {
                        f.y += f.speed * dt;
                        if (f.y > h + 50 * density) {
                            it.remove();
                            continue;
                        }
                        float x = f.x + (float) Math.sin(f.age * 1.3f + f.phase) * f.sway;
                        drawFlower(canvas, x, f.y, f.size, f.age, f.spin, 1f);
                    }
                }
                drawBasket(canvas);
            }
            postInvalidateOnAnimation();
        }

        private void drawFlower(Canvas canvas, float x, float y, float size, float age, float spin, float alpha) {
            float scale = size / poppy.getWidth();
            matrix.reset();
            matrix.postTranslate(-poppy.getWidth() / 2f, -poppy.getHeight() / 2f);
            matrix.postScale(scale, scale);
            matrix.postRotate((float) Math.toDegrees(Math.sin(age * 0.9f + spin) * 0.5f + spin * age * 0.2f));
            matrix.postTranslate(x, y);
            paint.setAlpha((int) (255 * Math.max(0f, alpha) * opacity() / 100f));
            canvas.drawBitmap(poppy, matrix, paint);
        }

        private void drawBasket(Canvas canvas) {
            int total = ApplicationLoader.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt("bouquets", 0);
            String text;
            if (System.currentTimeMillis() < bouquetShownUntil) {
                text = "\\uD83D\\uDC90 Букет собран! x" + total;
            } else {
                StringBuilder dots = new StringBuilder();
                for (int i = 0; i < 3; i++) {
                    dots.append(i < inBasket ? "\\uD83C\\uDF3A" : "\\u00B7").append(i < 2 ? " " : "");
                }
                text = "\\uD83E\\uDDFA " + dots + (total > 0 ? "  \\uD83D\\uDC90" + total : "");
            }
            float width = textPaint.measureText(text) + 28 * density;
            float cx = basketCx(), cy = basketCy();
            box.set(getWidth() - 12 * density - width, cy - 18 * density, getWidth() - 12 * density, cy + 18 * density);
            canvas.drawRoundRect(box, 18 * density, 18 * density, boxPaint);
            canvas.drawText(text, box.centerX(), box.centerY() + 5.5f * density, textPaint);
        }

        @Override
        public boolean onTouchEvent(MotionEvent event) {
            // Only a tap on a flower is taken; anything else goes on to the app below.
            if (event.getAction() != MotionEvent.ACTION_DOWN) {
                return false;
            }
            float radius = 34 * density;
            for (int i = flowers.size() - 1; i >= 0; i--) {
                Flower f = flowers.get(i);
                if (f.caught) {
                    continue;
                }
                float x = f.x + (float) Math.sin(f.age * 1.3f + f.phase) * f.sway;
                float dx = event.getX() - x, dy = event.getY() - f.y;
                if (dx * dx + dy * dy <= radius * radius) {
                    f.caught = true;
                    f.fromX = x;
                    f.fromY = f.y;
                    f.catchT = 0f;
                    performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
                    inBasket++;
                    if (inBasket >= 3) {
                        inBasket = 0;
                        SharedPreferences p = ApplicationLoader.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
                        p.edit().putInt("bouquets", p.getInt("bouquets", 0) + 1).apply();
                        bouquetShownUntil = System.currentTimeMillis() + 2000;
                    }
                    return true;
                }
            }
            return false;
        }

        @Override
        public boolean dispatchTouchEvent(MotionEvent ev) {
            return super.dispatchTouchEvent(ev);
        }
    }
}
""")

launch = "TMessagesProj/src/main/java/org/telegram/ui/LaunchActivity.java"
# A kept chat opens with its saved messages instead of a "can't open this chat" dialog.
chat_activity = "TMessagesProj/src/main/java/org/telegram/ui/ChatActivity.java"
edit(chat_activity, "                int reason = (Integer) args[1];\n                if (getParentActivity() == null || closeChatDialog != null) {",
     "                int reason = (Integer) args[1];\n                if (app.umbra.KeepKicked.keep(currentChat)) {\n                    loading = false;\n                    showProgressView(false);\n                    return;\n                }\n                if (getParentActivity() == null || closeChatDialog != null) {")

# ---- Extra settings popular in other clients: title, message font, privacy, send confirmations, text fixes ----
(java / "UmbraTweaks.java").write_text(r"""package app.umbra;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Typeface;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.TextUtils;

import org.telegram.messenger.ApplicationLoader;
import org.telegram.messenger.LocaleController;
import org.telegram.messenger.R;
import org.telegram.ui.ActionBar.AlertDialog;
import org.telegram.ui.ActionBar.Theme;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class UmbraTweaks {
    private UmbraTweaks() {
    }

    private static SharedPreferences prefs() {
        Context context = ApplicationLoader.applicationContext;
        return context == null ? null : context.getSharedPreferences("umbra", Context.MODE_PRIVATE);
    }

    public static boolean is(String key) {
        SharedPreferences p = prefs();
        return p != null && p.getBoolean(key, false);
    }

    public static void toggle(String key) {
        SharedPreferences p = prefs();
        if (p != null) {
            p.edit().putBoolean(key, !p.getBoolean(key, false)).apply();
        }
    }

    public static String customTitle() {
        SharedPreferences p = prefs();
        return p == null ? "" : p.getString("title", "");
    }

    public static void setCustomTitle(String value) {
        SharedPreferences p = prefs();
        if (p != null) {
            p.edit().putString("title", value == null ? "" : value.trim()).apply();
        }
    }

    public static String title(String fallback) {
        String value = customTitle();
        return value.isEmpty() ? fallback : value;
    }

    public static int messageFont() {
        SharedPreferences p = prefs();
        return p == null ? 0 : p.getInt("msg_font", 0);
    }

    public static void setMessageFont(int value) {
        SharedPreferences p = prefs();
        if (p != null) {
            p.edit().putInt("msg_font", value).apply();
        }
    }

    public static Typeface messageTypeface() {
        switch (messageFont()) {
            case 1:
                return Typeface.SERIF;
            case 2:
                return Typeface.MONOSPACE;
            case 3:
                return Typeface.create("sans-serif-condensed", Typeface.NORMAL);
            case 4:
                return Typeface.create("sans-serif-light", Typeface.NORMAL);
            case 5:
                return Typeface.DEFAULT_BOLD;
            case 6:
                return Typeface.create(Typeface.SERIF, Typeface.ITALIC);
            default:
                return null;
        }
    }

    public static String signature() {
        SharedPreferences p = prefs();
        return p == null ? "" : p.getString("sign_text", "");
    }

    public static void setSignature(String value) {
        SharedPreferences p = prefs();
        if (p != null) {
            p.edit().putString("sign_text", value == null ? "" : value.trim()).apply();
        }
    }

    public static String notes() {
        SharedPreferences p = prefs();
        return p == null ? "" : p.getString("umbra_notes", "");
    }

    public static void setNotes(String value) {
        SharedPreferences p = prefs();
        if (p != null) {
            p.edit().putString("umbra_notes", value == null ? "" : value).apply();
        }
    }

    public static int sentCount() {
        SharedPreferences p = prefs();
        return p == null ? 0 : p.getInt("sent_count", 0);
    }

    public static void resetSentCount() {
        SharedPreferences p = prefs();
        if (p != null) {
            p.edit().putInt("sent_count", 0).apply();
        }
    }

    public static void resetAll() {
        SharedPreferences p = prefs();
        if (p != null) {
            p.edit().clear().apply();
        }
    }

    public static void confirm(Context context, String key, String title, Theme.ResourcesProvider resources, Runnable send) {
        if (!is(key) || context == null) {
            send.run();
            return;
        }
        new AlertDialog.Builder(context, resources)
                .setTitle(title)
                .setPositiveButton(LocaleController.getString(R.string.Send), (dialog, which) -> send.run())
                .setNegativeButton(LocaleController.getString(R.string.Cancel), null)
                .show();
    }

    private static final Pattern TOKEN = Pattern.compile("\\S+");
    private static final Pattern DOMAIN = Pattern.compile("[\\p{L}\\p{N}]\\.\\p{L}{2,}");
    private static final Pattern CAPS = Pattern.compile("\\p{Lu}{4,}");
    private static final Pattern SPACES = Pattern.compile("(?<=\\S)[ \\t]{2,}");
    private static final Pattern SPACE_BEFORE_MARK = Pattern.compile(" +(?=[,.!?;:]+(\\s|$))");
    private static final Pattern SPACE_AFTER_COMMA = Pattern.compile("([,;:])(?=[^\\s\\d,;:])");
    private static final Pattern REPEAT_BANG = Pattern.compile("!{2,}");
    private static final Pattern REPEAT_ASK = Pattern.compile("\\?{2,}");
    private static final Pattern ZW_CHARS = Pattern.compile("[\\u200B-\\u200F\\u202A-\\u202E\\u2060\\uFEFF]");
    private static final Pattern DOTS = Pattern.compile("(?<!\\.)\\.\\.\\.(?!\\.)");
    private static final Pattern DASH = Pattern.compile("(?<= )(--|-)(?= )");
    private static final Pattern QUOTES = Pattern.compile("\"([^\"\\n]+)\"");

    /** Marks links, mentions, hashtags and commands so the fixes below leave them alone. */
    private static boolean[] untouchable(String text) {
        boolean[] keep = new boolean[text.length()];
        Matcher m = TOKEN.matcher(text);
        while (m.find()) {
            String t = m.group();
            if (t.contains("://") || t.indexOf('@') >= 0 || t.indexOf('/') >= 0 || t.indexOf('#') >= 0
                    || t.startsWith("$") || DOMAIN.matcher(t).find()) {
                Arrays.fill(keep, m.start(), m.end(), true);
            }
        }
        return keep;
    }

    private static void replaceAll(SpannableStringBuilder out, Pattern pattern, String replacement) {
        String text = out.toString();
        boolean[] keep = untouchable(text);
        Matcher m = pattern.matcher(text);
        ArrayList<int[]> found = new ArrayList<>();
        while (m.find()) {
            if (!keep[m.start()]) {
                found.add(new int[]{m.start(), m.end()});
            }
        }
        for (int i = found.size() - 1; i >= 0; i--) {
            out.replace(found.get(i)[0], found.get(i)[1], replacement);
        }
    }

    /** Anti-caps, tidy spaces, smart punctuation, zero-width stripping, and auto-signature. Formatting spans are kept. */
    public static CharSequence fix(CharSequence text) {
        if (text != null && text.length() > 0) {
            SharedPreferences p = prefs();
            if (p != null) {
                p.edit().putInt("sent_count", p.getInt("sent_count", 0) + 1).apply();
            }
        }
        boolean caps = is("anti_caps");
        boolean autoCap = is("auto_cap");
        boolean tidy = is("tidy_spaces");
        boolean spaceComma = is("space_comma");
        boolean repeatPunct = is("repeat_punct");
        boolean stripZw = is("strip_zw");
        boolean punctuation = is("smart_punct");
        boolean autoSign = is("auto_sign");
        String sign = autoSign ? signature() : "";
        boolean hasSign = autoSign && !sign.isEmpty();
        if (text == null || !(caps || autoCap || tidy || spaceComma || repeatPunct || stripZw || punctuation || hasSign) || TextUtils.indexOf(text, '`') >= 0) {
            return text;
        }
        char[] chars = text.toString().toCharArray();
        if (caps) {
            String source = new String(chars);
            boolean[] keep = untouchable(source);
            Matcher m = CAPS.matcher(source);
            while (m.find()) {
                if (!keep[m.start()]) {
                    for (int i = m.start(); i < m.end(); i++) {
                        chars[i] = Character.toLowerCase(chars[i]);
                    }
                }
            }
        }
        if (autoCap && chars.length > 0) {
            for (int i = 0; i < chars.length; i++) {
                if (!Character.isWhitespace(chars[i])) {
                    if (Character.isLowerCase(chars[i])) {
                        chars[i] = Character.toUpperCase(chars[i]);
                    }
                    break;
                }
            }
        }
        SpannableStringBuilder out = new SpannableStringBuilder(new String(chars));
        if (text instanceof Spanned) {
            TextUtils.copySpansFrom((Spanned) text, 0, text.length(), Object.class, out, 0);
        }
        if (stripZw) {
            replaceAll(out, ZW_CHARS, "");
        }
        if (tidy) {
            replaceAll(out, SPACES, " ");
            replaceAll(out, SPACE_BEFORE_MARK, "");
        }
        if (spaceComma) {
            replaceAll(out, SPACE_AFTER_COMMA, "$1 ");
        }
        if (repeatPunct) {
            replaceAll(out, REPEAT_BANG, "!");
            replaceAll(out, REPEAT_ASK, "?");
        }
        if (punctuation) {
            replaceAll(out, DOTS, "\u2026");
            replaceAll(out, DASH, "\u2014");
            String source = out.toString();
            boolean[] keep = untouchable(source);
            Matcher m = QUOTES.matcher(source);
            while (m.find()) {
                if (!keep[m.start()] && !keep[m.end() - 1]) {
                    out.replace(m.end() - 1, m.end(), "\u00bb");
                    out.replace(m.start(), m.start() + 1, "\u00ab");
                }
            }
        }
        if (hasSign && out.toString().trim().length() > 0 && !out.toString().contains(sign)) {
            out.append("\n").append(sign);
        }
        return out;
    }
}
""")

(root / "TMessagesProj/src/main/java/tw/nekomimi/nekogram/settings/UmbraSettingsActivity.java").write_text(r"""package tw.nekomimi.nekogram.settings;

import android.view.Gravity;
import android.view.View;
import android.widget.EditText;
import android.widget.FrameLayout;

import org.telegram.messenger.LocaleController;
import org.telegram.messenger.R;
import org.telegram.ui.ActionBar.AlertDialog;
import org.telegram.ui.ActionBar.Theme;
import org.telegram.ui.Cells.TextCheckCell;
import org.telegram.ui.Components.LayoutHelper;
import org.telegram.ui.Components.UItem;
import org.telegram.ui.Components.UniversalAdapter;

import java.util.ArrayList;
import java.util.Arrays;

import app.umbra.KeepKicked;
import app.umbra.UmbraPoppies;
import app.umbra.UmbraTweaks;

public class UmbraSettingsActivity extends BaseNekoSettingsActivity {

    private static final int PICK_IMAGE = 7421;
    private static final String[] FONTS = {"Обычный", "С засечками", "Моноширинный", "Узкий", "Тонкий", "Жирный", "Курсив (serif)"};

    private final int titleRow = rowId++;
    private final int fontRow = rowId++;
    private final int keepScreenRow = rowId++;
    private final int secureRow = rowId++;
    private final int hidePhoneRow = rowId++;
    private final int keepKickedRow = rowId++;
    private final int confirmStickerRow = rowId++;
    private final int confirmGifRow = rowId++;
    private final int antiCapsRow = rowId++;
    private final int autoCapRow = rowId++;
    private final int tidyRow = rowId++;
    private final int spaceCommaRow = rowId++;
    private final int repeatPunctRow = rowId++;
    private final int punctRow = rowId++;
    private final int stripZwRow = rowId++;
    private final int autoSignRow = rowId++;
    private final int signTextRow = rowId++;
    private final int notesRow = rowId++;
    private final int sentCountRow = rowId++;
    private final int poppiesRow = rowId++;
    private final int opacityRow = rowId++;
    private final int pickRow = rowId++;
    private final int umbiRow = rowId++;
    private final int resetPictureRow = rowId++;
    private final int sizeRow = rowId++;
    private final int speedRow = rowId++;
    private final int countRow = rowId++;
    private final int resetAllRow = rowId++;

    @Override
    protected void fillItems(ArrayList<UItem> items, UniversalAdapter adapter) {
        items.add(UItem.asHeader("Вид"));
        items.add(TextSettingsCellFactory.of(titleRow, "Название на главном экране", UmbraTweaks.title("Umbra")));
        items.add(TextSettingsCellFactory.of(fontRow, "Шрифт сообщений", FONTS[fontIndex()]));
        items.add(UItem.asCheck(keepScreenRow, "Не гасить экран в чате").setChecked(UmbraTweaks.is("keep_screen_on")));
        items.add(UItem.asShadow("Название и шрифт меняются после перезапуска приложения"));

        items.add(UItem.asHeader("Приватность"));
        items.add(UItem.asCheck(secureRow, "Запретить скриншоты", "Экран приложения не виден и в списке запущенных. После перезапуска").setChecked(UmbraTweaks.is("secure_screen")));
        items.add(UItem.asCheck(hidePhoneRow, "Скрыть свой номер в настройках").setChecked(UmbraTweaks.is("hide_phone")));
        items.add(UItem.asCheck(keepKickedRow, "Хранить чаты, откуда кикнули", "Чат остаётся в списке с уже сохранёнными сообщениями").setChecked(KeepKicked.enabled()));
        items.add(UItem.asShadow(null));

        items.add(UItem.asHeader("Отправка"));
        items.add(UItem.asCheck(confirmStickerRow, "Спрашивать перед стикером").setChecked(UmbraTweaks.is("confirm_sticker")));
        items.add(UItem.asCheck(confirmGifRow, "Спрашивать перед GIF").setChecked(UmbraTweaks.is("confirm_gif")));
        items.add(UItem.asCheck(antiCapsRow, "Анти-капс", "СЛОВА ЗАГЛАВНЫМИ станут обычными").setChecked(UmbraTweaks.is("anti_caps")));
        items.add(UItem.asCheck(autoCapRow, "Начинать с заглавной буквы").setChecked(UmbraTweaks.is("auto_cap")));
        items.add(UItem.asCheck(tidyRow, "Убирать лишние пробелы").setChecked(UmbraTweaks.is("tidy_spaces")));
        items.add(UItem.asCheck(spaceCommaRow, "Пробел после запятой и двоеточия").setChecked(UmbraTweaks.is("space_comma")));
        items.add(UItem.asCheck(repeatPunctRow, "Сжимать повторяющиеся ! и ?").setChecked(UmbraTweaks.is("repeat_punct")));
        items.add(UItem.asCheck(punctRow, "Умная пунктуация", "… — «кавычки»").setChecked(UmbraTweaks.is("smart_punct")));
        items.add(UItem.asCheck(stripZwRow, "Удалять невидимые символы").setChecked(UmbraTweaks.is("strip_zw")));
        items.add(UItem.asCheck(autoSignRow, "Автоподпись к сообщениям").setChecked(UmbraTweaks.is("auto_sign")));
        items.add(TextSettingsCellFactory.of(signTextRow, "Текст автоподписи", UmbraTweaks.signature().isEmpty() ? "не задан" : UmbraTweaks.signature()));
        items.add(UItem.asShadow(null));

        items.add(UItem.asHeader("Заметки и статистика"));
        String n = UmbraTweaks.notes().trim();
        items.add(TextSettingsCellFactory.of(notesRow, "Мои заметки", n.isEmpty() ? "пусто" : (n.length() > 24 ? n.substring(0, 24) + "…" : n)));
        items.add(TextSettingsCellFactory.of(sentCountRow, "Отправлено сообщений", String.valueOf(UmbraTweaks.sentCount())));
        items.add(UItem.asShadow("Нажмите на счётчик, чтобы сбросить"));

        items.add(UItem.asHeader("Маки и Умби"));
        items.add(UItem.asCheck(poppiesRow, "Тема «Маки»", "Розовые маки падают по всему экрану, интерфейс розовеет, по краям цветы. Три пойманных мака собираются в букет").setChecked(UmbraPoppies.isEnabled()));
        items.add(TextSettingsCellFactory.of(opacityRow, "Прозрачность", UmbraPoppies.opacity() + "%"));
        items.add(TextSettingsCellFactory.of(pickRow, "Что падает: выбрать из галереи", UmbraPoppies.hasCustom() ? "своя картинка" : "маки"));
        items.add(TextSettingsCellFactory.of(umbiRow, "Пусть падает Умби"));
        if (UmbraPoppies.hasCustom()) {
            items.add(TextSettingsCellFactory.of(resetPictureRow, "Вернуть маки"));
        }
        items.add(TextSettingsCellFactory.of(sizeRow, "Размер", UmbraPoppies.sizePercent() + "%"));
        items.add(TextSettingsCellFactory.of(speedRow, "Скорость", UmbraPoppies.speedPercent() + "%"));
        items.add(TextSettingsCellFactory.of(countRow, "Количество", String.valueOf(UmbraPoppies.count())));
        items.add(TextSettingsCellFactory.of(resetAllRow, "Сбросить настройки Umbra"));
        items.add(UItem.asShadow("Ещё около сотни настроек: Настройки → Настройки Neko"));
    }

    private int fontIndex() {
        int font = UmbraTweaks.messageFont();
        return font >= 0 && font < FONTS.length ? font : 0;
    }

    @Override
    public void onActivityResultFragment(int requestCode, int resultCode, android.content.Intent data) {
        super.onActivityResultFragment(requestCode, resultCode, data);
        if (requestCode == PICK_IMAGE && resultCode == android.app.Activity.RESULT_OK && data != null && data.getData() != null) {
            UmbraPoppies.setCustomImage(data.getData());
            listView.adapter.update(false);
        }
    }

    private void flip(String key, UItem item, View view) {
        UmbraTweaks.toggle(key);
        check(UmbraTweaks.is(key), item, view);
    }

    private void check(boolean value, UItem item, View view) {
        item.setChecked(value);
        if (view instanceof TextCheckCell) {
            ((TextCheckCell) view).setChecked(value);
        }
    }

    @Override
    protected void onItemClick(UItem item, View view, int position, float x, float y) {
        int id = item.id;
        if (id == titleRow) {
            editTextDialog("Название на главном экране", "Umbra", UmbraTweaks.customTitle(), true, value -> {
                UmbraTweaks.setCustomTitle(value);
                listView.adapter.update(false);
                showRestartBulletin();
            });
        } else if (id == fontRow) {
            showPopup(new ArrayList<>(Arrays.asList(FONTS)), fontIndex(), item, view, i -> {
                UmbraTweaks.setMessageFont(i);
                listView.adapter.update(false);
                showRestartBulletin();
            });
        } else if (id == keepScreenRow) {
            flip("keep_screen_on", item, view);
        } else if (id == secureRow) {
            flip("secure_screen", item, view);
            showRestartBulletin();
        } else if (id == hidePhoneRow) {
            flip("hide_phone", item, view);
        } else if (id == keepKickedRow) {
            KeepKicked.setEnabled(!KeepKicked.enabled());
            check(KeepKicked.enabled(), item, view);
        } else if (id == confirmStickerRow) {
            flip("confirm_sticker", item, view);
        } else if (id == confirmGifRow) {
            flip("confirm_gif", item, view);
        } else if (id == antiCapsRow) {
            flip("anti_caps", item, view);
        } else if (id == autoCapRow) {
            flip("auto_cap", item, view);
        } else if (id == tidyRow) {
            flip("tidy_spaces", item, view);
        } else if (id == spaceCommaRow) {
            flip("space_comma", item, view);
        } else if (id == repeatPunctRow) {
            flip("repeat_punct", item, view);
        } else if (id == punctRow) {
            flip("smart_punct", item, view);
        } else if (id == stripZwRow) {
            flip("strip_zw", item, view);
        } else if (id == autoSignRow) {
            flip("auto_sign", item, view);
        } else if (id == signTextRow) {
            editTextDialog("Текст автоподписи", "— Umbra", UmbraTweaks.signature(), true, value -> {
                UmbraTweaks.setSignature(value);
                listView.adapter.update(false);
            });
        } else if (id == notesRow) {
            editTextDialog("Мои заметки", "Черновик или напоминание…", UmbraTweaks.notes(), false, value -> {
                UmbraTweaks.setNotes(value);
                listView.adapter.update(false);
            });
        } else if (id == sentCountRow) {
            UmbraTweaks.resetSentCount();
            listView.adapter.update(false);
        } else if (id == poppiesRow) {
            UmbraPoppies.setEnabled(!UmbraPoppies.isEnabled());
            check(UmbraPoppies.isEnabled(), item, view);
        } else if (id == pickRow) {
            android.content.Intent pick = new android.content.Intent(android.content.Intent.ACTION_GET_CONTENT);
            pick.setType("image/*");
            startActivityForResult(pick, PICK_IMAGE);
        } else if (id == umbiRow) {
            UmbraPoppies.setUmbi();
            listView.adapter.update(false);
        } else if (id == resetPictureRow) {
            UmbraPoppies.clearCustom();
            listView.adapter.update(false);
        } else if (id == opacityRow) {
            choose(item, view, new int[]{100, 80, 60, 40, 20}, UmbraPoppies.opacity(), "%", UmbraPoppies::setOpacity);
        } else if (id == sizeRow) {
            choose(item, view, new int[]{50, 75, 100, 150, 200}, UmbraPoppies.sizePercent(), "%", UmbraPoppies::setSizePercent);
        } else if (id == speedRow) {
            choose(item, view, new int[]{40, 70, 100, 150, 250}, UmbraPoppies.speedPercent(), "%", UmbraPoppies::setSpeedPercent);
        } else if (id == countRow) {
            choose(item, view, new int[]{2, 5, 9, 15, 30}, UmbraPoppies.count(), "", UmbraPoppies::setCount);
        } else if (id == resetAllRow && getParentActivity() != null) {
            new AlertDialog.Builder(getParentActivity(), getResourceProvider())
                    .setTitle("Сбросить все настройки Umbra?")
                    .setPositiveButton(LocaleController.getString(R.string.OK), (dialog, which) -> {
                        UmbraTweaks.resetAll();
                        UmbraPoppies.rebuild();
                        listView.adapter.update(false);
                        showRestartBulletin();
                    })
                    .setNegativeButton(LocaleController.getString(R.string.Cancel), null)
                    .show();
        }
    }

    private void choose(UItem item, View view, int[] values, int current, String suffix, java.util.function.IntConsumer apply) {
        ArrayList<String> labels = new ArrayList<>();
        int selected = 0;
        for (int i = 0; i < values.length; i++) {
            labels.add(values[i] + suffix);
            if (values[i] == current) {
                selected = i;
            }
        }
        showPopup(labels, selected, item, view, i -> {
            apply.accept(values[i]);
            listView.adapter.update(false);
        });
    }

    private void editTextDialog(String title, String hint, String current, boolean singleLine, java.util.function.Consumer<String> save) {
        if (getParentActivity() == null) {
            return;
        }
        EditText input = new EditText(getParentActivity());
        input.setSingleLine(singleLine);
        if (!singleLine) {
            input.setMinLines(4);
            input.setGravity(Gravity.TOP | Gravity.START);
        }
        input.setText(current);
        input.setHint(hint);
        input.setTextColor(getThemedColor(Theme.key_windowBackgroundWhiteBlackText));
        input.setHintTextColor(getThemedColor(Theme.key_windowBackgroundWhiteHintText));
        FrameLayout holder = new FrameLayout(getParentActivity());
        holder.addView(input, LayoutHelper.createFrame(LayoutHelper.MATCH_PARENT, LayoutHelper.WRAP_CONTENT, Gravity.TOP, 22, 0, 22, 0));
        AlertDialog.Builder builder = new AlertDialog.Builder(getParentActivity(), getResourceProvider());
        builder.setTitle(title);
        builder.setView(holder);
        builder.setPositiveButton(LocaleController.getString(R.string.OK), (dialog, which) -> save.accept(input.getText().toString()));
        builder.setNegativeButton(LocaleController.getString(R.string.Cancel), null);
        showDialog(builder.create());
    }

    @Override
    protected String getActionBarTitle() {
        return "Umbra";
    }
}
""")

main_settings = "TMessagesProj/src/main/java/org/telegram/ui/SettingsActivity.java"
neko_entry = "        items.add(SettingCell.Factory.of(50, 0xFFD1E4FF, 0xFF9EC5FF, R.drawable.filled_profile_settings, getString(R.string.NekoSettings)));\n"
edit(main_settings, neko_entry,
     '        items.add(SettingCell.Factory.of(51, 0xFFFFC2DA, 0xFFFF8FBF, R.drawable.filled_profile_settings, "Umbra"));\n' + neko_entry)
edit(main_settings, "            case 50: {\n                presentSettingFragment(new NekoSettingsActivity());\n",
     "            case 51: {\n                presentSettingFragment(new tw.nekomimi.nekogram.settings.UmbraSettingsActivity());\n                break;\n            }\n"
     "            case 50: {\n                presentSettingFragment(new NekoSettingsActivity());\n")

# Hide the phone number in the settings header.
edit(main_settings, '        if (user != null) {\n            sb.append(PhoneFormat.getInstance().format("+" + user.phone));\n        }\n',
     '        if (user != null && !app.umbra.UmbraTweaks.is("hide_phone")) {\n            sb.append(PhoneFormat.getInstance().format("+" + user.phone));\n        }\n')
edit(main_settings, '            sb.append(" • @").append(username);\n',
     '            if (sb.length() > 0) {\n                sb.append(" • ");\n            }\n            sb.append("@").append(username);\n')
edit(main_settings, "    public void onResume() {\n        super.onResume();\n        if (listView.adapter != null) {",
     "    public void onResume() {\n        super.onResume();\n        setInfo();\n        if (listView.adapter != null) {")
edit(main_settings, '} else if (suggestions.contains("VALIDATE_PHONE_NUMBER") && getUserConfig().getCurrentUser() != null) {',
     '} else if (!app.umbra.UmbraTweaks.is("hide_phone") && suggestions.contains("VALIDATE_PHONE_NUMBER") && getUserConfig().getCurrentUser() != null) {')

# Custom title on the chat list.
edit("TMessagesProj/src/main/java/tw/nekomimi/nekogram/helpers/TypefaceHelper.java",
     "new SpannableStringBuilder(getString(R.string.AppName));",
     "new SpannableStringBuilder(app.umbra.UmbraTweaks.title(getString(R.string.AppName)));")

# Message font.
edit("TMessagesProj/src/main/java/org/telegram/ui/ActionBar/Theme.java",
     "                chat_msgTextPaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);\n",
     "                chat_msgTextPaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);\n                chat_msgTextPaint.setTypeface(app.umbra.UmbraTweaks.messageTypeface());\n")

# Block screenshots.
edit(launch, "() -> SharedConfig.passcodeHash.length() > 0 && !SharedConfig.allowScreenCapture);",
     '() -> app.umbra.UmbraTweaks.is("secure_screen") || (SharedConfig.passcodeHash.length() > 0 && !SharedConfig.allowScreenCapture));')

# Keep the screen on inside a chat.
edit(chat_activity, "        fragmentView = contentView = new ChatActivityFragmentView(context, parentLayout);\n",
     '        fragmentView = contentView = new ChatActivityFragmentView(context, parentLayout);\n        contentView.setKeepScreenOn(app.umbra.UmbraTweaks.is("keep_screen_on"));\n')

# Text fixes and send confirmations.
enter = "TMessagesProj/src/main/java/org/telegram/ui/Components/ChatActivityEnterView.java"
edit(enter, "            text = AndroidUtilities.getTrimmedString(text);\n        }\n        boolean supportsNewEntities",
     "            text = AndroidUtilities.getTrimmedString(text);\n        }\n        text = app.umbra.UmbraTweaks.fix(text);\n        boolean supportsNewEntities")
edit(enter, "\n                if (!showConfirmAlert(runnable)) {\n                    runnable.run();\n                }\n",
     '\n                if (!showConfirmAlert(runnable)) {\n                    app.umbra.UmbraTweaks.confirm(parentActivity, "confirm_sticker", "Отправить стикер?", resourcesProvider, runnable);\n                }\n')
edit(enter, "\n                        if (!showConfirmAlert(runnable)) {\n                            runnable.run();\n                        }\n",
     '\n                        if (!showConfirmAlert(runnable)) {\n                            app.umbra.UmbraTweaks.confirm(parentActivity, "confirm_gif", "Отправить GIF?", resourcesProvider, runnable);\n                        }\n')

print("features applied")
