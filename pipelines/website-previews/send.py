# Daily sender for the website-preview pipeline (Composio workbench).
# State: /mnt/files/wp/state.json = {"queue": [slug...], "sent": {slug: {thread, date, email}}, "optout": [slug...]}
import json, os
from concurrent.futures import ThreadPoolExecutor

WP = '/mnt/files/wp'


def body_for(b):
    where = f"your Instagram (@{b['handle']})" if b.get('handle') else "your listing on Google Maps"
    return f"""Hi {b['name']} team,

I came across {where} and noticed you don't have a website yet, so I mocked up what a simple one could look like for you. The preview is attached.

It's just a concept: the photos are placeholders, and I'd swap in your own photos, menu and details. A site like this lets people find you on Google, see everything you make in one place, and order on WhatsApp without the back-and-forth in DMs.

If you'd like it built, I can make it for you. Happy to share pricing or jump on a quick call.

If this isn't useful, just reply "no" and I won't email again.

Thanks,
Susshal
Vision Flow (Bengaluru)
visionflow.in@gmail.com | +91 7383933606 | Instagram @visionflow.blr"""


def send_one(b):
    up, ue = upload_local_file(f"{WP}/out/{b['slug']}.jpg")
    if ue:
        return b['slug'], None, ue
    r, err = run_composio_tool('GMAIL_SEND_EMAIL', {
        'recipient_email': b['email'], 'subject': f"A website idea for {b['name']}", 'body': body_for(b),
        'include_signature': False,
        'attachment': {'name': f"{b['slug']}_website_preview.jpg", 'mimetype': 'image/jpeg', 's3key': up['s3key']}})
    return b['slug'], (r or {}).get('data', {}).get('threadId'), err


def run_daily(date, n=10):
    brands = {b['slug']: b for b in json.load(open(f'{WP}/brands.json'))}
    st = json.load(open(f'{WP}/state.json'))
    skip = set(st['sent']) | set(st.get('optout', []))
    batch = [s for s in st['queue'] if s not in skip and os.path.exists(f'{WP}/out/{s}.jpg')][:n]
    with ThreadPoolExecutor(5) as ex:
        res = list(ex.map(lambda s: send_one(brands[s]), batch))
    for slug, tid, err in res:
        if tid and not err:
            st['sent'][slug] = {'thread': tid, 'date': date, 'email': brands[slug]['email']}
    json.dump(st, open(f'{WP}/state.json', 'w'))
    remaining = len([s for s in st['queue'] if s not in st['sent'] and s not in st.get('optout', [])])
    return res, remaining


def opt_out(slug):
    st = json.load(open(f'{WP}/state.json'))
    st.setdefault('optout', []).append(slug)
    json.dump(st, open(f'{WP}/state.json', 'w'))
