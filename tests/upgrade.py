"""Exercise archived and candidate bundles at the same simulated extension origin."""
import hashlib
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from package_check import extract

BASE = 'http://127.0.0.1:17735/'
ARCHIVE = Path('LockMarks-dev-1.3.zip')
ARCHIVE_HASH = '7e756340109932cd7e55e50849012874e0c9b6afe11933eeadd542f520ceb232'

with TemporaryDirectory() as root, sync_playwright() as pw:
    old, candidate = Path(root, 'old'), Path(root, 'candidate')
    assert hashlib.sha256(ARCHIVE.read_bytes()).hexdigest() == ARCHIVE_HASH
    with ZipFile(ARCHIVE) as archive:
        archive.extractall(old)
    os.environ['STORE'] = '1'
    extract(candidate)
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page()
    page.set_default_timeout(30000)
    page.add_init_script("""
      const read = () => JSON.parse(localStorage.fixtureBookmarks || '[]')
      window.chrome.bookmarks = {
        getTree: async () => [{id:'0',children:[{id:'1',parentId:'0',title:'Bookmarks bar',children:read()}]}],
        create: async data => {
          const row = {...data,id:crypto.randomUUID(),dateAdded:Date.now(),index:read().length}
          localStorage.fixtureBookmarks = JSON.stringify([...read(),row])
          return row
        }
      }
      window.chrome.tabs = { query: async () => [{title:'Migration fixture',url:'https://example.org/fixture'}] }
    """)
    active = old

    def serve(route):
        if not route.request.url.startswith(BASE):
            route.abort()
            raise AssertionError('Unexpected external request')
        name = route.request.url.removeprefix(BASE)
        assert name in ('popup.html', 'page.html', 'ui.js', 'style.css', 'favicon.ico')
        if name == 'favicon.ico':
            route.fulfill(status=404)
        else:
            route.fulfill(path=active / name, headers={'Cache-Control': 'no-store'})

    page.route('**/*', serve)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def save(title, private=False):
        page.goto(BASE + 'popup.html')
        if private:
            page.click('#private')
            page.fill('#second', 'SyntheticMigrationVault')
            if page.locator('#repeat').count():
                page.fill('#repeat', 'SyntheticMigrationVault')
            page.click('#privateForm button.primary')
        page.fill('#title', title)
        page.fill('#tags', 'migration')
        page.click('#quick button.primary')
        expect(page.locator('#status')).to_contain_text('Saved', timeout=30000)

    def check(ordinary, private):
        page.goto(BASE + 'page.html')
        page.fill('#p', 'SyntheticMigrationPage')
        if page.locator('#again').count():
            page.fill('#again', 'SyntheticMigrationPage')
        page.locator('button.primary').click()
        expect(page.locator('.leaf')).to_have_count(len(ordinary), timeout=30000)
        for title in ordinary:
            expect(page.locator(f'.leaf[aria-label*="{title}"]')).to_have_count(1)
        for title in private:
            expect(page.locator(f'.leaf[aria-label*="{title}"]')).to_have_count(0)
        page.click('#unlock')
        page.fill('#second', 'SyntheticMigrationVault')
        page.click('#privateForm button.primary')
        expect(page.locator('.leaf')).to_have_count(len(ordinary) + len(private), timeout=30000)
        for title in private:
            expect(page.locator(f'.leaf[aria-label*="{title}"]')).to_have_count(1)
        page.fill('#query', 'tag:migration')
        expect(page.locator('.leaf:not(.dim)')).to_have_count(len(ordinary) + len(private))

    ordinary, private = ['Original native fixture'], ['Original vault fixture']
    save(ordinary[0])
    save(private[0], True)
    check(ordinary, private)
    original_rows = page.evaluate('JSON.parse(localStorage.fixtureBookmarks)')
    active = candidate
    check(ordinary, private)
    assert page.evaluate('JSON.parse(localStorage.fixtureBookmarks)') == original_rows
    ordinary.append('New native fixture')
    private.append('New vault fixture')
    save(ordinary[-1])
    save(private[-1], True)
    check(ordinary, private)
    cycles=int(os.getenv("VAULT_CYCLES","0"))
    if cycles:
        page.click('#closeDrawer')
        cdp=page.context.new_cdp_session(page)
        page.evaluate("window.retired=[]")
        for i in range(cycles):
            page.evaluate("""()=>{
              const el=document.querySelector('.leaf.secret')
              retired.push(new WeakRef(el), new WeakRef(el.__data__))
              document.querySelector('#unlock').click()
            }""")
            expect(page.locator('.leaf')).to_have_count(len(ordinary))
            assert all(title not in page.content() for title in private)
            if i%10==9:
                cdp.send('HeapProfiler.collectGarbage')
                print('cycles',i+1,'retained',page.evaluate('retired.filter(r=>r.deref()).length'),flush=True)
            page.click('#unlock')
            page.fill('#second','SyntheticMigrationVault')
            page.click('#privateForm button.primary')
            expect(page.locator('.leaf')).to_have_count(len(ordinary)+len(private),timeout=30000)
            page.click('#closeDrawer')
        cdp.send('HeapProfiler.collectGarbage')
        assert page.evaluate('retired.every(r=>!r.deref())')
    newer_rows = page.evaluate('JSON.parse(localStorage.fixtureBookmarks)')
    active = old
    check(ordinary, private)
    assert page.evaluate('JSON.parse(localStorage.fixtureBookmarks)') == newer_rows
    assert not errors, errors
    print('PASS simulated 1.3 to Store 1.4 upgrade and rollback with newer native and vault records')
    browser.close()
