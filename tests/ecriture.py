"""Rejoue les 88 modèles dans un profil de test isolé."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = browser.new_page(viewport=dict(width=768,height=1024),reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(os.getenv("PIROUETTE_URL","http://localhost:4173/"))
    p.locator('[data-start]').click()
    p.locator('[data-skip]').click()
    p.locator('.home').wait_for()
    p.evaluate("location.hash='#/jeu/ecriture'")
    p.locator('.pen-paper').wait_for()
    for group,n in [('lower',26),('upper',26),('digits',10),('fancy',26)]:
        p.locator('[data-pick]').click()
        p.locator(f'[data-alphabet={group}]').click()
        p.locator('[data-close]').click()
        assert p.locator('[data-char]').count()==n
        for i in range(n):
            p.locator('[data-pick]').click()
            p.locator('[data-char]').nth(i).click()
            result=p.evaluate("""()=>{
              const svg=document.querySelector('.pen-paper')
              svg.setPointerCapture=()=>{}
              for(const path of svg.querySelectorAll('[data-model] path')){
                const length=path.getTotalLength()
                for(let j=0;j<=Math.ceil(length);j++){
                  const {x,y}=path.getPointAtLength(j).matrixTransform(svg.getScreenCTM())
                  svg.dispatchEvent(new PointerEvent(j?'pointermove':'pointerdown',{clientX:x,clientY:y,pointerId:1}))
                }
              }
              return [document.querySelector('[data-listen-letter]').textContent,document.querySelector('[data-step]').textContent]
            }""")
            assert result[1]=='Bravo !',result
            p.locator('[data-again]').click()
    assert not errors,errors
    browser.close()
