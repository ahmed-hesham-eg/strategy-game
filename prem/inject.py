#!/usr/bin/env python3
"""Idempotent: keeps the lane-2 premium UI files loaded and cached, and restamps the build.

    python3 prem/inject.py                        ensure every premium file is in the page and the cache
    python3 prem/inject.py --set 20261207700000   restamp to an explicit build id (the sequence main uses)
    python3 prem/inject.py --bump                 restamp to the wall clock

Two things this must never do again, both of which it did on 2026-12-07:

  * it rebuilt the prem60/early60 load tags from its own hardcoded list, so a file another lane had added
    to that block (prem/ma3b.js, prem/un80.js) vanished from the page;
  * it wrote index.html before it noticed that sw.js no longer had a `const FILES=[...]` list (it is
    `const CORE=[...]` now), leaving 13 of the 24 `?v=` tokens stripped. A page whose script tags lose
    their ?v= is served from the previous build's cache: that is how a build half-loads.

So: existing tags are kept verbatim and only missing ones are added, the version is bumped across both
files in one pass, and nothing is written unless the `?v=` token count is unchanged and the CORE list did
not shrink.
"""
import re, sys, time

FILES=['prem/strings_en.js','prem/prem_data.js','prem/prem60.js','prem/kit60.js','prem/end60.js','prem/sum13.js']
EXTRA_CACHE=['prem/mig59.js']  # precached by the service worker but loaded on demand (Arabic save migration map)
CSS=['prem/prem60.css','prem/kit60.css','prem/look1.css']
EARLY_CSS=['prem/early60.css']
EARLY_JS=['prem/early60.js']
BLOCKS=(('early60', EARLY_CSS+EARLY_JS), ('prem60', CSS+FILES))


def tag_for(path, ver):
    q = '?v=%s' % ver if ver else ''
    if path.endswith('.css'):
        return '<link rel="stylesheet" href="%s%s">' % (path, q)
    return '<script src="%s%s"></script>' % (path, q)


def ensure_block(h, name, want, ver):
    """Add the tags that are missing from the block. Existing tags are left exactly as they are."""
    m = re.search(r'<!--%s-->(.*?)<!--/%s-->' % (name, name), h, re.S)
    inner = m.group(1) if m else ''
    have = re.findall(r'(?:href|src)="([^"?]+)', inner)
    add = ''.join(tag_for(p, ver) for p in want if p not in have)
    block = '<!--%s-->%s%s<!--/%s-->' % (name, inner, add, name)
    if m:
        return h[:m.start()] + block + h[m.end():]
    if name == 'early60':
        return h.replace('</head>', '\n' + block + '\n</head>', 1)
    i = h.rindex('</body>')
    return h[:i] + block + '\n' + h[i:]


def unstamped(h):
    """Load tags in the two blocks that carry no ?v= build id. One of these is what half-loads a build."""
    out = []
    for name, _ in BLOCKS:
        m = re.search(r'<!--%s-->(.*?)<!--/%s-->' % (name, name), h, re.S)
        if not m:
            out.append('<!--%s--> block missing' % name)
            continue
        for tag in re.findall(r'<(?:link|script)[^>]*>', m.group(1)):
            if '?v=' not in tag:
                f = re.search(r'(?:href|src)="([^"]+)"', tag)
                out.append(f.group(1) if f else tag[:40])
    return out


def core_entries(s):
    m = re.search(r'const CORE=\[(.*?)\];', s, re.S)
    if not m:
        sys.exit('inject.py: no const CORE=[...] in sw.js')
    return m.group(1), len(re.findall(r'"', m.group(1))) // 2


def main():
    h = open('index.html').read()
    s = open('sw.js').read()
    mv = re.search(r'const VERSION="(\d+)"', s)
    if not mv:
        sys.exit('inject.py: no const VERSION="..." in sw.js')
    old = mv.group(1)
    if '--set' in sys.argv:
        new = sys.argv[sys.argv.index('--set') + 1]
        if not re.fullmatch(r'\d+', new):
            sys.exit('inject.py: --set needs a numeric build id, got %r' % new)
    elif '--bump' in sys.argv:
        new = time.strftime('%Y%m%d%H%M%S')
    else:
        new = old

    tokens_before = h.count('?v=')
    cur, core_before = core_entries(s)

    for name, want in BLOCKS:
        h = ensure_block(h, name, want, new)
    if new != old:
        # one pass over both files: every ?v= tag, BUILD50 and its fallback carry the build id
        h = h.replace(old, new)
        s = s.replace(old, new)

    for f in FILES + CSS + EARLY_CSS + EARLY_JS + EXTRA_CACHE:
        if '"%s"' % f not in cur:
            cur += ',"%s"' % f
    m = re.search(r'const CORE=\[(.*?)\];', s, re.S)
    s = s.replace(m.group(0), 'const CORE=[%s];' % cur)
    if new != old:
        s = re.sub(r'const VERSION="\d+"', 'const VERSION="%s"' % new, s)

    tokens_after = h.count('?v=')
    _, core_after = core_entries(s)
    if tokens_after < tokens_before:
        sys.exit('inject.py: ?v= token count would drop %d -> %d in index.html; refusing to write'
                 % (tokens_before, tokens_after))
    bare = unstamped(h)
    if bare:
        sys.exit('inject.py: load tags without a ?v= build id: %s; refusing to write' % ', '.join(bare))
    if core_after < core_before:
        sys.exit('inject.py: CORE would shrink %d -> %d in sw.js; refusing to write' % (core_before, core_after))

    open('index.html', 'w').write(h)
    open('sw.js', 'w').write(s)
    print('ok version=%s ?v= tokens=%d core entries=%d' % (new, tokens_after, core_after))


main()
