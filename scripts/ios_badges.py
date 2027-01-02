#!/usr/bin/env python3
# Umbra - SPDX-License-Identifier: GPL-2.0-or-later, see LICENSE and NOTICE.md.
"""Shows Umbra badges next to user names on iOS, in the place of the premium/verified icon.
Usage: ios_badges.py <ghostgram-dir>. Run after the Umbra patches. Every edit asserts its target."""
import base64, pathlib, re, sys

repo = pathlib.Path(__file__).resolve().parent.parent
root = pathlib.Path(sys.argv[1]) / "submodules"
url = (repo / "server/badges/url.txt").read_text().strip().rstrip("/")


def edit(path, old, new, count=1):
    p = root / path
    s = p.read_text()
    assert s.count(old) == count, f"{path}: expected {count} of {old[:70]!r}, got {s.count(old)}"
    p.write_text(s.replace(old, new))


def after_line(path, pattern, make, count):
    """Adds make(indent) after every block matching pattern (group 1 is its indent)."""
    p = root / path
    s, n = re.subn(pattern, lambda m: m.group(0) + make(m.group(1)), p.read_text())
    assert n == count, f"{path}: expected {count} of {pattern!r}, got {n}"
    p.write_text(s)


images = ",\n".join(
    f'        "{name}": "{base64.b64encode((repo / f"branding/badges/{name}.png").read_bytes()).decode()}"'
    for name in ("umbi", "umbra", "phonk"))

(root / "TelegramUI/Components/EmojiStatusComponent/Sources/UmbraBadges.swift").write_text('''import Foundation
import UIKit

/// Who has which Umbra badge, asked from the badge server at most every five minutes.
public enum UmbraBadges {
    private static let server = "''' + url + '''"
    private static let lock = NSLock()
    private static var badges: [String: String] = [:]
    private static var loadedAt = Date.distantPast
    private static let images: [String: UIImage] = [
''' + images + '''
    ].compactMapValues { (text: String) -> UIImage? in
        return Data(base64Encoded: text).flatMap { UIImage(data: $0, scale: 4.0) }
    }

    public static func image(_ username: String?) -> UIImage? {
        refresh()
        guard let username = username else {
            return nil
        }
        lock.lock()
        let badge = badges[username.lowercased()]
        lock.unlock()
        return badge.flatMap { images[$0] }
    }

    private static func refresh() {
        guard let url = URL(string: server + "/badges"), !server.isEmpty else {
            return
        }
        lock.lock()
        let isDue = Date().timeIntervalSince(loadedAt) > 300.0
        if isDue {
            loadedAt = Date()
        }
        lock.unlock()
        if !isDue {
            return
        }
        URLSession.shared.dataTask(with: url) { data, _, _ in
            guard let data = data, let fresh = (try? JSONSerialization.jsonObject(with: data)) as? [String: String] else {
                return
            }
            lock.lock()
            badges = fresh
            lock.unlock()
        }.resume()
    }
}
''')

# chat list (both the "message author" and the "chat" rows)
after_line("ChatListUI/Sources/Node/ChatListItem.swift",
           r"\n( +)if peer\.isVerified \{\n +currentCredibilityIconContent = \.verified\([^\n]*\n +\}",
           lambda i: f"\n{i}if case .user = peer, let umbraBadge = UmbraBadges.image(peer.addressName) {{\n"
                     f"{i}    currentCredibilityIconContent = .image(image: umbraBadge, tintColor: nil)\n{i}}}", 2)

# chat header
TITLE = "TelegramUI/Components/ChatTitleView/Sources/ChatTitleView.swift"
edit(TITLE, "    private var titleCredibilityIcon: ChatTitleCredibilityIcon = .none\n",
     "    private var titleCredibilityIcon: ChatTitleCredibilityIcon = .none\n    private var umbraBadge: UIImage?\n")
edit(TITLE, "                var titleCredibilityIcon: ChatTitleCredibilityIcon = .none\n",
     "                var titleCredibilityIcon: ChatTitleCredibilityIcon = .none\n                var umbraBadge: UIImage?\n")
after_line(TITLE,
           r"\n( +)if peer\.isVerified \{\n +titleCredibilityIcon = \.verified\n +\}",
           lambda i: f"\n{i}if peer is TelegramUser {{\n{i}    umbraBadge = UmbraBadges.image(peer.addressName)\n{i}}}", 1)
edit(TITLE, "                if titleCredibilityIcon != self.titleCredibilityIcon {\n",
     "                if titleCredibilityIcon != self.titleCredibilityIcon || umbraBadge !== self.umbraBadge {\n"
     "                    self.umbraBadge = umbraBadge\n")
edit(TITLE, "        let titleCredibilityContent: EmojiStatusComponent.Content\n",
     "        var titleCredibilityContent: EmojiStatusComponent.Content\n")
edit(TITLE, "        let titleVerifiedContent: EmojiStatusComponent.Content\n",
     "        if let umbraBadge = self.umbraBadge {\n"
     "            titleCredibilityContent = .image(image: umbraBadge, tintColor: nil)\n"
     "        }\n        \n"
     "        let titleVerifiedContent: EmojiStatusComponent.Content\n")

# profile header
HEADER = "TelegramUI/Components/PeerInfo/PeerInfoScreen/Sources/PeerInfoHeaderNode.swift"
edit(HEADER, "            let emojiRegularStatusContent: EmojiStatusComponent.Content\n            let emojiExpandedStatusContent: EmojiStatusComponent.Content\n            switch credibilityIcon {\n",
     "            var emojiRegularStatusContent: EmojiStatusComponent.Content\n            var emojiExpandedStatusContent: EmojiStatusComponent.Content\n            switch credibilityIcon {\n")
edit(HEADER, "            let iconSize = self.titleCredibilityIconView.update(\n",
     "            if let peer, case .user = peer, let umbraBadge = UmbraBadges.image(peer.addressName) {\n"
     "                emojiRegularStatusContent = .image(image: umbraBadge, tintColor: nil)\n"
     "                emojiExpandedStatusContent = emojiRegularStatusContent\n"
     "            }\n            \n"
     "            let iconSize = self.titleCredibilityIconView.update(\n")

# sender names in groups
BUBBLE = "TelegramUI/Components/Chat/ChatMessageBubbleItemNode/Sources/ChatMessageBubbleItemNode.swift"
edit(BUBBLE, "            if let rawAuthorNameColor = authorNameColor {\n                var dimColors = false\n",
     "            if let umbraUser = effectiveAuthor as? TelegramUser, let umbraBadge = UmbraBadges.image(umbraUser.addressName) {\n"
     "                currentCredibilityIcon = (.image(image: umbraBadge, tintColor: nil), nil)\n"
     "            }\n"
     "            if let rawAuthorNameColor = authorNameColor {\n                var dimColors = false\n")
print("badges:", url or "no server address yet, badges stay hidden")
