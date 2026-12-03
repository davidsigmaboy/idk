#!/usr/bin/env python3
# Umbra - PolyForm Noncommercial License 1.0.0, see LICENSE.md and NOTICE.md.
"""Rewrites the placeholder google-services.json with values that have the shape Firebase expects.

neko_brand.py wrote 'placeholder' as the API key. Firebase checks the format of the app id and of the
API key (a key starts with 'AIza' and is 39 characters long) when it starts, and it starts in EVERY process
of the app, before the app's own code runs. With the old placeholder the app died at launch, and so did the
separate crash-screen process, which is why no error screen was ever shown.
The values below are fake but well-formed: Firebase starts, and only its network calls fail (silently).
Usage: neko_firebase.py <nekogram-dir>  (run after neko_brand.py)"""
import json, pathlib, sys

PACKAGE = "app.umbra.client"
root = pathlib.Path(sys.argv[1])
p = root / "TMessagesProj_App/google-services.json"
assert p.exists(), "google-services.json not found, run neko_brand.py first"

api_key = "AIza" + "SyA" + "0" * 32          # 'AIza' + 35 characters
assert len(api_key) == 39

p.write_text(json.dumps({
    "project_info": {
        "project_number": "123456789012",
        "project_id": "umbra-local",
        "storage_bucket": "umbra-local.appspot.com"},
    "client": [{
        "client_info": {
            "mobilesdk_app_id": "1:123456789012:android:0123456789abcdef0123",
            "android_client_info": {"package_name": PACKAGE}},
        "api_key": [{"current_key": api_key}]}],
    "configuration_version": "1"}, indent=2))
print("google-services.json rewritten with well-formed placeholder values")
