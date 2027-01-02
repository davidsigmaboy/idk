#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-2.0-or-later, see LICENSE and NOTICE.md.
"""Shows Umbra badges before user names in tweb. Usage: badges.py <tweb dir>"""
import base64, json, pathlib, sys

repo = pathlib.Path(__file__).resolve().parents[2]
tweb = pathlib.Path(sys.argv[1])
url = (repo / 'server/badges/url.txt').read_text().strip().rstrip('/')
images = {n: 'data:image/png;base64,' + base64.b64encode((repo / f'branding/badges/{n}.png').read_bytes()).decode()
          for n in ('umbi', 'umbra', 'phonk')}

module = '''const URL_BASE: string = %s;
const IMAGES: {[badge: string]: string} = %s;

let badges: {[username: string]: string} = {};
let loaded: Promise<void>;
let loadedAt = 0;

function load() {
  if(URL_BASE && Date.now() - loadedAt > 300000) {
    loadedAt = Date.now();
    loaded = fetch(URL_BASE + '/badges')
    .then((r) => r.ok ? r.json() : Promise.reject())
    .then((data) => { badges = data; }, () => {});
  }
  return loaded;
}

export default async function umbraBadge(element: HTMLElement, peerId: PeerId, getPeer: () => Promise<any>) {
  if(!URL_BASE || !peerId || !peerId.isUser()) return;
  const [peer] = await Promise.all([getPeer(), load()]);
  if(!peer || element.dataset.peerId !== '' + peerId) return;

  const names: string[] = [peer.username, ...(peer.usernames || []).map((u: any) => u.username)];
  const badge = names.map((n) => n && badges[n.toLowerCase()]).find(Boolean);
  element.querySelector(':scope > .umbra-badge')?.remove();
  if(!badge || !IMAGES[badge]) return;

  const img = document.createElement('img');
  img.className = 'umbra-badge';
  img.src = IMAGES[badge];
  img.alt = '';
  img.style.cssText = 'width:1.15em;height:1.15em;margin-inline-end:.25em;vertical-align:-.2em;display:inline-block';
  element.prepend(img);
}
''' % (json.dumps(url), json.dumps(images))
(tweb / 'src/components/umbraBadge.ts').write_text(module)


def edit(path, old, new):
    p = tweb / path
    s = p.read_text()
    assert s.count(old) == 1, (path, old)
    p.write_text(s.replace(old, new))


TITLE = 'src/components/peerTitle.ts'
edit(TITLE, "import rootScope from '@lib/rootScope';\n",
     "import rootScope from '@lib/rootScope';\nimport umbraBadge from '@components/umbraBadge';\n")
edit(TITLE, '    this.setHasInner(hasInner);\n  }\n}',
     '    this.setHasInner(hasInner);\n\n'
     '    const shownId = this.options.peerId;\n'
     '    // "Saved Messages" is not a name, so it gets no badge.\n'
     '    if(!(shownId === rootScope.myId && this.options.dialog)) {\n'
     '      umbraBadge(this.element, shownId, () => managers.appPeersManager.getPeer(shownId)).catch(() => {});\n'
     '    }\n  }\n}')
print('badges:', url or 'no server address yet, badges stay hidden')
