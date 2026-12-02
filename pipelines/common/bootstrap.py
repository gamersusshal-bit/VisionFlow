# Composio workbench bootstrap. Usage inside the workbench:
#   exec(requests.get(BASE + 'common/bootstrap.py').text)
# Installs ffmpeg + playwright if missing and defines load(path) to pull other pipeline modules.
import os, subprocess, requests

BASE = globals().get('BASE', 'https://raw.githubusercontent.com/gamersusshal-bit/VisionFlow/pipelines/pipelines/')


def load(path):
    """exec a pipeline module from the repo into the workbench globals."""
    exec(requests.get(BASE + path, timeout=30).text, globals())


def ensure_ffmpeg():
    try:
        import imageio_ffmpeg
    except ImportError:
        subprocess.run(['pip', 'install', '-q', 'imageio-ffmpeg'], check=True)
        import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def ensure_playwright_background():
    """Playwright + Chromium take ~2-3 min to install; run in background, poll the log."""
    try:
        import playwright  # noqa: F401
        if os.path.exists('/root/.cache/ms-playwright'):
            return 'ready'
    except ImportError:
        pass
    subprocess.Popen('pip install -q playwright && python -m playwright install --with-deps chromium '
                     '> /mnt/files/pw_install.log 2>&1; echo DONE >> /mnt/files/pw_install.log', shell=True)
    return 'installing: poll /mnt/files/pw_install.log for DONE'


FF = ensure_ffmpeg()
