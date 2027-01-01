# -*- coding: utf-8 -*-
"""Build dist/ từ source: wipe -> mirror -> minify CSS (chỉ trong dist).
Khái quát từ bản cũ đã mất khi folder local bị wipe (2027-01-01).
Không deploy admin.html, README, config; không mang tools/dist ra ngoài.
"""
import os, re, shutil, sys

SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(SRC, 'dist')

EXCLUDE_FILES = {'admin.html', 'README.md', 'firebase.json', '.firebaserc',
                 '.gitignore', '.nojekyll'}
EXCLUDE_DIRS = {'tools', 'dist', '.git', 'node_modules', '__pycache__', '.pnpm-store',
                '.firebase', '.wrangler', 'reports'}


def minify_css(css):
    css = re.sub(r'/\*[^*]*\*+(?:[^/*][^*]*\*+)*/', '', css)
    css = '\n'.join(l.strip() for l in css.splitlines())
    css = ' '.join(css.split())
    css = re.sub(r'\s*([{}:;,>~+])\s*', r'\1', css)
    css = css.replace(';}', '}')
    return css.strip() + '\n'


def build():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)
    n_html = n_asset = n_css = 0
    for dp, dn, fn in os.walk(SRC):
        rel = os.path.relpath(dp, SRC)
        if rel.split(os.sep)[0] in EXCLUDE_DIRS:
            dn[:] = []
            continue
        for f in fn:
            if f in EXCLUDE_FILES:
                continue
            src = os.path.join(dp, f)
            dst = os.path.join(DIST, os.path.relpath(src, SRC))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if f.endswith('.css'):
                open(dst, 'w', encoding='utf-8', newline='').write(
                    minify_css(open(src, encoding='utf-8').read()))
                n_css += 1
            elif f.endswith(('.html', '.xml', '.txt', '.js', '.json', '.svg')):
                shutil.copy2(src, dst)
                n_html += 1 if f.endswith('.html') else 0
                n_asset += 1
            else:
                shutil.copy2(src, dst)
                n_asset += 1
    print(f'dist built: {n_html} html, {n_css} css (minified), {n_asset} assets')
    total = sum(len(fn) for _, _, fn in os.walk(DIST))
    print(f'total files in dist: {total}')
    return total


if __name__ == '__main__':
    t = build()
    sys.exit(0 if t >= 55 else 1)
