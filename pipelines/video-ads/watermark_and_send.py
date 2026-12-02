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


def video_email_body(brand, product, ads_hook):
    return f"""Hi {brand} team,

I saw your Meta ads for {ads_hook} and made a short sample video ad for {product}, to show what I could add to your ad rotation. It's attached (10 seconds, vertical, ready for Reels/Stories).

To be upfront: it's AI-generated from your product photo, made as a spec sample. It's watermarked and I haven't posted it anywhere.

If you like the style, I can make unwatermarked versions plus fresh variations (other products, new hooks, Hindi or English voiceovers) so your ads don't go stale. Happy to tweak this one for free if you'd like to test it first, or jump on a quick call.

If this isn't useful, just reply "no" and I won't email again.

{SIGNATURE}"""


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
