# Outreach pipelines

**Before building anything for a lead, write its needs brief: see [NEEDS.md](NEEDS.md).** We build what fixes their problem, not a generic template.

Two pipelines, both run from a Claude Code session with the Higgsfield and Composio connectors.

| Pipeline | What it does | Cost per lead | Runbook |
|---|---|---|---|
| **Video ads** | Find small Indian brands running Meta ads → email one storyboard frame + script → full 10-sec AI video only for brands that reply YES → trial ₹2,999 | ~7 credits per pitch (≈ ₹47); ~70 more per YES | [video-ads/RUNBOOK.md](video-ads/RUNBOOK.md) |
| **Website previews** | Find cafes and Instagram-only D2C brands with no website → render a homepage mockup → email it, 10 a day, with follow-ups on day 4 and day 10 → ₹8k–13k starter / ₹15k–30k business (vision-flow.me prices) | ~$0.05 of Composio search; images are shared across brands | [website-previews/RUNBOOK.md](website-previews/RUNBOOK.md) |

## Where things run

- **Composio workbench** (session id `test`): use it for downloads from Higgsfield's cloudfront, ffmpeg, Playwright rendering, Gmail sends and Composio web tools. The local container can't download from cloudfront or the Composio S3 host. Files in `/mnt/files/` persist across sandbox restarts.
- **Loading the code in the workbench:** the repo is public, so pull a script straight in:
  ```python
  import requests
  BASE = 'https://raw.githubusercontent.com/gamersusshal-bit/VisionFlow/pipelines/pipelines/'
  exec(requests.get(BASE + 'common/bootstrap.py').text)   # installs ffmpeg + playwright, defines load()
  load('website-previews/send.py')                         # or any other module
  ```
  After the branch is merged, change `/pipelines/pipelines/` to `/main/pipelines/`.
- **Higgsfield** calls go through the MCP tools (`generate_image_batch`, `generate_video`, `jobs_wait`) and can't be called from the workbench. There is a limit of **4 concurrent jobs**, so submit in waves of 4.

## State, kept out of git (private data)

| What | Where |
|---|---|
| Website lead queue + sent log | workbench `/mnt/files/wp/state.json`, `/mnt/files/wp/brands.json` |
| Rendered previews | workbench `/mnt/files/wp/out/*.jpg` |
| Category photos | workbench `/mnt/files/wp/img/<cat>.jpg` (job ids in `website-previews/category_images.md`) |
| Video watermark overlay | workbench `/mnt/files/jj/wm.png` (rebuild with `video-ads/make_watermark.py`) |
| Lead trackers (CSV) | owner's `visionflow-brand/leads/*.csv` |

## Known gotchas
- The Composio instant tools (Google Maps, Firecrawl) bill a prepaid wallet. When it runs out they return `402 Metering_WalletBalanceExhausted`; tell the owner to top up. Gmail uses the owner's own connection and keeps working.
- A workbench call times out client-side after about 60s but keeps running. Put long jobs in `subprocess.Popen` and poll. Don't stack checks behind a busy kernel.
- `COMPOSIO_REMOTE_BASH_TOOL` runs as a different user and can't see the workbench's Playwright browser. Render from the workbench.
- Cafes without websites almost never publish an email (3 out of 167 in Bengaluru). For cafes, use WhatsApp or Instagram DMs instead. Instagram bios are the best source of emails for D2C brands.
