"""Turns the Resume window into public/Nash-Dodti-Resume.pdf.

Run the site first (npm run dev), then: python3 scripts/make-resume-pdf.py
Needs: pip install playwright && playwright install chromium
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8080/"
out = Path(__file__).resolve().parent.parent / "public" / "Nash-Dodti-Resume.pdf"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto(url + "#resume")
    page.wait_for_selector(".paper")
    page.evaluate("""() => {
        const paper = document.querySelector('.paper').cloneNode(true);
        document.body.replaceChildren(paper);
        document.title = 'Nash Dodti - Resume';
    }""")
    page.add_style_tag(content="""
        @page { size: A4; margin: 10mm 15mm }
        html, body { height: auto !important; background: #fff !important }
        .paper { zoom: 1 !important; max-width: none; margin: 0; padding: 0; box-shadow: none; font-size: 9.2pt; line-height: 1.34; font-family: 'Liberation Sans', Arial, sans-serif }
        .paper h2 { font-size: 22pt } .paper h3 { font-size: 11pt } .paper-role { font-size: 11.5pt }
        .paper section { margin-top: 7pt; padding-top: 5.5pt }
        .paper-item { break-inside: avoid } .paper-item + .paper-item { margin-top: 5pt }
    """)
    page.pdf(path=str(out), prefer_css_page_size=True, print_background=True)
    browser.close()
print("Wrote", out)
