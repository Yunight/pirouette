"""Vérifie la grande feuille et l'étoile à attraper avec des contacts tactiles Chromium."""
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
    session = p.context.new_cdp_session(p)
    star=p.locator('.trace-star')

    def follow(path,w,h,steps=12):
        """Suit le début du tracé : l'étoile dépasse toujours du doigt et reste à l'écran."""
        for i in range(steps):
            point=p.locator(path).first.evaluate("""(path,t)=>{
              const {x,y}=path.getPointAtLength(path.getTotalLength()*t).matrixTransform(path.getScreenCTM())
              return {x,y}
            }""",i/steps/2)
            session.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=[point]))
            p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
            assert star.get_attribute('visibility')=='visible'
            b=star.bounding_box()
            x,y=b['x']+b['width']/2,b['y']+b['height']/2
            assert 0<=b['x']<=w-b['width'] and 0<=b['y']<=h-b['height'],(w,h,b)
            assert ((x-point['x'])**2+(y-point['y'])**2)**.5>38,(w,h,i,point,b)
        session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))

    for w,h in [(320,568),(390,760),(568,320),(844,390),(768,1024),(1024,690)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate("location.hash='#/jeu/ecriture'")
        p.locator('.pen-paper').wait_for()
        p.wait_for_timeout(300)
        # La lettre « a » remplit la feuille, et rien ne déborde de l'écran.
        letter=p.locator('[data-model]').bounding_box()
        paper=p.locator('.pen-paper').bounding_box()
        assert letter['width']>paper['width']*.6 or letter['height']>paper['height']*.45,(w,h,letter,paper)
        assert p.evaluate("document.documentElement.scrollHeight<=innerHeight+1"),(w,h)
        for button in p.locator('.pen-nav button,.pen-tools button').all():
            b=button.bounding_box()
            assert b['width']>=44 and b['height']>=44 and b['x']>=0 and b['x']+b['width']<=w and b['y']>=0 and b['y']+b['height']<=h,(w,h,b)
        follow('[data-model] path',w,h)
        p.evaluate("location.hash='#/jeu/cahier'")
        p.locator('.trace-paper').wait_for()
        p.wait_for_timeout(600)
        p.locator('.trace-paper').scroll_into_view_if_needed()
        follow('.trace-paper > g path',w,h)
    assert not errors,errors
    browser.close()
