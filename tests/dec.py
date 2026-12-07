#!/usr/bin/env python3
"""Append a numbered DECISIONS entry, or refuse loudly.

The bug this replaces: a guard of the form `if '147.' not in text` skips the write whenever the
string "147." appears anywhere in the file - inside a measurement, a date, another entry's prose -
and then the caller reports success. Two failures at once: a wrong guard and a false success.

Rules here:
  * an entry is a line that STARTS with `<n>.` (optionally `## <n>.`), so only a real heading counts
  * an existing entry with the same number is a hard error, not a skip: exit 3, print both headings
  * after writing, the file is read back and the heading is required to be present; if it is not,
    exit 4. Nothing returns 0 without the heading being in the file.

usage: dec.py DECISIONS.md 147 "**The panel is anchored...** rest of the entry"
"""
import re, sys

HEAD = re.compile(r'^(?:##\s*)?(\d+)\.\s', re.M)

def entries(text):
    return [(m.group(1), text[m.start():text.find('\n', m.start())]) for m in HEAD.finditer(text)]

def main(argv):
    if len(argv) != 4:
        sys.exit('usage: dec.py <file> <number> <text>')
    path, num, body = argv[1], argv[2], argv[3]
    text = open(path).read()
    have = dict(entries(text))
    if num in have:
        sys.stderr.write('dec.py: refusing to write %s. - that number already exists:\n  %s\n' % (num, have[num][:160]))
        sys.exit(3)
    new = text.rstrip('\n') + '\n' + num + '. ' + body.strip() + '\n'
    open(path, 'w').write(new)
    back = open(path).read()
    line = [h for n, h in entries(back) if n == num]
    if not line:
        sys.stderr.write('dec.py: wrote %s. but the heading is not in the file on read-back\n' % num)
        sys.exit(4)
    print('dec.py: wrote %s. -> %s' % (num, line[-1][:160]))

if __name__ == '__main__':
    main(sys.argv)
