import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
const dir=mkdtempSync(tmpdir()+'/jinyou-')
console.log(dir)
const url=pathToFileURL('dist/index.html').href
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  for(const w of [1366,375]){
    const p=await browser.newPage({viewport:{width:w,height:w===375?750:800},hasTouch:w===375,offline:true})
    p.setDefaultTimeout(7000)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready)
    await p.screenshot({path:dir+'/'+w+'map.png'})
    const activate=async el=>w===375?el.tap():el.click()
    const hit=async(x,y)=>w===375?p.touchscreen.tap(x,y):p.mouse.click(x,y)
    for(const id of ['cart','shadow','paper','tower','drum','bun','silk']){
      await activate(p.locator('[data-ui=directory]'))
      await activate(p.locator('[data-ui=play][data-id="'+id+'"]'))
      const c=p.locator('#stage canvas').first()
      await c.waitFor()
      await p.waitForTimeout(350)
      const before=PNG.sync.read(await c.screenshot({path:dir+'/'+w+id+'.png'}))
      const r=await c.boundingBox()
      const xy=(x,y)=>hit(r.x+r.width/2+x,r.y+r.height/2+y)
      if(id==='tower'){
        await activate(p.locator('[data-op=plot]'))
        await p.waitForSelector('.jy-guide[data-step="1"]')
      }
      if(id==='cart')await activate(p.getByText('跟队出发',{exact:false}).first())
      if(id==='silk')await activate(p.locator('[data-act=side]'))
      if(id==='paper'){const s=Math.min(r.width/808,(r.height-44)/804); await xy(-160*s,16-200*s)}
      if(id==='drum'){
        await activate(p.locator('[data-op=demo]'))
        // The stick returns to rest before the second beat. Capture at contact.
        await p.locator('.jg-staff span.jg-pulse').first().waitFor()
        await p.locator('.jg-pads .is-hit').first().waitFor()
      }
      if(id==='bun'){
        await activate(p.locator('[data-op=dye]'))
        const s=Math.min(r.width,r.height)
        for(const f of [-.19,-.15,-.125])await xy(f*s,-4)
      }
      if(id==='shadow')await activate(p.locator('[data-a=light]'))
      if(id!=='drum')await p.waitForTimeout(440)
      const after=PNG.sync.read(await c.screenshot({path:dir+'/'+w+id+'-after.png'}))
      let changes=0
      const colors=new Set()
      for(let i=0;i<before.data.length;i+=16){
        colors.add(before.data.readUInt32BE(i))
        if(Math.abs(before.data[i]-after.data[i])>3)changes++
      }
      console.log(w,id,'colors',colors.size,'changed',changes)
      if(colors.size<60)errors.push('empty '+id)
      if(!changes)errors.push('unchanged '+id+' @ '+w)
      await activate(p.locator('.jy-fact'))
      await p.locator('dialog[open]').waitFor()
      await activate(p.locator('.folio details summary'))
      assert.ok(await p.locator('.folio details p').first().isVisible())
      assert.ok(await p.locator('.folio .jy-source').first().getAttribute('href'))
      await activate(p.locator('dialog [data-ui=close]'))
      await activate(p.locator('[data-ui=home]'))
    }
    await p.close()
  }
}finally{
  console.log(errors)
  await browser.close()
}
assert.deepEqual(errors,[])
