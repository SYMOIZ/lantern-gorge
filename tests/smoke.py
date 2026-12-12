"""Browser smoke test. Usage: python3 tests/smoke.py URL [screenshot-dir]"""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1]
shots = sys.argv[2] if len(sys.argv) > 2 else None
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for name, opts in [("desktop", {"viewport": {"width": 1280, "height": 720}}),
                       ("mobile", {"viewport": {"width": 390, "height": 844}, "device_scale_factor": 2, "has_touch": True, "is_mobile": True})]:
        page = browser.new_page(**opts)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        page.goto(url)
        page.wait_for_function("window.__game")
        if shots: page.screenshot(path=f"{shots}/{name}-menu.png")
        page.click("#play")
        if opts.get("has_touch"): page.touchscreen.tap(195, 600)
        else: page.keyboard.press("Space")
        assert page.evaluate("window.__game.state") == "playing"
        # Hover near the middle, taking off again after each dip.
        page.evaluate("""() => { window.__pilot = setInterval(() => {
            if (window.__game.y < -0.6) window.dispatchEvent(new KeyboardEvent('keydown', {code:'Space'})); }, 60) }""")
        page.wait_for_timeout(900)
        if shots: page.screenshot(path=f"{shots}/{name}-gameplay.png")
        page.keyboard.press("p")
        assert page.evaluate("window.__game.state") == "paused"
        page.click("#resume")
        page.evaluate("clearInterval(window.__pilot)")
        page.wait_for_function("window.__game.state === 'over'", timeout=60000)
        if shots: page.screenshot(path=f"{shots}/{name}-game-over.png")
        page.click("#again")
        assert page.evaluate("window.__game.state") == "ready"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors
        print(name, "ok")
        page.close()
    browser.close()
