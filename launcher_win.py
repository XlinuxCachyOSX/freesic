"""Entrypoint standalone per FreeSic.exe (Windows / PyInstaller)."""
import os
import sys
import threading
import time
import webbrowser

import uvicorn

# PyInstaller estrae le risorse in sys._MEIPASS
if getattr(sys, "frozen", False):
    BASE = sys._MEIPASS  # type: ignore[attr-defined]
    if BASE not in sys.path:
        sys.path.insert(0, BASE)
    os.chdir(os.path.dirname(sys.executable))

from server.main import app  # noqa: E402


def _apri_browser(url: str) -> None:
    time.sleep(1.2)
    try:
        webbrowser.open(url)
    except Exception:
        pass


def main() -> None:
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    url = f"http://{host}:{port}/"
    print(f"FreeSic avviato su {url} (chiudi questa finestra per uscire)")
    threading.Thread(target=_apri_browser, args=(url,), daemon=True).start()
    uvicorn.run(app, host=host, port=port, log_level="warning")


if __name__ == "__main__":
    main()
