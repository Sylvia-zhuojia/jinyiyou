import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const file=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const dir=mkdtempSync(join(tmpdir(),'jy-stage-motion-'))
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const problems=[]
console.log('Screenshots',dir)
try{
  for(const [width,height] of [[320,568],[360,640],[390,844],[1366,768]]){
    const phone=width<800
    const page=await browser.newPage({viewport:{width,height},hasTouch:phone,offline:true})
    page.setDefaultTimeout(5000)
    page.on('pageerror',e=>problems.push(e.message))
    const click=selector=>phone?page.tap(selector):page.click(selector)
    const pixels=async locator=>locator.evaluate(c=>{
      const a=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
      const r=c.getBoundingClientRect()
      const m=new DOMMatrix(getComputedStyle(c.parentElement).transform==='none'?undefined:getComputedStyle(c.parentElement).transform)
      let count=0,hash=0
      for(let i=0;i<a.length;i+=5)if(a[i]){
        const dx=(i%c.width/c.width-.5)*c.clientWidth,dy=(Math.floor(i/c.width)/c.height-.5)*c.clientHeight
        const x=r.left+r.width/2+dx*m.a+dy*m.c,y=r.top+r.height/2+dx*m.b+dy*m.d
        if(x<0||y<0||x>innerWidth||y>innerHeight)throw Error('Clipped subject '+location.hash+' at '+x+','+y)
        count++
        hash=(Math.imul(31,hash)+a[i]+i)|0
      }
      if(count<600)throw Error('Missing subject '+location.hash)
      return hash
    })
    for(const spot of ['jinju/3','lion/3','puju/2','sheng/2','suona/2','cymbals/2','power/2','bloom/2']){
      const label=width+'-'+spot.replace('/','-')
      await page.goto(file.href+'#'+spot)
      const canvas=page.locator('.so-figure,.dg-art canvas').last()
      await canvas.waitFor()
      await page.evaluate(()=>document.fonts.ready)
      const a=await pixels(canvas)
      if(spot==='jinju/3'){
        await page.locator('input').fill('-4')
        await page.waitForFunction(()=>document.querySelector('.sm-tip').textContent.includes('定住了'))
        const target=page.locator('.so-figure').first()
        await pixels(target)
        const shift=await page.locator('.so-figure').evaluateAll(figures=>{
          const [a,b]=figures.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data)
          let area=0,diff=0
          for(let i=3;i<a.length;i+=4){
            if(a[i]||b[i])area++
            if((a[i]>127)!==(b[i]>127))diff++
          }
          const [x,y]=figures.map(c=>c.getBoundingClientRect())
          return {ratio:diff/area,offset:Math.hypot(x.left-y.left,x.top-y.top)}
        })
        assert.ok(shift.ratio<.001&&shift.offset<.5,'Target pose mismatch '+JSON.stringify(shift))
      }else if(spot==='lion/3'){
        await click('[data-sm=left]')
        await page.waitForFunction(()=>document.querySelector('.so-balance i').style.left==='68%')
      }else{
        if(spot==='puju/2'){
          await page.locator('[data-dg=perform]').press('Enter')
        }else if(spot==='suona/2'){
          await click('[data-dg=at0]')
          await click('[data-dg=at1]')
        }else await click('[data-dg=key2]')
      }
      assert.notEqual(a,await pixels(canvas),label+' is static')
      await page.screenshot({path:join(dir,label+'.png')})
      console.log(label,'ok')
    }
    await page.close()
  }
  assert.deepEqual(problems,[])
}finally{await browser.close()}
