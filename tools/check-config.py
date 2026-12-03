#!/usr/bin/env python3
"""Checks the website's JSON content before you publish.  Run from the repo root:

    python tools/check-config.py

It verifies: every config/*.json file is valid JSON, required fields exist, dates look like
YYYY-MM, URLs use https/http, and every image/file path mentioned actually exists.
This is a convenience for the site owner only; the website itself does not need Python.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG = os.path.join(ROOT, 'config')
errors, warnings = [], []

def exists(rel):
    """Case-SENSITIVE existence check (GitHub Pages runs on Linux, Windows/macOS do not care about case)."""
    cur = ROOT
    for part in rel.replace(chr(92), '/').split('/'):
        if part in ('', '.'):
            continue
        try:
            names = os.listdir(cur)
        except OSError:
            return False
        if part not in names:
            return False
        cur = os.path.join(cur, part)
    return True

DATE = re.compile(r'^\d{4}(-(0[1-9]|1[0-2]))?(-\d{2})?$')
IMAGE_KEYS = {'image', 'logo', 'src', 'icon', 'favicon', 'socialImage'}
DATE_KEYS = {'issued', 'expires', 'start', 'end', 'date', 'since', 'until'}
URL_KEYS = {'url', 'href'}
REQUIRED = {  # file -> (list key, required fields)
    'certifications': ('items', ['name', 'issuer', 'group']),
    'experience': ('items', ['company', 'role', 'start']),
    'projects': ('items', ['title', 'summary']),
    'publications': ('items', ['name', 'articles']),
    'speaking': ('items', ['title', 'venue', 'date']),
    'community': ('items', ['title', 'organization']),
    'blog': ('platforms', ['name', 'url']),
    'navigation': ('items', ['id', 'label', 'href']),
    'social-links': ('items', ['id', 'label', 'url']),
    'skills': ('groups', ['name', 'items']),
}

def walk(node, path, fname):
    if isinstance(node, dict):
        for k, v in node.items():
            p = f'{path}.{k}' if path else k
            if isinstance(v, str):
                if k in IMAGE_KEYS and not v.startswith('http'):
                    if not exists(v):
                        errors.append(f'{fname}: {p} -> file not found: {v}')
                elif k in DATE_KEYS and not DATE.match(v):
                    errors.append(f'{fname}: {p} -> bad date "{v}" (use YYYY-MM)')
                elif k in URL_KEYS and re.match(r'^[a-z]+:', v, re.I) and not re.match(r'^(https?|mailto|tel):', v, re.I):
                    errors.append(f'{fname}: {p} -> unsupported link type: {v}')
                elif k in URL_KEYS and v.startswith('http://'):
                    warnings.append(f'{fname}: {p} -> plain http link (prefer https): {v}')
                elif k in URL_KEYS and not re.match(r'^(https?:|mailto:|tel:|#)', v, re.I) and not exists(v.split('#')[0]):
                    errors.append(f'{fname}: {p} -> internal link target not found: {v}')
            else:
                walk(v, p, fname)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            walk(v, f'{path}[{i}]', fname)

for fn in sorted(os.listdir(CONFIG)):
    if not fn.endswith('.json'):
        continue
    name = fn[:-5]
    try:
        with open(os.path.join(CONFIG, fn), encoding='utf-8') as fh:
            data = json.load(fh)
    except Exception as e:
        errors.append(f'{fn}: INVALID JSON - {e}')
        continue
    if name in REQUIRED:
        key, fields = REQUIRED[name]
        items = data.get(key)
        if not isinstance(items, list):
            errors.append(f'{fn}: "{key}" must be a list')
            continue
        for i, it in enumerate(items, 1):
            for f in fields:
                if f not in it or it[f] in ('', None):
                    errors.append(f'{fn}: entry #{i} ({it.get("name") or it.get("title") or it.get("id") or "?"}) missing "{f}"')
    walk(data, '', fn)

print(f'Checked {len([f for f in os.listdir(CONFIG) if f.endswith(".json")])} config files.')
for w in warnings: print('  warning:', w)
for e in errors: print('  ERROR:', e)
if errors:
    print(f'\n{len(errors)} problem(s) found. Fix them before publishing.'); sys.exit(1)
print('All good.' if not warnings else f'OK with {len(warnings)} warning(s).')
