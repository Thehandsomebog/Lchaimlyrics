#!/usr/bin/env python3
"""Read-only release checks for the generated static site."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse, unquote
from urllib.robotparser import RobotFileParser
from collections import Counter
import json
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = Path(sys.argv[1] if len(sys.argv) > 1 else '_site').resolve()
ORIGIN = 'https://lchaimlyrics.com/'


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.ids, self.links, self.jsons = [], [], [], []
        self.title, self.json_text = '', ''
        self.in_title = self.in_json = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if a.get('id'):
            self.ids.append(a['id'])
        for key in ('href', 'src', 'data-audio', 'data-cover'):
            if a.get(key):
                self.links.append((key, a[key]))
        if tag == 'title':
            self.in_title = True
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_json, self.json_text = True, ''

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_json:
            self.json_text += data

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'script' and self.in_json:
            self.jsons.append(self.json_text)
            self.in_json = False


errors = []
def require(condition, message):
    if not condition:
        errors.append(message)


paths = json.loads((ROOT / 'config/public-pages.json').read_text())
pricing = json.loads((ROOT / 'config/packages.json').read_text())
pages, titles, descriptions, indexable = {}, [], [], set()
for path in paths:
    file = SITE / path
    require(file.is_file(), f'Missing public page: {path}')
    if not file.is_file():
        continue
    html = file.read_text()
    p = Page()
    p.feed(html)
    pages[path] = p
    meta = {a.get('name'): a.get('content', '') for t, a in p.tags if t == 'meta'}
    require(10 <= len(p.title.strip()) <= 60, f'{path}: title length {len(p.title)}')
    require(70 <= len(meta.get('description', '')) <= 160, f'{path}: description length {len(meta.get("description", ""))}')
    require(sum(t == 'h1' for t, a in p.tags) == 1, f'{path}: requires exactly one h1')
    require(sum(t == 'main' for t, a in p.tags) == 1, f'{path}: requires exactly one main')
    require('main-content' in p.ids and 'class="skip-link"' in html, f'{path}: missing skip navigation')
    require(len(p.ids) == len(set(p.ids)), f'{path}: duplicate IDs')
    canonical = [a.get('href') for t, a in p.tags if t == 'link' and a.get('rel') == 'canonical']
    expected_url = ORIGIN + path.removesuffix('index.html')
    require(canonical == [expected_url], f'{path}: canonical {canonical} != {expected_url}')
    for t, a in p.tags:
        if t == 'img':
            require('alt' in a, f'{path}: image missing alt')
        if t == 'html':
            require(a.get('lang') == 'en', f'{path}: source language must match English copy')
    for data in p.jsons:
        try:
            json.loads(data)
        except json.JSONDecodeError as error:
            errors.append(f'{path}: invalid JSON-LD: {error}')
    if 'noindex' not in meta.get('robots', ''):
        social = {a.get('property', a.get('name')): a.get('content', '')
                  for t, a in p.tags if t == 'meta'}
        for key in ('og:url', 'twitter:url'):
            require(social.get(key) == expected_url, f'{path}: {key} must match canonical')
        for key in ('og:title', 'og:description', 'og:image', 'twitter:card',
                    'twitter:title', 'twitter:description', 'twitter:image'):
            require(bool(social.get(key, '').strip()), f'{path}: missing {key}')
        for img_key in ('og:image', 'twitter:image'):
            img_url = urlparse(social.get(img_key, ''))
            if img_url.netloc == 'lchaimlyrics.com':
                rel_img = unquote(img_url.path).lstrip('/')
                require((SITE / rel_img).is_file(), f'{path}: missing {img_key} file {rel_img}')
        require(bool(p.jsons), f'{path}: missing JSON-LD')
        titles.append(p.title)
        descriptions.append(meta.get('description'))
        indexable.add(expected_url)
    # Compare both visible price labels and search metadata with the checkout catalog.
    for key, amount in re.findall(r'data-cost="([^"]+)">([^<]*)<', html):
        plan = pricing['packages'].get(key)
        require(plan and amount == f"${plan['price']}", f'{path}: wrong displayed price for {key}')
    if 'class="offers"' in html:
        for key, plan in pricing['packages'].items():
            require(f'data-cost="{key}"' in html, f'{path}: missing package price for {key}')
        expected = [(plan['name'] + ' Package', str(plan['price']), pricing['currency'])
                    for plan in pricing['packages'].values()]
        actual = []
        for block in p.jsons:
            try:
                entries = json.loads(block)
            except json.JSONDecodeError:
                continue
            for item in entries if isinstance(entries, list) else entries.get('@graph', [entries]):
                for offer in item.get('hasOfferCatalog', {}).get('itemListElement', []):
                    actual.append((offer.get('itemOffered', {}).get('name'), str(offer.get('price')), offer.get('priceCurrency')))
        require(Counter(actual) == Counter(expected), f'{path}: incorrect structured offer prices')
    for key, body in re.findall(r'<!-- package-price:([a-z-]+) -->(.*?)<!-- /package-price -->', html, re.S):
        price = pricing['packages'][key]['price']
        require(f'${price}' in body and pricing['currency'] in body, f'{path}: wrong price for {key}')
    if path != 'index.html':
        require('js/languages.js' not in html, f'{path}: homepage-only translations loaded')
    if path == 'thank-you.html':
        require('googletagmanager' not in html and 'gtag(' not in html, 'Unverified return page must not trigger page-load conversions')
        require('Your order is confirmed' not in html, 'Unverified payment confirmation copy')

for path, p in pages.items():
    for kind, url in p.links:
        u = urlparse(urljoin(ORIGIN + path, url))
        if u.scheme not in ('http', 'https') or u.netloc != 'lchaimlyrics.com':
            continue
        target = unquote(u.path).lstrip('/')
        if not target or target.endswith('/'):
            target += 'index.html'
        require((SITE / target).is_file(), f'{path}: missing {url}')
        if kind == 'href' and u.fragment and target in pages:
            require(unquote(u.fragment) in pages[target].ids, f'{path}: broken fragment {url}')
for label, values in [('title', titles), ('description', descriptions)]:
    require(len(values) == len(set(values)), f'Duplicate indexable {label}')
sitemap = [node.text for node in ET.parse(SITE / 'sitemap.xml').findall('.//{*}loc')]
require(len(sitemap) == len(set(sitemap)), 'Duplicate sitemap URLs')
require(set(sitemap) == indexable, f'Sitemap mismatch: {set(sitemap) ^ indexable}')
robots_text = (SITE / 'robots.txt').read_text()
for line in robots_text.splitlines():
    directive, separator, value = line.split('#', 1)[0].partition(':')
    if separator and directive.strip().lower() in ('allow', 'disallow'):
        require(not any(char in value for char in '*$'),
                'robots.txt: wildcard rules require crawler-aware review; release checker cannot validate them')
require(any(line.strip().lower() == f'sitemap: {ORIGIN}sitemap.xml'.lower()
            for line in robots_text.splitlines()), 'robots.txt: missing canonical sitemap declaration')
robots = RobotFileParser()
robots.parse(robots_text.splitlines())
for url in sorted(indexable):
    for agent in ('Googlebot', 'Bingbot', '*'):
        require(robots.can_fetch(agent, url), f'robots.txt: {agent} blocked indexable URL {url}')
for file in SITE.rglob('*'):
    if file.is_file():
        rel = file.relative_to(SITE).as_posix()
        require(not rel.endswith(('.md', '.py', '.json', '.yml', '.cjs')), f'Non-public file in artifact: {rel}')

if errors:
    print('\n'.join(errors))
    sys.exit(1)
print(f'PASS: {len(pages)} pages; {len(indexable)} indexable URLs; metadata, social URLs, robots, landmarks, links, assets, JSON-LD, prices and public-only artifact.')
