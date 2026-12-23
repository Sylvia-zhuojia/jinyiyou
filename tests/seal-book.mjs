import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {soundProfiles} from '../ceremony-sound.js'
const dir=mkdtempSync(tmpdir()+'/seal-book-')
console.log(dir)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
try{
 const p=await browser.newPage({offline:true,viewport:{width:375,height:740},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='warning'&&m.text().includes('印章'))errors.push(m.text())})
 const marks=Object.fromEntries(Object.keys(soundProfiles).map(id=>[id,{levels:Object.fromEntries([1,2,3,4,5].map(n=>[n,{date:1780000000000+n,message:'测试'}]))}]))
 assert.equal(Object.keys(marks).length,38)
 await p.addInitScript(m=>{
   localStorage.setItem('jinyou-marks',JSON.stringify(m))
   window.tones=0
   const orig=AudioContext.prototype.createOscillator
   AudioContext.prototype.createOscillator=function(){window.tones++;return orig.call(this)}
 },marks)
 p.setDefaultTimeout(4300)
 await p.goto(new URL('../dist/index.html#jin',import.meta.url).href)
 const tap=s=>p.locator(s).first().tap()
 await tap('[data-ui=album]')
 const seals=new Set()
 for(let i=0;i<38;i++){
   if(i%2===0)await p.locator('.jj-index select').selectOption(String(i/2))
   for(let n=1;n<=5;n++){
     await tap('[data-project="'+i+'"][data-level="'+n+'"]')
     const current=await p.locator('.jj-sheet .jy-seal').innerHTML()
     const before=await p.evaluate(()=>window.tones)
     await tap('[data-j=replay]')
     const shape=await p.locator('.seal-flight .jy-seal').innerHTML()
     assert.equal(shape.replaceAll('jyseal-flight-','jyseal-'),current)
     assert(await p.evaluate(()=>window.tones)>before)
     seals.add(shape)
     if(i===0&&n===5){
       await p.waitForTimeout(550)
       await p.screenshot({path:dir+'/five.png'})
     }
     await tap('[data-j=back]')
   }
   if(i%6===5)console.log(seals.size)
 }
 assert.equal(seals.size,190)
 await tap('.jy-title [data-ui=close]')
 await tap('[data-ui=sound]')
 await tap('[data-ui=album]')
 await tap('[data-level="2"]')
 const before=await p.evaluate(()=>window.tones)
 await tap('[data-j=replay]')
 await p.waitForTimeout(500)
 assert.equal(before,await p.evaluate(()=>window.tones))
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('jinyou-marks'))),marks)
 assert.deepEqual(errors,[])
 console.log('190 seal replays + mute passed')
}finally{await browser.close()}
