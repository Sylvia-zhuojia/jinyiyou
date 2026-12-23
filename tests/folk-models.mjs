import {chromium} from 'playwright'
import {mkdtempSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const base=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const out=mkdtempSync(tmpdir()+'/folk-models-')
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined})
console.log(out)
async function check(width,height){
  const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:width<800})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const ids=['tiger','embroidery','luchou','lantern','sx14226','sx15106']
  for(const id of ids)for(const l of [4,5]){
    await page.goto(base.href+'#'+id+'/'+l)
    const selector=id.startsWith('sx')?'canvas[data-model]':'.folk-relief'
    const el=page.locator(selector)
    await el.waitFor({timeout:5000})
    await page.waitForTimeout(270)
    const pixels=()=>el.evaluate(el=>{
      const c=document.createElement('canvas')
      c.width=120;c.height=100
      const ctx=c.getContext('2d')
      ctx.drawImage(el,0,0,120,100)
      const data=ctx.getImageData(0,0,120,100).data
      let alpha=0,hash=0
      for(let i=0;i<data.length;i+=4){
        if(data[i+3]>30)alpha++
        hash=(hash*17+data[i]+data[i+1])%1000000007
      }
      return [alpha,hash]
    })
    const tag=width+'-'+id+'-'+l
    const b=await el.boundingBox()
    assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=width+.1&&b.y+b.height<=height+.1,tag+' clipped')
    const [alpha,hash]=await pixels()
    assert.ok(alpha>480,tag+' empty '+alpha)
    await page.screenshot({path:out+'/'+tag+'.png'})
    if(!id.startsWith('sx')){
      if(width<800)await page.touchscreen.tap(b.x+b.width*.94,b.y+b.height*.3)
      else await page.mouse.click(b.x+b.width*.94,b.y+b.height*.3)
    }
    await page.waitForTimeout(270)
    if(id!=='sx14226')assert.notEqual((await pixels())[1],hash,tag+' unchanged')
    console.log(tag,alpha)
  }
  assert.deepEqual(errors,[])
  await page.close()
}
try{await Promise.all([[1366,800],[360,640],[720,360]].map(([w,h])=>check(w,h)))}finally{await browser.close()}
