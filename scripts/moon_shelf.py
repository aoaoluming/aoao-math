"""Use actual navigation controls. Never open an off-page toy by modifying DOM."""
def card_names(page):
    return page.locator('.toy-shelf button').evaluate_all("bs=>bs.map(b=>b.dataset.toyAction)")


def find_toy(page, name):
    target = page.locator(f'[data-toy-action="{name}"]')
    if target.count() or not page.locator('.toy-shelf').count():
        return target
    first = page.locator('.toy-books [data-book="fresh"]')
    if first.is_enabled():
        first.tap()
    else:
        page.locator('.toy-books [data-book="played"]').tap()
    for _ in range(7):
        if target.count():
            return target
        step = page.locator('[data-page="next"]')
        if step.is_disabled():
            break
        step.tap()
    raise AssertionError(f"Missing {name} in toy box")


def browse(page):
    result = []
    while True:
        items = card_names(page)
        assert 0 < len(items) <= 12 and not set(items).intersection(result)
        result.extend(items)
        step = page.locator('[data-page="next"]')
        if step.is_disabled():
            return result
        step.tap()
