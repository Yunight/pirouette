"""Ouvre les réglages parents depuis l’accueil dans les parcours Playwright."""
import re


def enter_pin(page, code, confirmation=None):
    form = page.locator("[data-parents-access]")
    form.locator("[name='code']").fill(code)
    # Le tout premier code demande un petit calcul écrit, pour que l'enfant ne le crée pas.
    total = form.locator("[name='sum']")
    if total.count():
        a, b = re.findall(r"\d+", form.locator("label:has([name='sum'])").inner_text())
        total.fill(str(int(a) * int(b)))
    if confirmation is not None:
        form.locator("[name='confirmation']").fill(confirmation)
    form.locator("[type='submit']").tap()


def open_parents(page, code="0042", create=True):
    page.locator("[data-parents]").tap()
    enter_pin(page, code, code if create else None)
