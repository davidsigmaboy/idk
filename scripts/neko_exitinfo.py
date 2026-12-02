#!/usr/bin/env python3
# Umbra - PolyForm Noncommercial License 1.0.0, see LICENSE.md and NOTICE.md.
"""Adds an 'exit reason' report to Umbra's CrashReporter.
If the app is killed without a Java exception (native crash, startup failure), Android still records why.
On the next launch the app shows that record on the crash screen.
Usage: neko_exitinfo.py <nekogram-dir>  (run after neko_brand.py)"""
import pathlib, sys

p = pathlib.Path(sys.argv[1]) / "TMessagesProj/src/main/java/app/umbra/CrashReporter.java"
s = p.read_text()

old = "        if (isCrashProcess()) {\n            return;\n        }\n        final Thread.UncaughtExceptionHandler previous"
assert old in s, "install() not found"
s = s.replace(old, "        if (isCrashProcess()) {\n            return;\n        }\n        reportPreviousExit(context);\n        final Thread.UncaughtExceptionHandler previous", 1)

method = r'''    private static void reportPreviousExit(final Context context) {
        if (android.os.Build.VERSION.SDK_INT < 30) {
            return;
        }
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
            java.util.List<android.app.ApplicationExitInfo> list = am.getHistoricalProcessExitReasons(context.getPackageName(), 0, 6);
            android.content.SharedPreferences sp = context.getSharedPreferences("umbra_exit", Context.MODE_PRIVATE);
            long seen = sp.getLong("seen", 0);
            long newest = seen;
            StringBuilder sb = new StringBuilder("Why the app closed last time (Android exit info):\n\n");
            boolean any = false;
            for (android.app.ApplicationExitInfo info : list) {
                newest = Math.max(newest, info.getTimestamp());
                if (info.getTimestamp() <= seen) {
                    continue;
                }
                int reason = info.getReason();
                if (reason == android.app.ApplicationExitInfo.REASON_CRASH
                        || reason == android.app.ApplicationExitInfo.REASON_CRASH_NATIVE
                        || reason == android.app.ApplicationExitInfo.REASON_SIGNALED
                        || reason == android.app.ApplicationExitInfo.REASON_INITIALIZATION_FAILURE) {
                    sb.append(info.toString()).append("\n\n");
                    any = true;
                }
            }
            sp.edit().putLong("seen", newest).commit();
            if (any) {
                final String text = sb.toString();
                new android.os.Handler(android.os.Looper.getMainLooper()).post(() -> {
                    try {
                        Intent intent = new Intent(context, CrashActivity.class);
                        intent.putExtra("trace", text);
                        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                        context.startActivity(intent);
                    } catch (Throwable ignore) {
                    }
                });
            }
        } catch (Throwable ignore) {
        }
    }
'''
marker = "    public static class CrashActivity extends Activity {"
assert marker in s, "CrashActivity not found"
s = s.replace(marker, method + "\n" + marker, 1)
p.write_text(s)
print("exit info report added")
