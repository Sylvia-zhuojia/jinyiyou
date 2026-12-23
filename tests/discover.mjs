// After a production build: node tests/discover.mjs
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { discover } from '../discover.js'
import { soloLessons } from '../solo.js'

import {questionFor} from '../rounds.js'
// The other challenges have dedicated scene and gesture tests.
const separate=new Set(['jinju','lion','parasol','copper','lacquer','bayi','tiger','glass','noodles','luchou','blackglaze','iron','dough','fenjiu','liuli','print','vinegar','embroidery'])
const tracing=new Set(['lacquer','tiger','bloom','blackglaze','embroidery','lantern'])
const dist=process.env.DISCOVER_HTML?new URL('file://'+process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
assert(existsSync(fileURLToPath(dist)),'Build dist/index.html first')
assert.equal(new Set(discover.map(g=>g.id)).size,25)
const dir=mkdtempSync(join(tmpdir(),'jinyou-discover-'))
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
console.log('Screenshots',dir)
const page=await browser.newPage({offline:true,hasTouch:true,viewport:{width:360,height:640}})
const errors=[],pictures=new Set(),done=[]
const cases=process.argv.slice(2)
const selected=discover.filter(g=>!cases.length||cases.includes(g.id))
assert(selected.length,'No matching game ID')
let mobile=true
const click=locator=>mobile?locator.tap():locator.click()
const cmd=v=>page.locator('[data-dg="'+v+'"]')
page.setDefaultTimeout(18000)
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
page.on('request',req=>{if(/^https?:/i.test(req.url()))errors.push(req.url())})

async function visit(game,level) {
  const hash='#'+game.id+'/'+level
  if(page.url().endsWith(hash)){
    await page.reload()
    await page.evaluate(()=>document.fonts.ready)
  }else if(page.url()==='about:blank'){
    await page.goto(dist.href+hash)
    await page.evaluate(()=>document.fonts.ready)
  }else{
    const old=await page.locator('.dg').elementHandle()
    await page.evaluate(h=>{location.hash=h},hash)
    await old.waitForElementState('hidden')
  }
  await page.locator('.dg-board button,[data-dg=perform]').first().waitFor()
  assert.equal(await page.locator('.dg figcaption').innerText(),game.label)
  await page.waitForFunction(()=>[...document.querySelectorAll('.dg img')].every(i=>i.complete&&i.naturalWidth>10))
  const type=await page.locator('.dg').evaluate(d=>d.className.split(' ')[1].slice(3))
  const dimensions=await page.locator('.dg').evaluate(d=>{
    const items=[...d.querySelectorAll('button,h2,figcaption,.dg-clue,.dg-note:not(:empty),footer')].map(el=>el.getBoundingClientRect())
    return {overflow:d.scrollWidth-d.clientWidth,vertical:d.scrollHeight-d.clientHeight,
      off:items.some(r=>r.x<-.5||r.right>innerWidth+.5),small:items.some(r=>!r.width||!r.height)}
  })
  if(dimensions.overflow||dimensions.off||dimensions.small||dimensions.vertical>5)errors.push(hash+' '+JSON.stringify(dimensions))
  const shot=(mobile?'phone-':'desktop-')+type+(type==='pulse'?'-'+game.id:'')
  if(type==='pulse'){
    const pixels=await page.locator('canvas.dg-craft').evaluate(c=>{
      const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      return new Uint32Array(a.buffer).reduce((sum,v)=>sum+(v!==0),0)
    })
    assert(pixels>5000,'blank activity '+hash)
  }
  if(!pictures.has(shot)){
    pictures.add(shot)
    const png=PNG.sync.read(await page.screenshot({path:join(dir,shot+'.png')}))
    const colors=new Set()
    for(let i=0;i<png.data.length;i+=44)colors.add(png.data.readUInt32BE(i))
    assert(colors.size>200,'Too few colors '+shot)
  }
  return type
}

async function play(game,level,type){
  if(type==='memory'){
    const child=k=>click(cmd('key'+k))
    const values=selector=>page.locator(selector).allTextContents()
    const ready=op=>page.locator('[data-dg='+op+']:enabled').waitFor()
    if(game.id==='puju'){
      const cdp=await page.context().newCDPSession(page)
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
      await click(cmd('perform'))
      assert.equal(await page.locator('.dg-progress .is-set').count(),0)
      assert.match(await page.locator('.dg-note').innerText(),/再拉远/)
      for(let i=0;i<10;i++){
        const key=['板胡','笛子','三弦'].indexOf(await page.locator('.mu-line .due').innerText())
        const r=await cmd('perform').boundingBox(),x=r.x+r.width*(key===2?.43:.5),y=r.y+r.height*[.55,.5,.74][key]
        await send('touchStart',[{x,y}])
        if(key===0)await send('touchMove',[{x:x+35,y}])
        if(key===1)await page.waitForTimeout(410)
        await send('touchEnd',[])
      }
    }else if(game.id==='sheng'){
      await click(cmd('blow'))
      assert.ok(await page.locator('.dg-note.is-warn').count())
      for(let i=0;i<4;i++){
        for(const n of await values('.mu-chord .needed'))await child(['低','中','高'].indexOf(n))
        await click(cmd('blow'))
      }
    }else if(game.id==='bloom'){
      for(let i=0;i<3;i++){
        await click(cmd('start'));await ready('start')
        for(const n of await values('.mu-line span'))await child(['低','中','高'].indexOf(n))
      }
    }else if(game.id==='suona'){
      for(let i=0;i<12;i++)await click(page.locator('.mu-curve .due'))
    }else if(game.id==='cymbals'){
      await click(cmd('slow'));await click(cmd('lead'))
      for(let i=0;i<6;i++){
        await page.waitForFunction(()=>parseFloat(document.querySelector('.mu-approach').style.getPropertyValue('--x'))>53)
        await child(['鼓','镲','笙'].indexOf(await page.locator('.mu-approach b').innerText()))
      }
    }else if(game.id==='power'){
      for(let i=0;i<3;i++){
        await ready('answer')
        for(const n of await values('.mu-response span'))await child(['锣','鼓','铙'].indexOf(n))
        await click(cmd('answer'))
      }
    }else assert.fail('Unknown exercise '+game.id)
  }else if(type==='trace'){
    for(const button of await page.locator('.dg-track button').all())await click(button)
  }else if(type==='pulse'){
    for(let step=1;step<=3;step++){
      await page.locator('.dg-craft[data-step="'+(step-1)+'"]').waitFor()
      if(game.id==='sheng'){
        await click(cmd('hear'))
        const panel=page.locator('.dg-craft')
        for(let i=0;i<8;i++){
          const change=+(await panel.getAttribute('data-change'))
          if(!change)break
          await click(cmd(change>0?'flat':'sharp'))
        }
      }
      for(let attempt=0;attempt<4;attempt++){
        if(['吹气','起拍'].includes(await cmd('pulse').innerText()))await click(cmd('pulse'))
        const target=await cmd('pulse').boundingBox()
        await page.waitForFunction(()=>document.querySelector('.dg-craft').dataset.match==='yes'||document.querySelector('[data-dg=pulse]').innerText==='吹气')
        await page.touchscreen.tap(target.x+target.width/2,target.y+target.height/2)
        if(await page.locator('.dg-progress .is-set').count()===step)break
      }
      assert.equal(await page.locator('.dg-progress .is-set').count(),step)
    }
  }else if(type==='weave'){
    for(const id of ['over','under','over','under','over','under','under','over','under','over','under','over'])await click(cmd(id))
  }else if(type==='catch'){
    if(game.id==='fenjiu'){
      for(let i=0;i<8;i++){
        const name=await page.locator('.grain-lot b').textContent()
        await click(cmd(name==='高粱'?'grainLeft':'grainRight'))
      }
    }else for(let i=0;i<7;i++){
      const r=await page.locator('.ice:enabled').first().boundingBox()
      await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
    }
  }else if(type==='align'){
    await click(cmd('align'))
    await page.locator('.dg-note.is-warn').waitFor()
    const panel=page.locator('.register-work')
    const count=Number(await panel.getAttribute('data-count'))
    for(let step=0;step<count;step++){
      const pos=await page.locator('.reg-part').evaluate(p=>[parseFloat(p.style.left)-50,parseFloat(p.style.top)-50])
      for(let i=0;i<Math.abs(pos[0])/3;i++)await click(cmd(pos[0]>0?'left':'right'))
      for(let i=0;i<Math.abs(pos[1])/4;i++)await click(cmd(pos[1]>0?'up':'down'))
      await page.locator('.register-work.is-close').waitFor()
      await click(cmd('align'))
    }
  }else assert.fail('Uncovered mechanic '+type)
  const [question,right,wrong]=questionFor(game,level)
  const check=page.locator('dialog[open] .jy-check'),proof=page.locator('dialog[open] .level-proof')
  await check.waitFor()
  assert.equal(await check.locator('strong').textContent(),question)
  await click(check.locator('button').filter({hasText:wrong}))
  assert.match(await check.locator('p').innerText(),/再想想/)
  assert.equal(await proof.count(),0)
  assert.equal(await page.evaluate(([id,l])=>!!JSON.parse(localStorage.getItem('jinyou-marks')||'{}')[id]?.levels[l],[game.id,level]),false)
  await click(check.locator('button').filter({hasText:right}))
  await proof.waitFor()
  assert.equal(await check.count(),0)
  const text=await proof.innerText(),count=done.filter(d=>d[0]===game.id).length+1
  assert(text.includes(game.label)&&text.includes(count+' / 5'),text)
  assert.match(await page.locator('dialog .proof-note').innerText(),/答对了/)
  assert((await page.locator('dialog .jy-copy').innerText()).length>=5)
  done.push([game.id,level,type])
}
try{
  for(const game of selected){
    for(const level of [2,3]){
      if(level===3&&(game.id==='print'||soloLessons[game.id]))continue // woodprint and solo test gesture paths
      if(level===2?separate.has(game.id):tracing.has(game.id))continue
      const type=await visit(game,level)
      await play(game,level,type)
    }
    console.log(done.length,game.id,done.filter(d=>d[0]===game.id).map(d=>d[2]).join(','))
  }
  mobile=false
  await page.setViewportSize({width:1366,height:800})
  for(const [id,level,type] of done){
    if(!pictures.has('desktop-'+type))await visit(selected.find(g=>g.id===id),level)
  }
  const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('jinyou-marks')||'{}'))
  for(const [id,level] of done)assert(persisted[id].levels[level])
  if(!cases.length)assert.equal(done.length,25-Object.keys(soloLessons).length)
  assert.deepEqual(errors,[])
  console.log('Passed',done.length,'levels and',pictures.size,'layout checks')
}catch(e){
  console.error('Failed at',page.url().split('#').at(-1),errors)
  await page.screenshot({path:join(dir,'failure.png')})
  throw e
}finally{
  await browser.close()
}
