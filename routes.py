"""Static language routes. Arabic is served directly at the shared URL."""
from pathlib import Path

HEBREW = '/he/'
ARABIC = '/'

def write_page(lang, section, html):
    # Existing /ar/ bookmarks must keep working, including fragments and query strings.
    roots = (ARABIC, '/ar/') if lang == 'ar' else (HEBREW,)
    for root in roots:
        folder = Path('dist', root.strip('/'), section)
        folder.mkdir(parents=True, exist_ok=True)
        (folder / 'index.html').write_text(html, encoding='utf8')
