import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {playTower} from './play-tower.mjs'
import {claim} from './claim.mjs'

const dir=mkdtempSync(tmpdir()+'/jin-tower-')
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const url=pathToFileURL(process.env.JIN_FILE||'dist/index.html').href
const errors=[]
async function check(width,height,level){
  const touch=width<900
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true})
  const label=width+'-'+level
  p.setDefaultTimeout(7500)
  p.on('pageerror',e=>{errors.push([label,e.message]);console.error(label,e.message)})
  const scene=p.locator('.tower .ci-stage canvas')
  const pixels=()=>scene.evaluate(can=>{
    const tmp=document.createElement('canvas')
    tmp.width=234;tmp.height=194
    const ctx=tmp.getContext('2d')
    ctx.drawImage(can,0,0,tmp.width,tmp.height)
    const data=new Uint32Array(ctx.getImageData(0,0,tmp.width,tmp.height).data.buffer)
    return [new Set(data).size,data.reduce((s,x)=>s+x,0)]
  })
  let start
  const snap=async name=>{
    await p.screenshot({path:dir+'/'+label+'-'+name+'.png'})
    const [colors,sum]=await pixels()
    assert(colors>225,label+' '+name+' blank canvas')
    if(name==='start')start=sum
    if(name==='done')assert.notEqual(sum,start,'unchanged canvas')
  }
  try{
    await p.goto(url+'#tower/'+level)
    await scene.waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForFunction(()=>document.querySelector('.tower .ci-stage canvas')?.dataset.count==='0')
    await snap('start')
    await playTower(p,level,{touch,snap})
    await p.locator('dialog[open] .jy-check').waitFor()
    await snap('quiz')
    await claim(p,'tower',level)
    if(level<5)assert.equal(await p.locator('.level-actions [data-ui=play]').getAttribute('data-l'),String(level+1))
    await snap('seal')
    console.log(label,'passed')
  }catch(e){
    const diagnostic=await p.locator('#stage').innerText({timeout:650}).catch(()=>'')
    const count=await scene.getAttribute('data-count',{timeout:650}).catch(()=>'')
    console.error(label,diagnostic.slice(0,310),'count',count)
    await p.screenshot({path:dir+'/'+label+'-error.png'})
    throw e
  }finally{await p.close()}
}
try{
  const filters=process.argv.slice(2)
  for(const [width,height] of [[360,640],[1366,768],[320,568],[740,360]]){
    for(const n of [1,2,3,4,5]){
      if(!filters.length||filters.includes(width+'/'+n)||filters.includes(String(n))||filters.includes(String(width)))await check(width,height,n)
    }
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
