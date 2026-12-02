# Download a Higgsfield video, burn in the Vision Flow watermark, email it (Composio workbench).
import os, subprocess, requests

WM = '/mnt/files/jj/wm.png'
SIGNATURE = """Thanks,
Susshal
Vision Flow (Bengaluru)
visionflow.in@gmail.com | +91 7383933606 | Instagram @visionflow.blr"""


def watermark(video_url, out_name, workdir='/mnt/files/videos'):
    os.makedirs(workdir, exist_ok=True)
    raw = os.path.join(workdir, 'raw_' + out_name)
    out = os.path.join(workdir, out_name)
    open(raw, 'wb').write(requests.get(video_url, timeout=90).content)
    x = subprocess.run([FF, '-y', '-i', raw, '-i', WM, '-filter_complex',
                        '[0:v][1:v]scale2ref=iw:ih[v][w];[v][w]overlay=0:0',
                        '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
                        '-c:a', 'copy', '-movflags', '+faststart', out], capture_output=True, text=True)
    if x.returncode:
        raise RuntimeError(x.stderr[-500:])
    return out


PORTFOLIO = 'https://gamersusshal-bit.github.io/VisionFlow/'
PRICING_IN = 'A trial video is ₹2,999, and a monthly pack of 4 fresh videos is ₹14,999.'
OPT_OUT = 'If this isn\'t useful, just reply "no" and I won\'t email again.'


def still_email_body(brand, product, ads_hook, script):
    """Cheap first touch: one storyboard frame + the voiceover script. Full video only if they reply."""
    return f"""Hi {brand} team,

I saw your Meta ads for {ads_hook} and storyboarded a 10-second vertical video ad for {product}. A frame is attached, and this is the voiceover:

"{script}"

To be upfront: it's AI-generated from your product photo, as a spec sample. Reply YES and I'll make the full 10-second video for you free, so you can judge the real thing.

After that, {PRICING_IN[0].lower() + PRICING_IN[1:]}

{OPT_OUT}

{SIGNATURE}
Our work: {PORTFOLIO}"""


def video_email_body(brand, product, ads_hook):
    return f"""Hi {brand} team,

I saw your Meta ads for {ads_hook} and made a short sample video ad for {product}, to show what I could add to your ad rotation. It's attached (10 seconds, vertical, ready for Reels/Stories).

To be upfront: it's AI-generated from your product photo, made as a spec sample. It's watermarked and I haven't posted it anywhere.

{PRICING_IN} Unwatermarked versions, new hooks, and Hindi or English voiceovers are included. Reply YES and I'll start with a trial.

{OPT_OUT}

{SIGNATURE}
Our work: {PORTFOLIO}"""


def send_still(image_url, to, brand, product, ads_hook, script, workdir='/mnt/files/stills'):
    """image_url: a URL or local path, e.g. a slot made with crop_slot() from the cleaned storyboard."""
    os.makedirs(workdir, exist_ok=True)
    if image_url.startswith('http'):
        path = os.path.join(workdir, f"{brand.replace(' ', '')}_{product.replace(' ', '')}_frame.jpg")
        open(path, 'wb').write(requests.get(image_url, timeout=60).content)
    else:
        path = image_url
    up, ue = upload_local_file(path)
    if ue:
        raise RuntimeError(ue)
    r, err = run_composio_tool('GMAIL_SEND_EMAIL', {
        'recipient_email': to, 'subject': f'A video ad idea for {product}',
        'body': still_email_body(brand, product, ads_hook, script), 'include_signature': False,
        'attachment': {'name': os.path.basename(path), 'mimetype': 'image/jpeg', 's3key': up['s3key']}})
    if err:
        raise RuntimeError(err)
    return r.get('data', {}).get('threadId')


def crop_slot(board_path, slot, out_path):
    """Crop slot 1-4 (9:16) out of a 21:9 four-slot storyboard image."""
    from PIL import Image
    im = Image.open(board_path).convert('RGB')
    w, h = im.size
    sw = w // 4
    im.crop(((slot - 1) * sw, 0, slot * sw, h)).save(out_path, quality=90)
    return out_path


def send_video(path, to, brand, product, ads_hook, subject=None):
    up, ue = upload_local_file(path)
    if ue:
        raise RuntimeError(ue)
    r, err = run_composio_tool('GMAIL_SEND_EMAIL', {
        'recipient_email': to,
        'subject': subject or f'Made a free 10-sec {product} video ad for you',
        'body': video_email_body(brand, product, ads_hook),
        'include_signature': False,
        'attachment': {'name': os.path.basename(path), 'mimetype': 'video/mp4', 's3key': up['s3key']}})
    if err:
        raise RuntimeError(err)
    return r.get('data', {}).get('threadId')
