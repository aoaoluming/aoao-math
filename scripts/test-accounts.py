"""Local touch checks. Only uses a disposable server, credentials and browser profiles."""
import hashlib
import os
import secrets
import subprocess
import sys
import tempfile
from pathlib import Path

from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright, expect, Error as PlaywrightError

engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
if engine == 'webkit':
    os.environ['PLAYWRIGHT_BROWSERS_PATH'] = str(next(
        d/'.tools/pw-browsers' for d in [Path.cwd(),*Path.cwd().parents]
        if (d/'.tools/pw-browsers').is_dir()))
out = Path('test-results') / ('accounts-' + engine)
out.mkdir(parents=True, exist_ok=True)
password, setup, parent_pass = [secrets.token_hex(9) for _ in range(3)]
errors = []


def device(browser, width=1024, height=768):
    c = browser.new_context(viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True)
    quiet_playback(c)
    page = c.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(9000)
    page.goto(base)
    expect(page.locator('#welcome-start')).to_be_visible()
    return page


def shot(page, name):
    page.screenshot(path=str(out / (name + '.png')))


def login(p, name='月月'):
    p.locator('#welcome-start [data-account]').tap()
    expect(p.locator('#welcome-start')).to_be_visible()
    p.locator('dialog [name=name]').fill(name)
    p.locator('dialog [name=password]').fill(password)
    p.locator('dialog button[type=submit]').tap()

def house_handoff(browser):
    # This account and database exist only inside this test. Seed the isolated
    # guest on an inert page, then use the real UI for payment and watering.
    first=device(browser)
    first.goto(base+'/style.css')
    first.evaluate("""async()=>{
      const {openStore,write}=await import('./src/store.js');
      const {newNursery}=await import('./src/seed-catalog.js');
      const s=await openStore();
      s.balance+=131;
      s.ledger.push({id:'guest-topup',amount:131,reason:'隔离测试'});
      const g=s.pet.nursery=newNursery();
      g.pots.fill(null,8);
      await write(s)
    }""")
    first.goto(base)
    login(first,'花架')
    expect(first.locator('.player-pill')).to_contain_text('已同步')
    first.locator('[data-act=pet-nursery]').tap()
    first.locator('[data-seed=moon]').tap()
    first.locator('[data-slot="1"]').tap()
    first.locator('[data-grow=add-house]').tap()
    first.locator('[data-grow=buy-house]').tap()
    expect(first.locator('[data-house="2"]')).to_have_attribute('aria-pressed','true')
    first.locator('[data-grow=numbers]').tap()
    first.locator('[data-specimen=number0]').tap()
    first.locator('[data-grow=choose]').tap()
    first.locator('[data-slot="1"]').tap()
    first.locator('[data-grow=water]').tap()
    expect(first.locator('[data-slot="1"]')).to_have_attribute('data-kind','rest')
    first.locator('[data-grow=home]').tap()
    expect(first.locator('.player-pill')).to_contain_text('已同步')
    other=device(browser,1180,820)
    with other.expect_response(lambda r:r.url==base+'/api/save' and r.request.method=='GET') as synced:
        login(other,'花架')
    state=synced.value.json()['state']
    assert state['balance']==6 and [e['amount'] for e in state['ledger']]==[3,131,-128]
    g=state['pet']['nursery']
    assert g['version']==4 and len(g['extraRooms'])==1
    assert g['pots'][1]['seed']=='moon' and g['pots'][1]['water']==0
    assert g['extraRooms'][0][1]['seed']=='number0' and g['extraRooms'][0][1]['water']==1
    assert g['seeds']['number0']==g['seeds']['moon']==0
    assert not any(e['type']=='attempt' for e in state['events'])
    other.locator('[data-act=pet-nursery]').tap()
    expect(other.locator('[data-house="1"]')).to_have_attribute('aria-pressed','true')
    expect(other.locator('[data-house="2"]')).to_have_attribute('data-dry','0')
    expect(other.locator('[data-slot="1"]')).to_have_attribute('data-kind','dry')
    other.locator('[data-house="2"]').tap()
    expect(other.locator('[data-slot="1"]')).to_have_attribute('data-kind','rest')
    expect(other.locator('[data-slot="1"]')).to_have_attribute('data-plant','number0')
    expect(other.locator('[data-grow=add-house]')).to_have_count(0)
    shot(other,'second-house')
    first.context.close()
    other.context.close()
    print(engine,'PASS second house, one debit, shared packets and independent water')


def parade_handoff(browser, p):
    # Same temporary account as the greenhouse checks. Finish one row and
    # leave the next bomb in the launcher, then continue on a new device.
    def tap_lane(page,y):
        pt=page.locator('.garden-board').evaluate("""(svg,y)=>{
            const p=new DOMPoint(591,y).matrixTransform(svg.getScreenCTM())
            return [p.x,p.y]
        }""",y)
        page.touchscreen.tap(*pt)
    p.locator('[data-grow=home]').tap()
    p.locator('[data-map]').tap()
    p.locator('[data-chapter="1"]').tap()
    for i in range(7):
        p.locator('[data-adventure-page]').tap()
    with p.expect_request(lambda req: req.url==base+'/api/save' and req.method=='PUT'
            and any(r.get('level')==208 for r in req.post_data_json.get('state',{}).get('runs',{}).values())) as write:
        p.locator('[data-level="208"]').tap()
        expect(p.locator('[data-garden-answer]')).to_have_count(3)
    data=write.value.post_data_json['state']
    run=data['runs'][data['active']]
    assert run['level']==208
    for i,q in enumerate(run['questions'][:2]):
        p.locator(f'[data-garden-answer="{q["answer"]}"]').tap()
        expect(p.locator('[data-parade-ammo]')).to_be_visible()
        if i==0:
            tap_lane(p,310)
            expect(p.locator('[data-garden-answer]')).to_have_count(3)
    p.locator('[data-garden-home]').tap()
    expect(p.locator('.player-pill')).to_contain_text('已同步')
    other=device(browser,1180,820)
    with other.expect_response(lambda r:r.url==base+'/api/save' and r.request.method=='GET') as remote:
        login(other,'围巾')
    saved=remote.value.json()['state']
    current=saved['runs'][saved['active']]
    g=current['adventure']['garden']
    assert current['id']==run['id'] and current['questions']==run['questions']
    assert saved['ledger']==data['ledger'] and saved['pet']['nursery']==data['pet']['nursery']
    assert g['phase']=='loaded' and g['parade']['cleared']==[1] and g['hits']==1 and g['shots']==1
    assert len([x for x in saved['events'] if x.get('runId')==run['id'] and x['type']=='attempt'])==2
    other.locator('[data-level="208"]').tap()
    expect(other.locator('[data-parade-ammo]')).to_be_visible()
    expect(other.locator('[data-pack]')).to_have_count(2)
    expect(other.locator('[data-pack="1"]')).to_have_count(0)
    tap_lane(other,167)
    expect(other.locator('[data-garden-answer]')).to_have_count(3)
    expect(other.locator('[data-hit-slot][data-filled=true]')).to_have_count(2)
    print(engine,'PASS guard handoff, preserved row, questions, unspent action and ledger')


def run(browser):
    p = device(browser)
    shot(p, 'welcome')
    p.locator('[data-account]').tap()
    expect(p.locator('dialog input[name=name]')).to_be_visible()
    shot(p, 'login')
    p.locator('dialog [data-cancel]').tap()
    p.locator('#welcome-start .sprite').first.tap()
    expect(p.locator('#welcome-start')).to_have_count(0)
    # One saved attempt and an unspent action, on a disposable account server.
    p.locator('[data-level="202"]').tap()
    expect(p.locator('[data-garden-answer]')).to_have_count(3)
    q=p.evaluate("""async()=>{const s=await(await import('./src/store.js')).openStore();
      return s.runs[s.active].questions[0]}""")
    p.locator('[data-garden-answer="'+str(q['answer'])+'"]').tap()
    expect(p.locator('[data-mission-area]')).to_be_visible()
    p.locator('[data-garden-home]').tap()
    p.locator('[data-act=parent-gate]').tap()
    p.locator('dialog [name=setup]').fill(setup)
    p.locator('dialog [name=password]').fill(parent_pass)
    p.locator('dialog [name=again]').fill(parent_pass)
    p.locator('dialog button[type=submit]').tap()
    expect(p.locator('.empty-players')).to_be_visible()
    for name in ['月月', '团团', '围巾', '花架']:
        p.locator('.register-form [name=name]').fill(name)
        if name=='月月':
            field=p.locator('.register-form [name=name]')
            field.press("Control+a")
            assert field.evaluate("""e=>e.selectionStart===0 && e.selectionEnd===e.value.length &&
                e.dispatchEvent(new Event('copy',{bubbles:true,cancelable:true}))""")
        p.locator('.register-form [name=password]').fill(password)
        p.locator('.register-form button').tap()
        expect(p.locator('.players-list')).to_contain_text(name)
    shot(p, 'parent')
    import json
    p.locator('#filter').select_option('202')
    expect(p.locator('[data-note]')).to_have_count(1)
    expect(p.locator('.parent')).to_contain_text('第1轮 · 来自第')
    adjusted=p.locator('[data-adjusted-first]')
    expect(adjusted).to_have_text('1 / 1 次')
    original=p.locator('.parent .stats').inner_text()
    for note in ('误触','我提示了','口头答对了','','我提示了'):
        p.locator('[data-note]').select_option(note)
        expect(adjusted).to_have_text('暂无记录' if note in ('误触','我提示了') else '1 / 1 次')
        assert p.locator('.parent .stats').inner_text()==original
    for level in (63,102,109,201,204,205,250):
        p.locator('#filter').select_option(str(level))
        expect(p.locator('#filter')).to_have_value(str(level))
    for fmt in ('json','csv'):
        with p.expect_download() as file:
            p.locator('[data-act=export-'+fmt+']').tap()
        data=file.value.path().read_text('utf-8-sig')
        if fmt=='json':
            assert [l['displayLevel'] for l in json.loads(data)['levelCatalog']]==list(range(1,251))
            record=next(e for e in json.loads(data)['events'] if e['type']=='attempt')
            assert record['question']==q and record['sourceLevel']==q['sourceLevel']
            assert record['parentNote']=='我提示了' and record['correct'] and record['hintLevel']==0
        else:
            import csv, io
            attempt=next(csv.DictReader(io.StringIO(data)))
            assert attempt['sourceLevel']==str(q['sourceLevel']) and attempt['displayLevel']=='5'
            assert attempt['parentNote']=='我提示了'
            assert attempt['round']=='1' and attempt['chapter']=='1' and attempt['prompt']==q['prompt']

    p.locator('[data-act=home]').tap()
    p.locator('.pet-carrot-basket').tap()
    expect(p.locator('.balance')).to_contain_text('2')
    p.reload()
    expect(p.locator('.welcome-hint')).to_contain_text('2 根')
    login(p)
    expect(p.locator('.player-pill')).to_contain_text('已同步')
    expect(p.locator('.balance')).to_contain_text('2')
    shot(p, 'after-login')
    q = device(browser, 1180, 820)
    login(q)
    expect(q.locator('.player-pill')).to_contain_text('月月')
    expect(q.locator('.balance')).to_contain_text('2')
    q.locator('.pet-carrot-basket').tap()
    expect(q.locator('.balance')).to_contain_text('1')
    expect(q.locator('.player-pill')).to_contain_text('已同步')
    p.locator('[data-act=mute]').tap()
    expect(p.locator('.player-pill')).to_contain_text('核对')
    p.reload()
    expect(p.locator('dialog [data-cloud]')).to_be_visible()
    shot(p, 'conflict')
    p.locator('dialog [data-cloud]').tap()
    expect(p.locator('.welcome-hint')).to_contain_text('已同步')
    p.locator('[data-start]').tap()
    expect(p.locator('.balance')).to_contain_text('1')
    p.context.set_offline(True)
    p.locator('[data-act=mute]').tap()
    expect(p.locator('.player-pill')).to_contain_text('等待联网')
    p.context.set_offline(False)
    expect(p.locator('.player-pill')).to_contain_text('已同步')
    p.locator('.player-pill').tap()
    expect(p.locator('[data-other]')).to_be_visible()
    expect(p.locator('[data-original]')).to_be_visible()
    p.locator('dialog [data-exit]').tap()
    expect(p.locator('#welcome-start [data-account]')).to_have_text('登录账号')
    expect(p.locator('.balance')).to_contain_text('3')
    login(p, '团团')
    expect(p.locator('.player-pill')).to_contain_text('团团')
    expect(p.locator('.balance')).to_contain_text('3')
    p.locator('button[data-level]').first.tap()
    expect(p.locator('.home')).to_have_count(0)
    p.wait_for_timeout(1600)
    p.reload()
    expect(p.locator('.welcome-hint')).to_contain_text('已同步')
    expect(p.locator('.level-subtitle').first).to_have_text('继续上次的小冒险')
    third = device(browser, 844, 390)
    shot(third, 'compact')
    third.locator('[data-start]').tap()
    third.locator('.pet-carrot-basket').tap()
    expect(third.locator('.balance')).to_contain_text('2')
    third.reload()
    login(third)
    expect(third.locator('dialog [data-local]')).to_contain_text('游客进度')
    third.locator('dialog [data-cloud]').tap()
    expect(third.locator('.balance')).to_contain_text('1')
    # A draft never reaches a second device. Only the one confirmed scarf
    # and its single debit migrate, even after more free mixing and undo.
    wardrobe = device(browser)
    login(wardrobe, '围巾')
    expect(wardrobe.locator('.player-pill')).to_contain_text('围巾')
    wardrobe.locator('[data-act=pet-clothes]').tap()
    wardrobe.locator('[data-studio]').tap()
    wardrobe.locator('[data-trial]:first-child').tap()
    wardrobe.locator('[data-studio-tab=scarves]').tap()
    wardrobe.locator('[data-trial]:first-child').tap()
    wardrobe.locator('[data-find-piece]').tap()
    wardrobe.locator('[data-keep-outfit]').tap()
    expect(wardrobe.locator('[data-remove-slot=scarf]')).to_be_visible()
    wardrobe.locator('[data-studio]').tap()
    wardrobe.locator('[data-trial]:nth-child(2)').tap()
    wardrobe.locator('[data-back-one]').tap()
    wardrobe.locator('[data-act=home]').tap()
    expect(wardrobe.locator('.player-pill')).to_contain_text('已同步')
    # Standalone studio saves must travel with this account, including an
    # unfinished wish. The other device must get both separate leaf layouts.
    wardrobe.locator('[data-act=pet-garden]').tap()
    scene = wardrobe.locator('.dew-board')
    expect(scene.locator('[data-wear-item]')).to_have_count(1)

    def tap_scene(x, y):
        pt = scene.evaluate("""(e,[x,y])=>{
          const v=new DOMPoint(x,y).matrixTransform(e.getScreenCTM());
          return [v.x,v.y];
        }""", [x, y])
        wardrobe.touchscreen.tap(*pt)

    tap_scene(600, 246)
    tap_scene(603, 62)
    expect(scene.locator('[data-dew-pot="0"]')).to_have_attribute('data-water', '1')
    wardrobe.locator('[data-dew=wish]').tap()
    tap_scene(789, 150)
    tap_scene(603, 62)
    expect(scene.locator('[data-dew-pot="2"]')).to_have_attribute('data-water', '1')
    wardrobe.locator('[data-dew=home]').tap()
    expect(wardrobe.locator('.player-pill')).to_contain_text('已同步')
    other = device(browser, 1180, 820)
    with other.expect_response(lambda r: r.url == base + '/api/save' and r.request.method == 'GET') as synced:
        login(other, '围巾')
    saved = synced.value.json()['state']
    scarf = 'scarves-chime-deer-0'
    assert [e['amount'] for e in saved['ledger']] == [3, -1]
    assert saved['ledger'][-1]['item'] == scarf
    assert saved['pet']['wardrobe'] == [scarf] and saved['pet']['accessories'] == {'scarf':scarf}
    assert not any(event['type'] == 'attempt' for event in saved['events'])
    expect(other.locator('.balance')).to_contain_text('2')
    expect(other.locator('.rabbit-button [data-wear-item]')).to_have_count(1)
    expect(other.locator('.rabbit-button [data-wear-item]')).to_have_attribute('data-wear-item','scarves-chime-deer-0')
    garden = saved['pet']['dewGarden']
    assert garden['mode'] == 'wish' and garden['flowers'] == 0
    assert garden['free']['water'] == [1,0,0] and garden['free']['spring'][0]
    assert garden['wish']['water'] == [0,0,1] and not garden['wish']['spring'][0]
    other.locator('[data-act=pet-garden]').tap()
    expect(other.locator('[data-dew=wish]')).to_have_attribute('aria-pressed','true')
    expect(other.locator('[data-dew-pot="2"]')).to_have_attribute('data-water','1')
    other.locator('[data-dew=free]').tap()
    expect(other.locator('[data-dew-pot="0"]')).to_have_attribute('data-water','1')
    expect(other.locator('.dew-board [data-awake=true]')).to_have_count(1)
    other.locator('[data-dew=home]').tap()
    other.locator('[data-act=pet-clothes]').tap()
    other.locator('[data-category=scarves]').tap()
    other.locator('[data-owned-only]').tap()
    expect(other.locator('.outfit-rack [data-outfit]')).to_have_count(1)
    expect(other.locator('.outfit-rack [data-outfit]')).to_have_attribute('data-outfit','scarves-chime-deer-0')
    other.locator('[data-act=home]').tap()
    other.locator('[data-act=pet-nursery]').tap()
    expect(other.locator('.nursery-bunny [data-wear-item]')).to_have_count(1)
    other.locator('[data-seed=rainbow]').tap()
    other.locator('[data-slot="3"]').tap()
    expect(other.locator('[data-slot="3"]')).to_have_attribute('data-plant','rainbow')
    other.locator('[data-grow=next]').tap()
    other.locator('[data-grow=next]').tap()
    other.locator('[data-seed=lotus]').tap()
    other.locator('[data-slot="1"]').tap()
    expect(other.locator('[data-slot="1"]')).to_have_attribute('data-bed','pond')
    other.locator('[data-grow=numbers]').tap()
    other.locator('[data-specimen=number100]').tap()
    other.locator('[data-grow=choose]').tap()
    other.locator('[data-slot="4"]').tap()
    expect(other.locator('[data-slot="4"]')).to_have_attribute('data-plant','number100')
    other.locator('[data-grow=water]').tap()
    expect(other.locator('[data-slot="1"]')).to_have_attribute('data-kind','rest')
    other.locator('[data-slot="0"]').tap()
    other.locator('[data-grow=harvest]').tap()
    expect(other.locator('.nursery-wallet')).to_contain_text('4')
    other.locator('[data-slot="31"]').tap()
    other.locator('[data-grow=buy]').tap()
    expect(other.locator('[data-slot="31"]')).to_have_attribute('data-kind','empty')
    other.locator('[data-grow=home]').tap()
    expect(other.locator('.player-pill')).to_contain_text('已同步')
    terrace = device(browser,1024,650)
    with terrace.expect_response(lambda r:r.url==base+'/api/save' and r.request.method=='GET') as synced:
        login(terrace,'围巾')
    new_state=synced.value.json()['state']
    assert [item['amount'] for item in new_state['ledger']]==[3,-1,2,-2]
    # The second device explicitly switched the dew toy back to free play.
    assert new_state['pet']['dewGarden']==dict(garden, mode='free') and new_state['balance']==2
    shelf=new_state['pet']['nursery']
    assert shelf['pots'][0] is None and shelf['pots'][31] is None
    assert shelf['pots'][1]['seed']=='lotus' and shelf['pots'][1]['water']==1
    assert shelf['version']==3 and shelf['pots'][3]['seed']=='rainbow'
    assert shelf['pots'][4]['seed']=='number100' and shelf['pots'][4]['water']==1
    assert shelf['seeds']['number100']==0 and shelf['seeds']['number0']==1
    assert shelf['pots'][3]['water']==1 and shelf['seeds']['rainbow']==0
    assert shelf['seeds']['icecream']==1
    assert not [e for e in new_state['events'] if e['type']=='attempt']
    terrace.locator('[data-act=pet-nursery]').tap()
    expect(terrace.locator('[data-slot="1"]')).to_have_attribute('data-kind','rest')
    expect(terrace.locator('[data-slot="3"]')).to_have_attribute('data-plant','rainbow')
    expect(terrace.locator('[data-slot="3"]')).to_have_attribute('data-kind','rest')
    expect(terrace.locator('[data-slot="4"]')).to_have_attribute('data-plant','number100')
    expect(terrace.locator('[data-slot="4"]')).to_have_attribute('data-kind','rest')
    expect(terrace.locator('[data-seed=rainbow]')).to_have_count(0)
    expect(terrace.locator('[data-slot="31"]')).to_have_attribute('data-kind','empty')
    shot(terrace,'nursery-synced')
    parade_handoff(browser,terrace)
    house_handoff(browser)
    assert not errors, errors
    print(engine, 'OK: guest, LAN setup, register, login, sync, conflict, offline, logout, isolation, adventure, small view, wardrobe and garden sync')


with tempfile.TemporaryDirectory(prefix='aoao-qa-') as directory:
    env = dict(os.environ, PORT='0', AOAO_PREVIEW_HOST='127.0.0.1', AOAO_DATA=directory,
               AOAO_SETUP_SHA256=hashlib.sha256(setup.encode()).hexdigest())
    server = subprocess.Popen(['node', 'scripts/serve.mjs'], env=env, stdout=subprocess.PIPE, text=True)
    try:
        base = 'http://' + server.stdout.readline().strip().split(' ')[-1]
        assert base.startswith('http://127.0.0.1:')
        with sync_playwright() as pw:
            b = getattr(pw, engine).launch(headless=True)
            try:
                run(b)
            except Exception:
                print('Browser errors:', errors)
                for i, context in enumerate(b.contexts):
                    if context.pages:
                        try:
                            shot(context.pages[0], 'last-' + str(i))
                        except PlaywrightError as capture:
                            print('Diagnostic screenshot unavailable:', capture)
                raise
            finally:
                b.close()
    finally:
        server.terminate()
        server.wait(timeout=10)
