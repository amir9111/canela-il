"""Check the generated Pages tree before giving Wrangler access to it."""
from html.parser import HTMLParser
import re
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote

root = Path("dist")
host = "canela-il.pages.dev"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids, self.targets, self.policies = set(), set(), set()
        self.refs = []
        self.lang = None
        self.order = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'html':
            self.lang = attrs.get('lang')
            assert attrs.get('dir') == 'rtl', self.path
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, (self.path, attrs['id'])
            self.ids.add(attrs['id'])
        if 'data-info' in attrs:
            self.policies.add(attrs['data-info'])
        if 'wa-send' in attrs.get('class', '').split():
            self.order = attrs.get('href')
        for key in ('href','src','poster'):
            if attrs.get(key):
                self.refs.append(attrs[key])
        self.targets.update(attrs.get('aria-labelledby', '').split())


def validate():
    all_files = list(root.rglob('*'))
    assert not any(p.is_symlink() for p in all_files), "Unexpected file link"
    files = [p for p in all_files if p.is_file()]
    assert 0 < len(files) <= 20_000
    pages = {}
    for p in files:
        assert 0 < p.stat().st_size <= 25 * 1024 * 1024, p
        assert p.name not in ('_worker.js', '_routes.json'), p
        assert not any(part.startswith('.') for part in p.parts), p
        if p.suffix != '.html':
            continue
        data = p.read_text(encoding='utf-8')
        page = Page(p)
        page.feed(data)
        assert host in data and 'chatgpt.site' not in data, p
        assert page.lang == ('he' if p.is_relative_to(root / 'he') else 'ar'), p
        assert page.targets <= page.ids, (p, page.targets - page.ids)
        pages[p] = page

    originals = []
    for prefix in ('', 'ar', 'he'):
        landing = pages[root / prefix / 'index.html']
        assert landing.order == 'https://wa.me/972545222945', landing.path
        assert {'ready-4','ready-6','ready-9','reorder','cart-cookie','menu'} <= landing.ids
        assert {'story', 'reviews', 'notes-track', 'feedback', 'timing-area'} <= landing.ids
        html = landing.path.read_text(encoding='utf-8')
        area = 'נצרת והסביבה' if prefix == 'he' else 'الناصرة وضواحيها'
        assert area in html.split('class="origin">', 1)[1].split('</p>', 1)[0]
        reviews = html.split('id="reviews"', 1)[1].split('</section>', 1)[0]
        assert '<img' not in reviews and 'href="#ready"' in reviews
        quotes = re.findall(r'<blockquote>([^<]+)</blockquote>', reviews)
        captions = re.findall(r'<figcaption lang="ar" dir="rtl">([^<]+)</figcaption>', reviews)
        assert quotes and len(quotes) == len(set(quotes))
        assert not any(re.search(r'(?:\d[\s()+.-]*){7}|@|https?://', text) for text in quotes + captions)
        if prefix == 'he':
            assert captions == originals and len(quotes) == len(originals)
            assert all(re.search('[א-ת]', text) for text in quotes)
        else:
            assert not captions and all(re.search('[ء-ي]', text) for text in quotes)
            if prefix == '':
                originals = quotes
            else:
                assert quotes == originals
        assert root / prefix / 'bon' / 'index.html' in pages
        for policy in ('privacy', 'accessibility', 'terms', 'cookies', 'cancellation'):
            assert root / prefix / policy / 'index.html' in pages

    for path, page in pages.items():
        parent = f'https://{host}/' + str(path.relative_to(root)).removesuffix('index.html')
        for ref in page.refs:
            link = urlparse(urljoin(parent, ref))
            if link.netloc != host:
                if link.netloc == 'wa.me':
                    assert link.path in ('', '/', '/972545222945'), (path, ref)
                continue
            dest = root / unquote(link.path).lstrip('/')
            if dest.is_dir():
                dest /= 'index.html'
            assert dest.is_file(), (path, ref)
            if link.fragment and dest in pages:
                target = pages[dest]
                assert link.fragment in target.ids | target.policies, (path, ref)
    print(f"Site OK: {len(files)} files, {len(pages)} pages")


if __name__ == '__main__':
    validate()
