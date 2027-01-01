# -*- coding: utf-8 -*-
"""Kiểm tra cấu trúc các trang con trong source tree (port từ check-structure.py
mất khi wipe folder 2027-01-01; bản này dùng đường dẫn tương đối, chạy được
bất kỳ机器 nào có source tree).

Checks per route: không placeholder sót, canonical đúng URL, tag cân bằng,
đường dẫn assets đúng depth, internal link không chết, đủ config.js/main.js/pages.css.
"""
import io, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMAIN = 'https://clickandfun.pages.dev'

import xml.etree.ElementTree as ET
tree = ET.parse(os.path.join(ROOT, 'sitemap.xml'))
ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
ROUTES = [u.find('s:loc', ns).text.replace(DOMAIN, '') or '/'
          for u in tree.getroot().findall('s:url', ns)]

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
        'link', 'meta', 'source', 'track', 'wbr', 'path', 'rect', 'circle',
        'use', 'stop', 'line', 'polygon', 'ellipse'}


class Bal(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append('mismatch </%s> at line %d (top=%s)' %
                               (tag, self.getpos()[0], self.stack[-1] if self.stack else 'EMPTY'))
            if tag in self.stack:
                while self.stack and self.stack[-1] != tag:
                    self.stack.pop()
                if self.stack:
                    self.stack.pop()
        else:
            self.stack.pop()


def local_exists(href, page_dir):
    if href.startswith(('http://', 'https://', 'mailto:', 'tel:', 'data:', '#')):
        return None
    path = href.split('#')[0].split('?')[0]
    if not path:
        return None
    full = os.path.normpath(os.path.join(os.path.join(ROOT, page_dir), path))
    if os.path.isdir(full):
        return os.path.exists(os.path.join(full, 'index.html'))
    if os.path.exists(full):
        return True
    return os.path.exists(full + '.html') or os.path.exists(os.path.join(full, 'index.html'))


def main():
    bad = 0
    for route in ROUTES:
        if route == '/':
            continue
        rel = route.strip('/')
        f = os.path.join(ROOT, rel, 'index.html')
        if not os.path.exists(f):
            print('MISSING', route); bad += 1; continue
        s = io.open(f, encoding='utf-8').read()
        probs = []
        if re.search(r'__[A-Z]+__', s):
            probs.append('leftover placeholder: %s' % re.findall(r'__[A-Z]+__', s)[:3])
        m = re.search(r'<link rel="canonical" href="([^"]+)"', s)
        if not m or m.group(1) != DOMAIN + route:
            probs.append('canonical wrong: %s' % (m.group(1) if m else 'MISSING'))
        b = Bal(); b.feed(s)
        if b.errors or b.stack:
            probs.append('tag balance: errors=%s unclosed=%s' % (b.errors[:2], b.stack[:5]))
        prefix = '../' * (route.strip('/').count('/') + 1)
        for asset in re.findall(r'(?:href|src)="([^"]*assets/[^"]+)"', s):
            if asset.startswith('/') or ('../' not in asset and not asset.startswith('assets')):
                probs.append('bad asset path: %s' % asset)
            elif asset.startswith('assets/') and prefix:
                probs.append('missing prefix on asset: %s' % asset)
        for href in re.findall(r'href="([^"]+)"', s):
            if href.startswith('#') or '://' in href or href.startswith(('mailto:', 'tel:')):
                continue
            if not local_exists(href, rel):
                probs.append('dead internal link: %s' % href)
        for need in ['config.js', 'main.js', 'pages.css']:
            if need not in s:
                probs.append('missing %s' % need)
        if probs:
            bad += 1
            print('BAD  %-45s' % route)
            for p in probs[:8]:
                print('     -', p)
        else:
            print('OK   %-45s' % route)
    print('\nBAD pages:', bad, '/', len(ROUTES) - 1)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
