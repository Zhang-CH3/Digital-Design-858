"""Map exact JPEG byte ranges to offline Android book pages. Source files stay intact."""
from __future__ import annotations

import mmap
import re
import zipfile
from collections import defaultdict

BOOK = 'assets/assets/book.pdf'
PREFIX = 'assets/assets/pages/'
INDEX = 'assets/book-pages.tsv'
TEXT = {'.css', '.html', '.js', '.json', '.svg', '.txt', '.xml'}
PAGES = {f'{PREFIX}{i:03d}.jpg' for i in range(1, 256)}


def site_inventory(site):
    return {'assets/'+p.relative_to(site).as_posix(): p for p in sorted(site.rglob('*')) if p.is_file()}


def book_ranges(files):
    """Use the short key only to locate candidates. Always compare the entire file."""
    if INDEX in files:
        raise ValueError('Reserved APK asset name: '+INDEX)
    pages = {n for n in files if n.startswith(PREFIX) and n.endswith('.jpg')}
    if not pages and BOOK not in files:
        return {}  # sdk/build.py --sample has no book
    if pages != PAGES or BOOK not in files:
        raise ValueError('Incomplete book: expected PDF and pages 001..255')
    found = {}
    with files[BOOK].open('rb') as src, mmap.mmap(src.fileno(), 0, access=mmap.ACCESS_READ) as pdf:
        offsets = defaultdict(list)
        start = 0
        while (i := pdf.find(b'\xff\xd8\xff', start)) >= 0:
            offsets[pdf[i+1024:i+1088]].append(i)
            start = i+1
        for name in sorted(pages):
            page = files[name].read_bytes()
            for i in offsets.get(page[1024:1088], ()):
                if len(page) and pdf[i:i+len(page)] == page:
                    found[name] = (i, len(page))
                    break
    return found


def page_index(ranges):
    # Android AssetManager.open() omits the outer "assets/".
    return ''.join(f'{name[7:]}\t{i}\t{size}\n'
                   for name, (i, size) in sorted(ranges.items())).encode('ascii')


def add_assets(z, files):
    ranges = book_ranges(files)
    if BOOK in files:
        z.writestr(INDEX, page_index(ranges), compress_type=zipfile.ZIP_DEFLATED)
        print(f'Book: {len(ranges)} exact PDF ranges, {len(PAGES)-len(ranges)} standalone JPEGs, '
              f'{sum(size for _,size in ranges.values()):,} duplicated bytes removed')
    for name, path in files.items():
        if name in ranges:
            continue
        method = zipfile.ZIP_DEFLATED if path.suffix.lower() in TEXT else zipfile.ZIP_STORED
        z.write(path, name, compress_type=method)


def verify_ranges(z, files):
    """Verify on-disk index, stored PDF and every recovered JPEG. Caller checks direct files."""
    expected = book_ranges(files)
    physical = set(files).difference(expected)
    if BOOK in files:
        physical.add(INDEX)
    if physical != {n for n in z.namelist() if n.startswith('assets/')}:
        raise ValueError('APK asset inventory differs from source site and exact book ranges')
    if BOOK not in files:
        return set()
    if z.getinfo(BOOK).compress_type != zipfile.ZIP_STORED:
        raise ValueError('PDF must be ZIP_STORED for random access')
    index = z.read(INDEX)
    if index != page_index(expected):
        raise ValueError('Incorrect Android book page index')
    restored = set()
    # A single sequential extraction verifies the PDF CRC. No page uses an unchecked offset.
    pdf = memoryview(z.read(BOOK))
    for line in index.decode('ascii').splitlines():
        path, offset, length = line.split('\t')
        name = 'assets/'+path
        if not re.fullmatch(r'assets/pages/[0-9]{3}\.jpg', path) or name in restored:
            raise ValueError('Unexpected or repeated page: '+name)
        i, size = int(offset), int(length)
        if size <= 0 or i < 0 or i+size > len(pdf) or pdf[i:i+size] != files[name].read_bytes():
            raise ValueError('Book page differs from source: '+name)
        restored.add(name)
    if restored != set(expected):
        raise ValueError('Incomplete Android book index')
    return restored

