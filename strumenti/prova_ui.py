"""Verifica veloce del frontend: errori di console, screenshot, controlli base."""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8295"
SCHEMA = sys.argv[2] if len(sys.argv) > 2 else "scuro"

errori = []

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 1440, "height": 900},
                        device_scale_factor=1,
                        color_scheme="dark" if SCHEMA == "scuro" else "light")
    pg = ctx.new_page()
    pg.on("console", lambda m: errori.append(f"[console.{m.type}] {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errori.append(f"[pageerror] {e}"))

    pg.goto(URL, wait_until="domcontentloaded", timeout=60000)
    pg.wait_for_timeout(5000)

    pg.evaluate(f"applicaTema('{SCHEMA}')")
    pg.wait_for_timeout(400)

    print("tema:", pg.evaluate("document.documentElement.dataset.tema"))
    print("in riproduzione:", pg.evaluate("document.getElementById('audio').paused === false"))
    print("brani in home:", pg.evaluate("document.querySelectorAll('#vista .card').length"))
    print("righe tracce:", pg.evaluate("document.querySelectorAll('#vista tr[data-video]').length"))
    print("cuori:", pg.evaluate("document.querySelectorAll('[data-piace]').length"))
    pg.screenshot(path=f"/tmp/opencode/shot-{SCHEMA}-home.png")

    # ricerca
    pg.fill("#q", "ludovico einaudi")
    pg.press("#q", "Enter")
    pg.wait_for_timeout(3500)
    print("risultati ricerca:", pg.evaluate("document.querySelectorAll('#vista .card, #vista tr[data-video]').length"))
    pg.screenshot(path=f"/tmp/opencode/shot-{SCHEMA}-ricerca.png")

    # coda
    pg.click("#btn-coda")
    pg.wait_for_timeout(700)
    print("coda aperta:", pg.evaluate("document.getElementById('coda').classList.contains('aperta')"))
    pg.screenshot(path=f"/tmp/opencode/shot-{SCHEMA}-coda.png")
    pg.click("#chiudi-coda")
    pg.wait_for_timeout(400)

    # modale account
    pg.click("#btn-account")
    pg.wait_for_timeout(700)
    pg.screenshot(path=f"/tmp/opencode/shot-{SCHEMA}-account.png")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(500)

    # telefono
    pg2 = ctx.new_page()
    pg2.set_viewport_size({"width": 390, "height": 844})
    pg2.goto(URL, wait_until="domcontentloaded", timeout=60000)
    pg2.wait_for_timeout(5000)
    pg2.evaluate(f"applicaTema('{SCHEMA}')")
    pg2.wait_for_timeout(400)
    pg2.screenshot(path=f"/tmp/opencode/shot-{SCHEMA}-telefono.png")
    pg2.click("#burger")
    pg2.wait_for_timeout(700)
    pg2.screenshot(path=f"/tmp/opencode/shot-{SCHEMA}-telefono-menu.png")

    b.close()

if errori:
    print("\n--- SEGNALI ---")
    for e in dict.fromkeys(errori):
        print(" ", e)
else:
    print("\nnessun errore di console")
