"""Ouvre les réglages parents depuis l’accueil dans les parcours Playwright."""


def enter_pin(page, code, confirmation=None):
    form = page.locator("[data-parents-access]")
    form.locator("[name='code']").fill(code)
    if confirmation is not None:
        form.locator("[name='confirmation']").fill(confirmation)
    form.locator("[type='submit']").tap()


def open_parents(page, code="0042", create=True):
    page.locator("[data-parents]").tap()
    enter_pin(page, code, code if create else None)
