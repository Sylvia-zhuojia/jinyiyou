import {claim} from './claim.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
const dir=mkdtempSync(tmpdir()+'/guide-')
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const failures=[]
const pageURL=pathToFileURL('dist/index.html').href+'#folio'
try{
  for(const [width,height] of [[360,640],[1366,768]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<500,offline:true})
    p.setDefaultTimeout(4800)
    p.on('pageerror',e=>failures.push(e.message))
    await p.goto(pageURL)
    const get=s=>p.locator(s).first()
    const tap=async s=>width<500?get(s).tap():get(s).click()
    const point=async()=>{
      await p.waitForFunction(()=>document.querySelector('.jy-finger:not([hidden])'))
      await p.waitForTimeout(125)
      return p.evaluate(()=>{
        const el=document.querySelector('.jy-finger'),{x,y}=el.getBoundingClientRect()
        const style=el.style
        return {x,y,tx:x+parseFloat(style.getPropertyValue('--dx')),ty:y+parseFloat(style.getPropertyValue('--dy'))}
      })
    }
    for(const id of ['cart','shadow','tower','bun','drum','paper','silk']){
      const city={paper:'大同',shadow:'吕梁',tower:'太原',cart:'长治',silk:'长治',drum:'运城',bun:'运城'}[id]
      await p.waitForSelector('.atlas.v-folio')
      if(await p.locator('.atlas-focus').count())await tap('[data-action=expand]')
      await tap('.city-stop[data-city="'+city+'"]')
      await tap('a[href="#'+id+'"]')
      await p.waitForSelector('#stage canvas')
      await p.evaluate(()=>document.fonts.ready)
      try{
        const pos=await point()
        assert(pos.x>0&&pos.x<width&&pos.y>0&&pos.y<height,'anchor '+JSON.stringify(pos))
        await p.screenshot({path:dir+'/'+width+id+'.png'})
        const overflow=await p.evaluate(()=>[...document.querySelectorAll('#stage button,.jy-nav button,.jy-guide button')].filter(b=>{
          const r=b.getBoundingClientRect()
          return r.width&&r.height&&(r.x<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)
        }).map(e=>e.title||e.innerText))
        if(overflow.length)failures.push([id,width,overflow])
        await tap('.guide-skip')
        assert(await get('.jy-guide').isHidden())
        await tap('[data-ui=lesson]')
        await tap('[data-ui=teach]')
        assert(await get('.jy-guide').isVisible())
        if(id==='silk'){
          for(let j=0;j<9;j++){
            const a=await point()
            if(width<500)await p.touchscreen.tap(a.x,a.y)
            else await p.mouse.click(a.x,a.y)
            assert.equal(await p.locator('.jin-slot.match').count(),1)
            if(j===0){
              await tap('.jin-slot:not(.match):visible')
              assert.match(await get('.jin-status').innerText(),/这里缺/)
              assert.match(await get('.jin-count').innerText(),/0 \/ 9/)
            }
            const {tx,ty}=await point()
            if(width<500)await p.touchscreen.tap(tx,ty)
            else await p.mouse.click(tx,ty)
            await p.waitForFunction(n=>document.querySelector('.jin-count')?.textContent.includes(n===9?'三层成花':n+' / 9'),j+1)
          }
          assert(await get('.jin-done').isDisabled())
          await get('.jin-grain input').press('ArrowRight')
          await tap('[data-act=light]')
          await p.waitForTimeout(500)
          await p.screenshot({path:dir+'/'+width+'flower.png'})
          await tap('.jin-done')
          await claim(p,id,1)
          await p.waitForSelector('.jy-preview')
          await tap('[data-ui=close]')
        }
        if(id==='paper'){
          for(let i=0;i<8;i++){
            const {x,y}=await point()
            await p.mouse.click(x,y)
            if(await get('.jy-check').isVisible())break
          }
          await claim(p,id,1)
          await p.waitForSelector('.jy-preview')
          await tap('[data-ui=close]')
        }
        if(id==='tower'){
          await tap('[data-op=plot]')
          await p.waitForSelector('.jy-guide[data-step="1"]')
          await p.waitForTimeout(500)
          await p.screenshot({path:dir+'/'+width+'plot.png'})
        }
      }catch(e){failures.push([id,width,e.message.slice(0,180),await get('.jy-guide').innerText()]);console.log(failures.at(-1))}
      if(await get('dialog').isVisible())await p.keyboard.press('Escape')
      await tap('[data-ui=home]')
    }
    await p.close()
  }
}finally{await browser.close()}
console.log('Issues',failures)
assert.equal(failures.length,0)
