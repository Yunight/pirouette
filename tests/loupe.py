"""Vérifie le guidage avec des contacts tactiles Chromium."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = browser.new_page(has_touch=True,viewport=dict(width=768,height=1024),reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(os.getenv("PIROUETTE_URL","http://localhost:4173/"))
    p.locator('[data-start]').click()
    p.locator('[data-skip]').click()
    p.locator('.home').wait_for()
    p.evaluate("location.hash='#/jeu/ecriture'")
    p.locator('.pen-paper').wait_for()
    session = p.context.new_cdp_session(p)
    for w,h in [(320,568),(568,320),(768,1024)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.locator('[data-erase]').click()
        p.locator('.pen-paper').scroll_into_view_if_needed()
        for length in (0,10,20):
            point=p.locator('[data-model] path').first.evaluate("""(path,n)=>{
              const {x,y}=path.getPointAtLength(n).matrixTransform(path.getScreenCTM())
              return {x,y}
            }""",length)
            session.send('Input.dispatchTouchEvent',dict(type='touchMove' if length else 'touchStart',touchPoints=[point]))
            lens=p.locator('.pen-lens')
            lens.wait_for(timeout=3000)
            p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
            b=lens.bounding_box()
            assert 0<=b['x']<=w-b['width'] and 0<=b['y']<=h-b['height'],b
            assert b['y']+b['height']<point['y']-30 or abs(b['x']+b['width']/2-point['x'])>b['width']/2+30,(point,b)
        assert p.locator('[data-ahead]').get_attribute('points')
        session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        lens.wait_for(state='detached',timeout=2000)
    # Téléphone couché : la loupe suit le doigt sans changer de côté pendant un trait.
    p.set_viewport_size(dict(width=844,height=390))
    p.locator('[data-alphabet=fancy]').click()
    ecarts=[]
    for i in range(46):
        point=p.locator('[data-model] path').first.evaluate("""(path,t)=>{
          const {x,y}=path.getPointAtLength(path.getTotalLength()*t).matrixTransform(path.getScreenCTM())
          return {x,y}
        }""",i/50)
        session.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=[point]))
        lens.wait_for(timeout=3000)
        p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
        b=lens.bounding_box()
        ecarts.append(b['x']+b['width']/2-point['x'])
    assert max(ecarts)-min(ecarts)<40,ecarts
    session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    lens.wait_for(state='detached',timeout=2000)
    p.evaluate("location.hash='#/jeu/cahier'")
    paper=p.locator("svg:has([data-ink])")
    paper.scroll_into_view_if_needed()
    paper.hover(position=dict(x=50,y=50))
    b=paper.bounding_box()
    session.send("Input.dispatchTouchEvent",dict(type="touchStart",touchPoints=[dict(x=b["x"]+50,y=b["y"]+50)]))
    lens.wait_for(timeout=2000)
    session.send("Input.dispatchTouchEvent",dict(type="touchCancel",touchPoints=[]))
    lens.wait_for(state="detached",timeout=2000)
    assert not errors,errors
    browser.close()
