# Daily sender + follow-ups for the website-preview pipeline (Composio workbench).
# State: /mnt/files/wp/state.json =
#   {"queue": [slug...], "sent": {slug: {thread, date, email, stage, status, reply}}, "optout": [slug...]}
#   stage: 0 = first email, 1 = day-4 follow-up sent, 2 = day-10 final sent
#   status: "sent" | "replied" | "bounced" | "optout"
import json, os, datetime
from concurrent.futures import ThreadPoolExecutor

WP = '/mnt/files/wp'
PORTFOLIO = 'https://vision-flow.me/'
PRICE = '₹8,000 to ₹13,000 one-time for the starter site, depending on what it needs (no GST, no monthly fee)'
SIGNATURE = """Thanks,
Susshal
Vision Flow (Bengaluru)
visionflow.in@gmail.com | +91 7383933606 | Instagram @visionflow.blr
Our work: """ + PORTFOLIO
OPT_OUT = 'If this isn\'t useful, just reply "no" and I won\'t email again.'
# Care plan (NEEDS.md): offered only when the needs brief sets `auto` from something seen on their profile
CARE_PRICE = '₹1,000 a month'
AUTOMATIONS = {
    'reviews': 'send your customers a review link after each visit or order and draft replies to new Google reviews',
    'wa_business': 'set up WhatsApp Business with your hours, quick replies for prices and location, and a catalogue',
    'enquiry_log': 'log every order or enquiry from the site in a Google Sheet and email you, so none get lost in DMs',
    'gbp': 'keep your Google listing current: hours, new photos and a weekly post',
}


def care_line(b):
    a = AUTOMATIONS.get(b.get('auto') or '')
    if not a:
        return ''
    return f"\nOptional: for {CARE_PRICE} I can also {a}. Setup is included and you can stop any time.\n"



def body_for(b):
    where = f"your Instagram (@{b['handle']})" if b.get('handle') else "your listing on Google Maps"
    # needs brief (pipelines/NEEDS.md): the problem we saw on their profile and what the site does about it
    if b.get('problem'):
        fix = (' ' + b['fix'].rstrip('.') + '.') if b.get('fix') else ''
        problem = f"\nI also noticed that {b['problem'][0].lower() + b['problem'][1:].rstrip('.')}. I built the preview around that:{fix}\n"
    else:
        problem = ("\nA site like this lets people find you on Google, see everything you make in one place, "
                   "and order on WhatsApp without the back-and-forth in DMs.\n")
    return f"""Hi {b['name']} team,

I came across {where} and noticed you don't have a website yet, so I mocked up what one could look like for you. The preview is attached.
{problem}
It's a concept: the photos are placeholders, and I'd swap in your own photos, menu and details.

The price is {PRICE}: half to start, and the other half once the site is live and you're happy with it.
{care_line(b)}
Reply YES and I'll start. It goes live in about 5 days.

{OPT_OUT}

{SIGNATURE}"""


def followup_body(b, stage):
    if stage == 0:  # day 4
        return f"""Hi {b['name']} team,

Just checking you saw the website preview I made for you. Happy to change the style, colours or sections.

It's {PRICE}: half to start, half once it's live and you're happy. Reply YES and I'll start.

{OPT_OUT}

{SIGNATURE}"""
    return f"""Hi {b['name']} team,

Last note from me, I don't want to clutter your inbox. If a website is ever useful, just reply to this email and I'll pick it up from here.

{SIGNATURE}"""


def send_one(b):
    up, ue = upload_local_file(f"{WP}/out/{b['slug']}.jpg")
    if ue:
        return b['slug'], None, ue
    r, err = run_composio_tool('GMAIL_SEND_EMAIL', {
        'recipient_email': b['email'], 'subject': f"A website idea for {b['name']}", 'body': body_for(b),
        'include_signature': False,
        'attachment': {'name': f"{b['slug']}_website_preview.jpg", 'mimetype': 'image/jpeg', 's3key': up['s3key']}})
    return b['slug'], (r or {}).get('data', {}).get('threadId'), err


def _load():
    return {b['slug']: b for b in json.load(open(f'{WP}/brands.json'))}, json.load(open(f'{WP}/state.json'))


def _save(st):
    json.dump(st, open(f'{WP}/state.json', 'w'))


def run_daily(date, n=10):
    """Send first emails to the next n queued leads."""
    brands, st = _load()
    skip = set(st['sent']) | set(st.get('optout', []))
    batch = [s for s in st['queue'] if s not in skip and os.path.exists(f'{WP}/out/{s}.jpg')][:n]
    with ThreadPoolExecutor(5) as ex:
        res = list(ex.map(lambda s: send_one(brands[s]), batch))
    for slug, tid, err in res:
        if tid and not err:
            b = brands[slug]
            st['sent'][slug] = {'thread': tid, 'date': date, 'email': b['email'], 'stage': 0, 'status': 'sent',
                                'style': b.get('style', 'v1'), 'cat': b.get('cat'), 'needs': [n[1] for n in b.get('needs') or []]}
    _save(st)
    remaining = len([s for s in st['queue'] if s not in st['sent'] and s not in st.get('optout', [])])
    return res, remaining


def _thread_messages(tid):
    r, e = run_composio_tool('GMAIL_FETCH_MESSAGE_BY_THREAD_ID', {'thread_id': tid})
    if e:
        return None
    d = r.get('data', {})
    return d.get('messages') or d.get('response_data', {}).get('messages') or []


def _sender(m):
    s = m.get('sender') or m.get('from') or ''
    if not s:
        for h in (m.get('payload') or {}).get('headers', []):
            if h.get('name', '').lower() == 'from':
                s = h.get('value', '')
    return s.lower()


def check_replies():
    """Mark replied / bounced / opted-out leads. Returns a list of (slug, status, snippet)."""
    _, st = _load()
    found = []
    for slug, s in st['sent'].items():
        if s.get('status', 'sent') != 'sent':
            continue
        msgs = _thread_messages(s['thread']) or []
        for m in msgs:
            who = _sender(m)
            if not who or 'visionflow.in@gmail.com' in who:
                continue
            text = (m.get('messageText') or m.get('snippet') or m.get('preview', {}).get('body', '') or '')[:300]
            if 'mailer-daemon' in who or 'postmaster' in who:
                s['status'] = 'bounced'
            elif text.strip().lower().startswith(('no', 'stop', 'unsubscribe', 'not interested')):
                s['status'] = 'optout'; st.setdefault('optout', []).append(slug)
            else:
                s['status'] = 'replied'
            s['reply'] = text
            found.append((slug, s['status'], text))
            break
    _save(st)
    return found


def run_followups(date):
    """Day-4 nudge and day-10 final note on threads with no reply. Run check_replies() first."""
    brands, st = _load()
    today = datetime.date.fromisoformat(date)
    out = []
    for slug, s in st['sent'].items():
        if s.get('status', 'sent') != 'sent':
            continue
        age = (today - datetime.date.fromisoformat(s['date'])).days
        stage = s.get('stage', 0)
        if (stage == 0 and age >= 4) or (stage == 1 and age >= 10):
            r, err = run_composio_tool('GMAIL_REPLY_TO_THREAD', {
                'thread_id': s['thread'], 'recipient_email': s['email'],
                'message_body': followup_body(brands[slug], stage), 'include_signature': False,
                'timezone': 'Asia/Kolkata'})
            if not err:
                s['stage'] = stage + 1
            out.append((slug, stage + 1, err))
    _save(st)
    return out


def opt_out(slug):
    _, st = _load()
    st.setdefault('optout', []).append(slug)
    if slug in st['sent']:
        st['sent'][slug]['status'] = 'optout'
    _save(st)


def metrics():
    _, st = _load()
    sent = st['sent'].values()
    count = lambda k: sum(1 for s in sent if s.get('status') == k)
    return {'queued': len(st['queue']) - len(st['sent']), 'sent': len(st['sent']), 'replied': count('replied'),
            'bounced': count('bounced'), 'optout': count('optout'),
            'followup1': sum(1 for s in sent if s.get('stage', 0) >= 1),
            'followup2': sum(1 for s in sent if s.get('stage', 0) >= 2)}


def _rates(key):
    _, st = _load()
    out = {}
    for s in st['sent'].values():
        k = s.get(key) or 'unknown'
        o = out.setdefault(k, {'sent': 0, 'replied': 0, 'optout': 0, 'bounced': 0})
        o['sent'] += 1
        if s.get('status') in o:
            o[s['status']] += 1
    for o in out.values():
        o['reply_rate'] = round(o['replied'] / o['sent'], 3)
    return dict(sorted(out.items(), key=lambda kv: -kv[1]['reply_rate']))


def metrics_by_style():
    """Reply rate per preview style: the learning loop in pipelines/NEEDS.md."""
    return _rates('style')


def metrics_by_cat():
    """Reply rate per niche."""
    return _rates('cat')
