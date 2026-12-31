"""FreeSic Desktop App — apre FreeSic come finestra nativa (non nel browser).

Avvia il backend FastAPI/Uvicorn su una porta locale libera in background
e mostra l'interfaccia in una finestra QtWebEngine dedicata.
"""
import os
import socket
import sys
import threading
import time
import urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
if BASE not in sys.path:
    sys.path.insert(0, BASE)


def _porta_libera() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _attendi_server(url: str, timeout: float = 15.0) -> bool:
    scadenza = time.monotonic() + timeout
    while time.monotonic() < scadenza:
        try:
            with urllib.request.urlopen(url + "api/health", timeout=1.0) as r:
                if r.status == 200:
                    return True
        except Exception:
            time.sleep(0.15)
    return False


def _avvia_backend(host: str, port: int):
    import uvicorn
    from server.main import app

    config = uvicorn.Config(app, host=host, port=port, log_level="warning")
    server = uvicorn.Server(config)
    t = threading.Thread(target=server.run, daemon=True)
    t.start()
    return server


def main() -> int:
    host = "127.0.0.1"
    port = _porta_libera()
    url = f"http://{host}:{port}/"

    server = _avvia_backend(host, port)
    _attendi_server(url)

    try:
        from PySide6.QtCore import QUrl
        from PySide6.QtGui import QColor, QIcon
        from PySide6.QtWebEngineCore import QWebEngineSettings
        from PySide6.QtWebEngineWidgets import QWebEngineView
        from PySide6.QtWidgets import QApplication
    except ImportError:
        import webbrowser
        webbrowser.open(url)
        try:
            while not server.should_exit:
                time.sleep(0.5)
        except KeyboardInterrupt:
            pass
        return 0

    app = QApplication(sys.argv)
    app.setApplicationName("FreeSic")

    icon_path = os.path.join(BASE, "freesic.svg")
    if os.path.exists(icon_path):
        app.setWindowIcon(QIcon(icon_path))

    win = QWebEngineView()
    win.setWindowTitle("FreeSic")
    win.resize(1280, 820)
    win.setMinimumSize(380, 560)
    win.page().setBackgroundColor(QColor("#000000"))

    settings = win.settings()
    settings.setAttribute(QWebEngineSettings.WebAttribute.LocalStorageEnabled, True)
    settings.setAttribute(QWebEngineSettings.WebAttribute.PlaybackRequiresUserGesture, False)
    settings.setAttribute(QWebEngineSettings.WebAttribute.JavascriptCanOpenWindows, True)

    win.load(QUrl(url))
    win.show()

    codice = app.exec()
    server.should_exit = True
    return codice


if __name__ == "__main__":
    raise SystemExit(main())
