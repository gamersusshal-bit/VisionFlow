# Video-ad outreach pipeline

**Goal:** a small brand that already runs Meta ads gets a free 10-second vertical AI ad of their own product in their inbox. It is watermarked and labelled as an AI spec sample.

**Cost:** about 77 Higgsfield credits per brand (board 3.5 + cleanup 3.5 + video ~70). One sample video ≈ ₹515 at ₹4,000 per 600 credits.

## 1. Find advertisers (Composio workbench)
Sweep the Meta Ad Library by **keyword**, not by brand. Checking brand by brand finds almost no advertisers.

```python
load('video-ads/find_advertisers.py')
adv = sweep(['handmade soap','cold brew coffee','hot sauce','ayurvedic hair oil', ...])  # country=IN
```
Keep brands with roughly 3–30 active ads. More than 50 usually means a big brand. Then get the product image and a contact email:
- **Shopify stores:** `/products.json` lists the products.
- **Email:** usually on the `/policies/*` pages or `/pages/contact`.

## 2. Storyboard board (Higgsfield MCP)
`generate_image` with model `gpt_image_2_6`, `aspect_ratio 21:9`, `resolution 2k`, `quality high`, and medias `[product image media id]`. Upload the product photo first with `media_import_url`.

Prompt template (fill in the `{...}` parts):
```
A single wide 21:9 storyboard board divided into 4 equal vertical 9:16 photo slots side by side, separated by thin white gutters, no text, no captions, no numbers. Every slot shows the EXACT {product} from the reference image: same shape, colors, artwork and real label, unchanged, readable, never redesigned. Setting for all slots: {setting, e.g. a bright, lived-in Indian home kitchen in the evening}.

Slot 1 (PRODUCT-INTRO): {product on a surface, label facing camera, props behind}.
Slot 2 (DEMO-A): {hands opening / using the product, label visible}.
Slot 3 (DEMO-B): {macro of the product in action}.
Slot 4 (RESULT): {end result next to the product, label facing camera, a hand reaching in}.

Rendering rules: identical setting, lighting and product across all four slots; product geometry and label preserved exactly from the reference; realistic scale. Shot on iPhone, casual phone framing, phone-sensor grain and realistic textures preserved, no retouch, no professional gloss. Authentic UGC creator phone photo of the product in real-life context — NOT editorial product photography, NOT studio shoot, NOT magazine commercial.
```

## 3. Cleanup pass
Import the raw board's URL with `media_import_url`. Then run `generate_image` with `seedream_5_5`, 21:9, 2k, medias `[board]`:
```
KEEP EXACTLY the framing, composition, slot layout, camera distances, poses, identity, body, product geometry and real label. Change only micro-realism: natural skin/material texture, gentle daylight and fine sensor noise, authentic phone photo, deep focus. Preserve face proportions exactly. Avoid waxy skin, beauty filters, oversaturation, HDR glow, oversharpening and cinematic bokeh. No added watermark or text.
```

## 4. Video
`generate_video`:
- `model seedance_2_5`, `mode omni_reference`, `generate_audio true`
- `aspect_ratio 9:16`, `duration 10`, `resolution 720p`
- `medias [cleaned board job id, product media id]`, both with role `image`

Prompt sections:
- **Style & Mood**
- **Narrative Summary**
- **Dynamic Description:** Cut 1–4 at 2.5s each, each matching a storyboard slot and ending with "Hard cut to."
- **Static Description:** no on-screen text, no faces, no before/after
- **Audio:** `Off-screen voiceover ... NOT on-camera dialogue, NO lip-sync, no on-camera mouth movement, iPhone microphone audio with natural room tone, Indian English accent: "<12–20 word script>"`
- **Quality:** stable label, no warping, no extra hands

The script may only make claims the brand itself makes, and **never health or skin results**. Rendering takes 5–20 minutes. Poll with `jobs_wait(timeout_seconds=15)`.

## 5. Watermark + email (Composio workbench)
```python
load('video-ads/watermark_and_send.py')
out = watermark(VIDEO_URL, 'Brand_Product_VisionFlow_sample.mp4')
send_video(out, to='hello@brand.in', brand='Brand', product='Hot Garlic Sauce', ads_hook='your sauces')
```
The overlay is `/mnt/files/jj/wm.png`. If it's missing, run `video-ads/make_watermark.py`.
The email template is `video_email_body()` in `watermark_and_send.py`. Put **no prices** in Indian emails.

## 6. Track
Add the brand to the owner's `visionflow-brand/leads/india-active-advertisers.csv` with: Status, Date contacted, Follow-up (+3 days), Gmail thread.
