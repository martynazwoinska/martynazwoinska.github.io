"""Sync the static language pages, film pages and sitemap without dependencies."""
from argparse import ArgumentParser
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re

from feed_pages import FILMS, LANGUAGES, SITE, film_page, video_sitemap

ROOT = Path(__file__).resolve().parents[1]
LOCALES = {'sv': 'sv_SE', 'pl': 'pl_PL'}


def dictionary(file, name):
    source = (ROOT / file).read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(source.split('var ' + name + ' = ', 1)[1])[0]


class Localize(HTMLParser):
    """Replace marked text and attributes without reserializing SVG, JS or CSS."""

    def __init__(self, source, copy):
        super().__init__(convert_charrefs=False)
        self.copy = copy
        self.edits = []
        self.pending = None
        self.lines = [0] + [m.end() for m in re.finditer('\n', source)]
        self.feed(source)
        self.close()
        if self.pending:
            raise ValueError(f'Unclosed element for {self.pending[1]}')
        for start, end, value in sorted(self.edits, reverse=True):
            source = source[:start] + value + source[end:]
        self.result = source

    def position(self):
        line, column = self.getpos()
        return self.lines[line - 1] + column

    def handle_starttag(self, tag, attrs):
        raw = self.get_starttag_text()
        start = self.position()
        if self.pending and tag == self.pending[0]:
            self.depth += 1
        for key, name in attrs:
            if key == 'data-copy':
                if self.pending:
                    raise ValueError(f'Nested translations at {name}')
                self.pending = tag, name, start + len(raw)
                self.depth = 1
            elif key in ('data-copy-aria-label', 'data-copy-href', 'data-copy-alt', 'data-copy-title'):
                attr = key[len('data-copy-'):]
                match = re.search(r'\s' + attr + r'="([^"]*)"', raw)
                if not match:
                    raise ValueError(f'Missing {attr} on {name}')
                self.edits.append((start + match.start(1), start + match.end(1), escape(self.copy[name])))

    def handle_endtag(self, tag):
        if self.pending and tag == self.pending[0]:
            self.depth -= 1
            if not self.depth:
                _, name, start = self.pending
                self.edits.append((start, self.position(), self.copy[name]))
                self.pending = None


def pin_first(source):
    """Move the pinned post ahead of new posts in the static reading order."""
    pattern = re.compile(r'<article\b[^>]*>.*?</article>', re.S)
    articles = list(pattern.finditer(source))
    pinned = [m for m in articles if ' data-pinned' in m[0].split('>', 1)[0]]
    if len(pinned) != 1 or 'id="a-vibe-coded-website"' not in pinned[0][0].split('>', 1)[0]:
        raise ValueError('Keep the website walkthrough pinned in The Feed.')
    if pinned[0] == articles[0]:
        return source
    ordered = iter([pinned[0]] + [m for m in articles if m != pinned[0]])
    return pattern.sub(lambda _: next(ordered)[0], source)


def render(source, page, lang, copy):
    html = Localize(source, copy).result.replace('<html lang="en"', f'<html lang="{lang}"', 1)
    html = html.replace('content="en_GB"', f'content="{LOCALES[lang]}"')
    html = html.replace(' aria-current="true" title="English"', ' title="English"')
    html = html.replace(f'lang="{lang}" aria-label=', f'lang="{lang}" aria-current="true" aria-label=')
    for field in ('rel="canonical" href', 'property="og:url" content'):
        html = html.replace(f'{field}="{SITE}{page}"', f'{field}="{SITE}{lang}/{page}"')

    # Home <-> Feed links stay in the selected language. Assets and the
    # English-only Game and Cabinet live at their original locations.
    def local_path(match):
        attr, path = match.groups()
        if page:
            if path == '../' or path.startswith(('../#', './')):
                return match.group()
            return attr + ('../' if path.startswith('../') else '../../feed/') + path
        return attr + ('' if path == 'feed/' else '../') + path

    html = re.sub(r'(\s(?:href|src|poster)=")(?![a-zA-Z]+:|[/#])([^"]+)', local_path, html)
    if page:
        # Keep inactive translations inert until a visitor changes language.
        for field in ('name="description"', 'property="og:description"'):
            html = re.sub('(' + field + r' content=")[^"]*', lambda m: m[1] + escape(copy['feed_description']), html)
        html = re.sub(r'<template data-feed-copy="[a-z]+">(.*?)</template>', r'\1', html, flags=re.S)
        html = re.sub(
            r'<(span|div) class="local" lang="([a-z]+)">.*?</\1>',
            lambda m: m[0] if m[2] == lang else f'<template data-feed-copy="{m[2]}">{m[0]}</template>',
            html, flags=re.S)
    else:
        html = html.replace('url("assets/', 'url("../assets/').replace('href=".././', 'href="../')
        english = dictionary('home-i18n.js', 'englishInterfaceCopy')
        for key in ('page_title', 'meta_description'):
            html = html.replace(english[key], escape(copy[key]))
        html = html.replace('content="Martyna Zwoińska, Data Steward"', 'content="Martyna Zwoińska, ' + escape(copy['hero_role_title']) + '"')
        html = html.replace('"inLanguage": "en"', f'"inLanguage": "{lang}"')
        html = html.replace(SITE + '#profile', SITE + lang + '/#profile')
        html = html.replace('"url": "' + SITE + '"', '"url": "' + SITE + lang + '/"')
        html = html.replace('"jobTitle": "Data Steward"', '"jobTitle": ' + json.dumps(copy['hero_role_title'], ensure_ascii=False))
    return html


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='fail if any published copy differs')
    args = parser.parse_args()
    pages = dictionary('home-i18n.js', 'translatedCopy')
    labels = dictionary('shared/profile.js', 'labels')
    stale = []
    feed = ROOT / 'feed/index.html'
    ordered = pin_first(feed.read_text(encoding='utf-8'))
    outputs = {feed: ordered}
    home = (ROOT / 'index.html').read_text(encoding='utf-8')
    for lang in LOCALES:
        copy = dict(pages[lang], **{'nav_' + k: v for k, v in labels[lang].items()})
        for page in ('', 'feed/'):
            dest = ROOT / lang / page / 'index.html'
            outputs[dest] = render(ordered if page else home, page, lang, copy)
    videos = []
    for lang, prefix in LANGUAGES.items():
        folder = ROOT / prefix / 'feed'
        for slug in FILMS:
            page, data = film_page(outputs[folder / 'index.html'], slug, lang)
            outputs[folder / slug / 'index.html'] = page
            videos.append(data)
    sitemap = ROOT / 'sitemap.xml'
    outputs[sitemap] = video_sitemap(sitemap.read_text(encoding='utf-8'), videos)
    for dest, text in outputs.items():
        if dest.exists() and dest.read_text(encoding='utf-8') == text:
            continue
        if args.check:
            stale.append(str(dest.relative_to(ROOT)))
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(text.encode('utf-8'))
            print('Updated', dest.relative_to(ROOT))
    if stale:
        raise SystemExit('Out of date: ' + ', '.join(stale))


if __name__ == '__main__':
    main()
