"""Exercise the rendered Topic 2.9 interactions, practice, print and no-JS fallback."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote
import json
import os
import threading

from playwright.sync_api import sync_playwright

project = Path(__file__).resolve().parents[3]
base = os.environ.get("EXPECTED29_BASE_URL", "").rstrip("/")
questions = json.loads((project / "Problem Bank/original/unit-2/topic-2-9.json").read_text(encoding="utf-8"))["items"]
server = None
errors = []


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(browser, width, js=True):
    ctx = browser.new_context(viewport={"width": width, "height": 900},
                              reduced_motion="reduce", java_script_enabled=js)
    page = ctx.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url)
            if response.url.startswith(base) and response.status >= 400 else None)
    response = page.goto(base + "/" + quote("Unit 2/Topic 2.9/topic-2-9.html"), wait_until="load")
    assert response and response.ok
    assert "Parameters of Random Variables" in page.locator("h1").inner_text()
    assert page.locator("main math").count() >= 20
    assert not page.evaluate("document.documentElement.scrollWidth > innerWidth + 2"), width
    page.locator("#mean-why29 summary").press("Enter")
    assert page.locator("#mean-why29[open] math").count() >= 1
    if not js:
        assert page.locator(".expected29-static:visible").count() == 2
        assert page.locator(".expected29-screen:visible").count() == 0
        assert page.locator(".original-nojs > ol > li").count() == len(questions)
        ctx.close()
        return

    sim = page.locator('[data-expected29="repairs"]')
    summary = sim.locator("[data-status29]")
    sim.locator('[data-hours="1"]').wait_for()
    assert "No hours yet" in summary.inner_text()
    # The four CDF intervals include their left boundary. Avoid random test assertions.
    page.evaluate("""() => {
        const original = Math.random, stream = [0, 0.10, 0.40, 0.80];
        try {
            Math.random = () => stream.shift();
            for (let i = 0; i < 4; i++) document.querySelector('[data-hours="1"]').click();
        } finally { Math.random = original; }
    }""")
    assert sim.locator("[data-count29]").all_text_contents() == ["1 h"] * 4
    assert "1.500" in summary.inner_text()
    sim.locator('[data-hours="10"]').press("Enter")
    sim.locator('[data-hours="1000"]').press("Space")
    assert "1014 hours" in summary.inner_text()
    sim.locator("[data-reset29]").click()
    assert "No hours yet" in summary.inner_text()

    pack = page.locator('[data-expected29="packing"]')
    result = pack.locator("[data-status29]")
    assert "0.707" in result.inner_text()
    pack.locator('[data-gap="2"]').press("Enter")
    assert "1.414" in result.inner_text()
    assert pack.locator("[data-bar29] b").all_text_contents() == ["25%", "0%", "50%", "0%", "25%"]
    pack.locator("#centre29").press("End")
    assert "0.000" in result.inner_text() and "Every order" in result.inner_text()
    pack.locator("#centre29").press("Home")
    assert "2.000" in result.inner_text()
    before = result.inner_text()

    panel = page.locator(".original-practice")
    panel.locator(".original-question-title").wait_for(timeout=15000)
    assert panel.locator("input:checked").count() == 0
    panel.locator('input[value="B"]').check()
    panel.locator('[data-action="check"]').click()
    assert "Correct" in panel.locator(".original-feedback").inner_text()
    panel.locator('[data-action="solution"]').click()
    assert panel.locator(".original-solution math").count() > 0
    panel.locator('[data-action="next"]').click()
    assert panel.locator("input:checked").count() == 0 and panel.locator(".original-solution").is_hidden()
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    page.emulate_media(media="print")
    assert page.locator(".expected29-static:visible").count() == 2
    assert panel.locator(".original-print-question").count() == len(questions)
    page.emulate_media(media="screen")
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")
    assert before == result.inner_text() and panel.locator(".original-print-question").count() == 0
    pack.locator("[data-reset29]").click()
    assert "0.707" in result.inner_text()
    assert pack.locator("#centre29").input_value() == "50"
    assert not page.evaluate("document.documentElement.scrollWidth > innerWidth + 2"), width
    ctx.close()


try:
    if not base:
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(project / "docs")))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = "http://127.0.0.1:" + str(server.server_port)
    with sync_playwright() as driver:
        browser = driver.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), headless=True,
                                         args=["--no-sandbox"])
        for width in (1440, 768, 390):
            exercise(browser, width)
        exercise(browser, 390, False)
        browser.close()
finally:
    if server:
        server.shutdown()
        server.server_close()

assert not errors, errors
print("Topic 2.9 simulation, spread controls, keyboard, practice, print and no-JS checks passed.")
