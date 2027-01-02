"""Static watch pages and video sitemap entries for The Feed."""

from datetime import datetime
from html import escape, unescape
import json
import re
from urllib.parse import urljoin
from xml.etree import ElementTree as ET

SITE = 'https://martynazwoinska.github.io/'
LANGUAGES = {'en': '', 'sv': 'sv/', 'pl': 'pl/'}
# The post body, title, first publication date, poster and tracks live in
# feed/index.html. Durations are in seconds, rounded to the nearest second.
FILMS = {
    'a-vibe-coded-website': {
        'duration': 175,
        'use_feed_preview': True,
        'en': 'AI agents wrote every line of code on my website. Here’s how I got the worms to wriggle and what chocolate has to do with it.',
        'pl': 'Cały kod mojej strony napisali agenci AI. Pokazuję, jak wprawiłam w ruch nicienie i co ma z tym wspólnego czekolada.',
        'sv': 'AI-agenter skrev all kod till min webbplats. Här visar jag hur jag fick maskarna att slingra sig och vad choklad har med saken att göra.',
    },
    'the-brightest-crayon': {
        'duration': 99,
        'en': 'What happens when you insult a language model? I tried the same three prompts on Prelude 9B before and after post-training.',
        'pl': 'Co się stanie, kiedy obrazisz model językowy? Sprawdziłam te same trzy prompty na modelu Prelude 9B przed dodatkowym treningiem i po nim.',
        'sv': 'Vad händer om man förolämpar en språkmodell? Jag testade samma tre promptar på Prelude 9B före och efter efterträningen.',
    },
}


def extract(source, pattern):
    match = re.search(pattern, source, re.S)
    if not match:
        raise ValueError(f'Cannot extract {pattern} from The Feed')
    return match[1]


def deeper(source):
    """The watch page is one directory below its local Feed index."""
    return re.sub(r'(\s(?:href|src)=")\.\./', r'\1../../', source)


def local_span(text, lang, active):
    span = f'<span class="local" lang="{lang}">{escape(text)}</span>'
    if lang == active:
        return span
    return f'<template data-feed-copy="{lang}">{span}</template>'


def film_page(feed, slug, lang):
    """Reuse the localised navigation, original text and one unmodified player."""
    film = FILMS[slug]
    path = f'feed/{slug}/'
    url = SITE + LANGUAGES[lang] + path
    article = extract(feed, rf'(<article [^>]*id="{slug}".*?</article>)')
    if f'href="./{slug}/"' not in article:
        raise ValueError(f'Missing direct link to {slug} in The Feed')
    heading = extract(article, r'<h2 [^>]*>\s*<a [^>]*>(.*?)</a>').strip()
    title = unescape(extract(heading, rf'<span class="local" lang="{lang}">(.*?)</span>'))
    title_id = extract(article, r'<h2 id="([^"]+)"')
    dated = extract(article, r'(<time .*?</time>)')
    date = extract(dated, r'datetime="([^"]+)"')
    if datetime.fromisoformat(date.replace('Z', '+00:00')).tzinfo is None:
        raise ValueError(f'Provide a first publication time and time zone for {slug}')
    video = extract(article, r'(<video .*?</video>)')
    width = extract(video, r'width="([0-9]+)"')
    height = extract(video, r'height="([0-9]+)"')
    poster = urljoin(SITE, extract(video, r'poster="([^"]+)"'))
    content = urljoin(SITE, unescape(extract(video, r' src="([^"]+)"')))
    body = extract(article, r'</header>\s*(.*?)\s*<video ')
    # The invitation to watch "below" only applies on the listing.
    body = re.sub(r'<span data-feed-only>.*?</span>', '', body)
    data = {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        'url': url, 'name': title, 'description': film[lang],
        'thumbnailUrl': poster, 'uploadDate': date,
        'duration': f'PT{film["duration"]}S', 'contentUrl': content,
        'inLanguage': 'en',
        'caption': [
            {'@type': 'MediaObject', 'encodingFormat': 'text/vtt',
             'inLanguage': code, 'contentUrl': urljoin(SITE, unescape(track))}
            for code, track in re.findall(r'<track [^>]*srclang="(\w+)"[^>]*src="([^"]+)"', video)
        ],
        'creator': {'@type': 'Person', '@id': SITE + '#person', 'name': 'Martyna Zwoińska', 'url': SITE},
    }
    structured = json.dumps(data, ensure_ascii=False, indent=2).replace('<', r'\u003c')
    alternates = '\n  '.join(
        f'<link rel="alternate" hreflang="{code}" title="{escape(film[code])}" href="{SITE}{prefix}{path}" />'
        for code, prefix in LANGUAGES.items()
    )
    summary = ''.join(local_span(film[code], code, lang) for code in LANGUAGES)
    opening = feed.split('  <title>', 1)[0]
    locale = extract(feed, r'(<meta property="og:locale"[^>]+>)')
    common = deeper(extract(feed, r'(<link rel="icon".*?)\s*<style>'))
    nav = deeper(extract(feed, r'(<body id="top">.*?</header>)'))
    nav = nav.replace('href="#top" aria-current="page"', 'href="../"')
    nav = nav.replace('/feed/" hreflang=', f'/{path}" hreflang=')
    footer = deeper(feed[feed.index('  <footer>'):])
    assets = '../' if lang == 'en' else '../../../feed/'
    footer = footer.replace('src="subtitles.js?', 'src="../subtitles.js?')

    # The tour poster shows a portrait. Share the Feed monogram while keeping
    # the original poster for the player, VideoObject and video sitemap.
    if film.get('use_feed_preview'):
        share_tags = extract(feed, r'(<meta property="og:image" [^>]+>.*?<meta name="twitter:image" [^>]+>)')
    else:
        share_tags = f'''<meta property="og:image" content="{poster}" />
  <meta property="og:image:type" content="image/webp" />
  <meta property="og:image:width" content="{width}" />
  <meta property="og:image:height" content="{height}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="{poster}" />'''

    html = f'''{opening}  <title>{escape(title)} – Martyna Zwoińska</title>
  <meta name="description" content="{escape(film[lang])}" />
  <link rel="canonical" href="{url}" />
  {alternates}
  <link rel="alternate" hreflang="x-default" href="{SITE}{path}" />
  {locale}
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Martyna Zwoińska" />
  <meta property="og:url" content="{url}" />
  <meta property="og:title" content="{escape(title)}" />
  <meta property="og:description" content="{escape(film[lang])}" />
  {share_tags}
  <script type="application/ld+json" id="film-data">
{structured}
  </script>
  {common}
  <link rel="stylesheet" href="{assets}post.css?v=20270101-1" />
</head>
{nav}

  <main id="main">
    <article class="wrap" id="{slug}" aria-labelledby="{title_id}">
      <header class="post-heading">
        <div class="post-meta">
          <a href="../#{slug}" lang="en">← The Feed</a>
          {dated}
        </div>
        <h1 id="{title_id}">{heading}</h1>
        <p class="summary">{summary}</p>
      </header>
      {video}
      <div class="post-body">
        <a class="byline" href="../../" rel="author">Martyna Katarzyna Zwoińska</a>
        {body}
      </div>
    </article>
  </main>

{footer}'''
    return html, data


def video_sitemap(source, videos):
    """Keep the other pages and their hand-maintained dates intact."""
    namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9'
    vns = 'http://www.google.com/schemas/sitemap-video/1.1'
    ET.register_namespace('', namespace)
    ET.register_namespace('video', vns)
    root = ET.fromstring(source)
    dates = {}
    generated = {data['url'] for data in videos}
    for entry in list(root):
        location = entry.findtext(f'{{{namespace}}}loc')
        if location in generated:
            dates[location] = entry.findtext(f'{{{namespace}}}lastmod')
            root.remove(entry)
    for data in videos:
        entry = ET.SubElement(root, f'{{{namespace}}}url')
        ET.SubElement(entry, f'{{{namespace}}}loc').text = data['url']
        changed = dates.get(data['url']) or data['uploadDate']
        ET.SubElement(entry, f'{{{namespace}}}lastmod').text = changed
        video = ET.SubElement(entry, f'{{{vns}}}video')
        for tag, key in [('thumbnail_loc', 'thumbnailUrl'), ('title', 'name'),
                         ('description', 'description'), ('content_loc', 'contentUrl')]:
            ET.SubElement(video, f'{{{vns}}}{tag}').text = data[key]
        # Google's video sitemap schema places duration before publication_date.
        ET.SubElement(video, f'{{{vns}}}duration').text = data['duration'][2:-1]
        ET.SubElement(video, f'{{{vns}}}publication_date').text = data['uploadDate']
    ET.indent(root)
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(root, encoding='unicode') + '\n'
