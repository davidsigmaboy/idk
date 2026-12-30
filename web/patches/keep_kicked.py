# Umbra - SPDX-License-Identifier: GPL-2.0-or-later, see LICENSE and NOTICE.md.
# Keep chats you were removed from: a channel you lost access to stays in the chat list.
import pathlib, sys
p = pathlib.Path(sys.argv[1]) / "src/lib/storages/dialogs.ts"
s = p.read_text()
old = "        chat._ === 'channelForbidden' ||\n        // (chat as Chat.chat).pFlags.deactivated"
new = "        // Umbra: keep chats we were removed from\n        false ||\n        // (chat as Chat.chat).pFlags.deactivated"
assert s.count(old) == 1, "canSaveDialog block not found"
p.write_text(s.replace(old, new))
print("keep_kicked applied")
