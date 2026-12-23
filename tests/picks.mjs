import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {picks,routes} from '../picks-data.js'
import {questionFor} from '../rounds.js'
import {claim} from './claim.mjs'

const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const dir=mkdtempSync(tmpdir()+'/jy-picks-')
console.log(dir)
const url=pathToFileURL('dist/index.html').href
const errors=[]
try{
for(const [width,height] of [[320,568],[360,640],[720,360],[1366,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,offline:true})
  p.setDefaultTimeout(8500)
  p.on('pageerror',e=>errors.push(e.message))
  const shot=key=>p.screenshot({path:dir+'/'+width+key+'.png'})
  const f=s=>p.locator(s)
  const tap=s=>f(s).tap()
  const op=k=>tap('[data-op="'+k+'"]')
  await p.goto(url+'#jin')
  await tap('.jp-start')
  await f('.jp-list').waitFor()
  assert.equal(await f('.jp-pick').count(),38)
  assert.equal(new Set(picks.map(v=>v.id)).size,38)
  await p.evaluate(()=>document.fonts.ready)
  await shot('list')
  for(let i=0;i<routes.length;i++){
    assert.equal(await f('.jp-trip img').count(),3)
    assert(await f('.jp-trip img').evaluateAll(arr=>arr.every(v=>v.complete&&v.naturalWidth)))
    assert(await f('.jp-rail').evaluate(e=>e.scrollWidth<=e.clientWidth))
    await tap('.jp-actions button')
  }
  await tap('[data-pick="2"]')
  assert.equal(await f('.jp-pick').count(),8)
  await tap('[data-choice="tower"]')
  await f('.tower canvas').waitFor()
  await tap('[data-ui=home]')
  await f('.jp-choose').waitFor()
  assert.equal(await f('.jp-pick').count(),8)
  if(width===320){
    await tap('.jp-actions button')
    await tap('.jp-actions a')
    await op('remix')
    const idle=async()=>p.waitForFunction(()=>document.querySelector('.tower canvas').dataset.busy==='0')
    for(let i=0;i<3;i++){
      await op('measure')
      const [,span,gauge]=/卯距 (\d+)，宽眼 (\d+)/.exec(await f('.ci-note').innerText())
      if(i===0)assert.notEqual(span,'228')
      for(const [key,target] of [['span',span],['gauge',gauge]]){
        for(let j=0;j<3&&!(await f('[data-op='+key+']').innerText()).includes(target);j++)await op(key)
      }
      if(!(await f('.ci-note').innerText()).includes('两端对齐')){await op('turn');await idle()}
      await shot('beam'+i)
      await op('drop');await idle()
      assert.equal(await f('.tower canvas').getAttribute('data-count'),String(i+1))
    }
    await op('finish')
    const [,yes,no]=questionFor({id:'tower'},4)
    for(const txt of [no,yes])await f('.jy-check').getByRole('button',{name:txt,exact:true}).tap()
    await f('.level-proof').waitFor()
    await shot('seal')
    await tap('[data-trip-next]')
    await p.waitForURL('**#copper/3/run1')
    await f('#stage canvas, #stage svg').first().waitFor()
    await tap('[data-ui=home]')
    await f('.jp-choose').waitFor()
  }
  if(width===360){
    await p.goto(url+'#bun/5')
    await op('remix')
    const bar=f('.banquet .ci-bar')
    const vals=async key=>(await bar.getAttribute('data-'+key)).split(',').map(Number)
    const forms=await vals('forms'),dyes=await vals('dyes')
    assert.notDeepEqual(forms,[2,0,2,0,0,2,0,2])
    for(const size of forms)await op(size?'longer':'shorter')
    await op('dye')
    await op('peek')
    await shot('bun')
    for(const c of dyes)await op('color'+c)
    await op('steam');await claim(p,'bun',5)
    await p.goto(url+'#cart/5')
    await tap('[data-rig=pair]')
    const canvas=f('.lc canvas'),box=await canvas.boundingBox()
    for(let i=0;i<2;i++){
      await p.waitForFunction(()=>document.querySelector('.lc canvas').dataset.next)
      await shot('cart'+i)
      const [x,y,u,v]=(await canvas.getAttribute('data-next')).split(',').map(Number)
      await p.mouse.move(x+box.x,y+box.y)
      await p.mouse.down()
      await p.mouse.move(u+box.x,v+box.y,{steps:5})
      await p.mouse.up()
      if(!i)await tap('[data-rig=next]')
    }
    await claim(p,'cart',5)
    await p.goto(url+'#drum/5')
    const before=await f('.jg-staff').innerText()
    await op('shuffle')
    assert.notEqual(await f('.jg-staff').innerText(),before)
    await op('demo')
    await f('[data-op=stop]').waitFor()
    await shot('drum')
  }
  console.log(width,'OK')
  await p.close()
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
