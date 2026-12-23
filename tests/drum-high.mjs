import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {claim} from './claim.mjs'
const dir=mkdtempSync(tmpdir()+'/jin-drum-')
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const errors=[]
const url=pathToFileURL(process.env.JIN_FILE||'dist/index.html').href
try{
  for(const tier of [4,5]){
    const width=tier===4?1280:360
    const p=await browser.newPage({offline:true,viewport:{width,height:width===360?640:810},hasTouch:true})
    p.setDefaultTimeout(12500)
    p.on('pageerror',e=>errors.push(e.message))
    const shot=name=>p.screenshot({path:dir+'/'+tier+'-'+name+'.png'})
    const tap=op=>p.locator('[data-op='+op+']').tap()
    const ready=()=>p.waitForFunction(()=>document.querySelector('.ci-note')?.textContent.includes('轮到你'))
    const expectResult=()=>p.waitForFunction(()=>document.querySelector('.ci-note')?.textContent.includes('拍合上'))
    await p.goto(url+'#drum/'+tier)
    await p.locator('.jg-eight').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForFunction(()=>document.querySelector('.ci-stage canvas').width>80)
    const pixels=()=>p.evaluate(()=>{
      const can=document.querySelector('.ci-stage canvas'),tmp=document.createElement('canvas')
      tmp.width=256;tmp.height=224
      const ctx=tmp.getContext('2d')
      ctx.drawImage(can,0,0,256,224)
      const a=ctx.getImageData(0,0,256,224).data
      return [new Set(new Uint32Array(a.buffer)).size,can.toDataURL().length]
    })
    const before=await pixels()
    assert(before[0]>600)
    await shot('ready')
    await p.keyboard.press('ArrowDown')
    for(let i=0;i<5;i++){
      await p.locator('[data-hit="'+i+'"]').tap()
      await p.waitForTimeout(38)
      assert.notEqual((await pixels())[1],before[1])
      await shot('action'+i)
      await p.waitForTimeout(445)
    }
    for(let i=0;i<5;i++)await p.keyboard.press('ArrowDown')
    await p.waitForTimeout(100)
    await shot('low')
    await tap('home')
    if(tier===5){
      await tap('demo');await ready()
      await p.keyboard.press('a')
      await p.waitForTimeout(720)
      await p.keyboard.press('s')
      await expectResult()
      assert(await p.locator('.jg-wrong').count()>0)
      assert.equal(await p.locator('[data-op=next]').count(),0)
      await tap('part');await ready()
      assert.deepEqual(await p.locator('.jg-subdivision i').allTextContents(),['1','休','·','2'])
      await shot('split-rest')
      await p.keyboard.press('a')
      await p.waitForTimeout(1500)
      await p.keyboard.press('g')
      await expectResult()
      assert.match(await p.locator('.ci-note').innerText(),/2 \/ 2/)
      await tap('full')
      assert.equal(await p.locator('.jg-subdivision i').count(),16)
      await tap('stop')
      await tap('slow')
    }
    const patterns=tier===4?[[0,1,2,0,3,4,1,0],[3,1,0,2,4,3,0,1],[4,0,1,3,2,0,4,0]]:[[0,1,0,4,3,2,1,0],[3,0,2,1,4,0,3,1],[0,3,1,2,0,4,1,0]]
    const rhythm=[[0,1,1.5,3,4,5,6.5,7],[0,.5,1.5,3,4,5.5,6,7],[0,1.5,2,2.5,4,4.5,6,7]]
    const shifted=[[0,1.35,2,3.35,4,5,6,7],[0,1,1.65,3,4,5.35,6,7],[0,.65,2,3.35,4,4.65,6,7]]
    for(let i=0;i<3;i++){
      await tap(i?'next':'demo')
      await ready()
      await p.evaluate(({pat,times,step})=>new Promise(resolve=>{
        pat.forEach((id,j)=>setTimeout(()=>{
          document.querySelector('[data-hit="'+id+'"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}))
          if(j===7)resolve()
        },step*times[j]))
      }),{pat:patterns[i],times:tier===4?shifted[i]:rhythm[i],step:(tier===4?[650,595,545]:[720,680,625])[i]})
      await expectResult()
      const res=await p.locator('.ci-note').innerText()
      console.log(tier,i,res)
      assert.match(res,/8 \/ 8/)
    }
    await claim(p,'drum',tier)
    await shot('win')
    await p.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
