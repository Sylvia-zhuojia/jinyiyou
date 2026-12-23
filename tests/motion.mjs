import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'
const dir=mkdtempSync(tmpdir()+'/jy-tilt-')
console.log(dir)
const url=new URL('../dist/index.html',import.meta.url).href
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const p=await browser.newPage({viewport:{width:320,height:568},offline:true,hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8000)
  const open=async route=>{await p.goto(url+'#'+route);await p.waitForSelector('.jy-motion')}
  const sensor=async(gamma)=>p.evaluate(gamma=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{gamma,beta:40})),gamma)
  const shake=async()=>p.evaluate(()=>{
    for(const x of [0,16,0,16,0])window.dispatchEvent(new DeviceMotionEvent('devicemotion',{acceleration:{x,y:1,z:0}}))
  })
  const read=()=>p.locator('.vi-board').textContent()
  const press=k=>p.keyboard.press(k)
  await open('vinegar/4')
  await shake()
  assert.match(await read(),/0 \/ 6/)
  await p.locator('.jy-motion').tap()
  await p.locator('.jy-motion[aria-pressed=true]').waitFor()
  await shake()
  assert.match(await read(),/1 \/ 6/)
  await p.click('[data-ui=lesson]')
  await p.waitForTimeout(380)
  await shake()
  assert.match(await read(),/1 \/ 6/)
  await press('Escape')
  await p.waitForFunction(()=>!document.querySelector('dialog[open]')&&!document.activeElement.matches('[data-ui=lesson]'))
  await shake()
  assert.match(await read(),/2 \/ 6/)
  for(let j=0;j<4;j++)await press('Space')
  assert.match(await read(),/收冰/)
  for(let j=0;j<6;j++){await press('ArrowRight');await press('Space')}
  await claim(p,'vinegar',4)
  console.log('shake, pause, keys OK')
  await open('noodles/5')
  const m=p.locator('.jy-motion')
  await m.click()
  await p.locator('.jy-motion[aria-pressed=true]').waitFor()
  await sensor(-2)
  const pot=async()=>Number(await p.locator('.nc-field').getAttribute('data-pot'))
  for(let i=0;i<4;i++){
    await p.waitForSelector('.nc-field[data-phase="ready"]')
    await p.evaluate(()=>document.activeElement.blur())
    for(let j=0;j<10;j++)await press('ArrowRight')
    await press('Space')
    await p.waitForSelector('.nc-field[data-phase="flight"]')
    const n=await pot()
    if(i===0){
      for(let k=0;k<3;k++)await sensor(-25)
      await p.waitForFunction(x=>+document.querySelector('.nc-field').dataset.pot<x-14,n)
      await m.click()
      assert.equal(await m.getAttribute('aria-pressed'),'false')
    }
    const goal=Number(await p.locator('.nc-field').getAttribute('data-catch'))
    for(let k=0;k<10&&Math.abs(goal-await pot())>20;k++)await press(goal<await pot()?'ArrowLeft':'ArrowRight')
    await p.waitForFunction(j=>+document.querySelector('.nc-field').dataset.count>j,i)
  }
  await claim(p,'noodles',5)
  console.log('tilt and keyboard catch OK')
  for(const level of [4,5]){
    await p.goto(url+'#cart/'+level)
    await p.waitForSelector('.lc canvas')
    await p.waitForFunction(()=>document.querySelector('.lc canvas').dataset.next)
    for(let i=0;i<4;i++){
      if(i)await press('ArrowRight')
      if(level===4){await press('Space');await press('Space')}
      else{
        const v=Number((await p.locator('.lc canvas').getAttribute('data-tension')).split(',')[i])
        for(let j=0;j<Math.abs(v);j++)await press(v>0?'ArrowDown':'ArrowUp')
      }
    }
    await claim(p,'cart',level)
    console.log('cart',level,'keys OK')
  }
  for(const route of ['cart/3','drum/5','jinju/5','noodles/5','vinegar/4']){
    await open(route)
    await p.screenshot({path:dir+'/'+route.split('/')[0]+'.png'})
    assert(await m.evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}))
  }
  await p.evaluate(()=>{DeviceMotionEvent.requestPermission=()=>Promise.resolve('denied')})
  await m.click()
  await p.waitForFunction(()=>document.querySelector('.jy-motion-message').textContent.includes('未获'))
  assert.equal(await m.getAttribute('aria-pressed'),'false')
  await shake()
  assert.match(await read(),/0 \/ 6/)
  assert.deepEqual(errors,[])
  console.log('navigation and denial OK')
}finally{await browser.close()}
