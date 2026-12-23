import {chromium} from 'playwright'
import {mkdtempSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {claim} from './claim.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const dir=mkdtempSync(tmpdir()+'/master-')
console.log(dir)
const errors=[]
const file=pathToFileURL(process.env.DISCOVER_HTML||'dist/index.html').href
try{
for(const [width,height] of [[375,740],[1366,768],[320,568],[812,375]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,offline:true})
 p.setDefaultTimeout(4600)
 p.on('pageerror',e=>errors.push(e.message))
 const get=s=>p.locator(s).first()
 const hit=s=>width<900?get(s).tap():get(s).click()
 for(const id of ['silk','paper'])for(const level of [4,5]){
  const prefix=dir+'/'+width+id+level
  const alternate=width===320||width===1366
  await p.goto(file+'#'+id+'/'+level)
  const canvas=get(id==='silk'?'.jin-view canvas':'.cut-work canvas')
  await canvas.waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const snap=key=>p.screenshot({path:prefix+key+'.png'})
  await snap('start')
  const check=async()=>{
    const clipped=await p.evaluate(()=>[...document.querySelectorAll('button,input')].filter(b=>{
      const r=b.getBoundingClientRect()
      return r.width&&r.height&&(r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)
    }).map(b=>b.title||b.outerHTML.slice(0,64)))
    if(clipped.length)errors.push([id,width,clipped])
  }
  await check()
  await hit('[data-ui=lesson]')
  await snap('guide')
  await p.keyboard.press('Escape')
  const start=await canvas.evaluate(c=>c.toDataURL().length)
  assert(start>6000)
  if(alternate){
    await hit(id==='silk'?'[data-act=pattern]':'.cut-mode')
    if(id==='silk')await p.waitForFunction(start=>document.querySelector('.jin-view canvas').toDataURL().length!==start,start)
    else assert.equal(await get('.cut-mode').getAttribute('aria-pressed'),'true')
    await snap('second')
  }
  if(id==='silk'){
    for(let i=0;i<9;i++){
      const shape=i%3,layer=Math.floor(i/3)
      await hit('[data-shape="'+shape+'"]')
      const dial=get('.jin-align input')
      const phrase=await get('.jin-align output').textContent()
      if(i===0){
        await snap('turn')
        await check()
        assert(await get('[data-act=put]').isDisabled())
      }
      await dial.fill(String((phrase.startsWith('向左')?-1:1)*Number(phrase.match(/\d+/)[0])))
      if(level===5){
        const colors=alternate?[[4,3,5],[3,4,2],[5,2,4]]:[[0,4,3],[1,0,4],[2,1,0]]
        await hit('[data-color="'+colors[layer][shape]+'"]')
        await get('.jin-grain input').fill(String((alternate?[-60,30,-15]:[45,-45,15])[layer]))
      }
      await hit('[data-act=put]')
    }
    assert(await get('.jin-done').isDisabled())
    await hit('[data-act=split]')
    await hit('[data-act=light]')
    await snap('split')
    await hit('.jin-done')
  }else{
    const types=alternate?(level===4?[1,0,1,1,0,1]:[0,1,1,0,0,1,1,0]):level===4?[0,1,0,1,1,0]:[1,0,1,1,0,1,0,0]
    const b=await canvas.boundingBox()
    for(const [i,t] of types.entries()){
      const a=i*2*Math.PI/types.length
      const point=(x,r)=>[b.x+(240+x*Math.cos(a)+r*Math.sin(a))*b.width/480,b.y+(240+x*Math.sin(a)-r*Math.cos(a))*b.width/480]
      await hit('[data-cut="'+t+'"]')
      for(const x of t?[-14,14]:[0]){
        await p.mouse.move(...point(x,82));await p.mouse.down()
        await p.mouse.move(...point(x,168),{steps:4});await p.mouse.up()
      }
      if(level===5){
        await hit('[data-cut="'+(2+(alternate?i%2:[0,1,1,0,1,0,0,1][i]))+'"]')
        await p.mouse.click(...point(0,123))
      }
      if(i===2)await snap('half')
    }
  }
  assert.notEqual(await canvas.evaluate(c=>c.toDataURL().length),start)
  await get('.jy-check').waitFor()
  await snap('quiz')
  await claim(p,id,level)
  await p.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'||a.effect?.getTiming().iterations===Infinity),null,{timeout:1700}).catch(()=>{})
  await snap('result')
  console.log(width,id,level,'passed')
 }
 await p.close()
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
