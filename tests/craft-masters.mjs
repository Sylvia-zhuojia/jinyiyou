import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdtempSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {questionFor} from '../rounds.js'
import {craftLessons} from '../craft-masters.js'

const folder=mkdtempSync(join(tmpdir(),'craft-masters-'))
const html=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
console.log(folder)
const polar=(a,r)=>[300+r*Math.sin(a*Math.PI/180),250-r*Math.cos(a*Math.PI/180)]
async function suite(width,height){
  const touch=width<1000
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true,reducedMotion:'reduce'})
  const cdp=await page.context().newCDPSession(page)
  page.setDefaultTimeout(3500)
  page.on('pageerror',err=>errors.push([width,err.message]))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push([width,r.url()])})
  const get=s=>page.locator(s)
  const click=loc=>touch?loc.tap():loc.click()
  const tool=i=>click(get(`[data-tool="${i}"]`))
  const note=()=>get('.cm-note').innerText()
  const read=(id,level)=>page.evaluate(([i,l])=>!!JSON.parse(localStorage.getItem('jinyou-marks'))?.[i]?.levels?.[l],[id,level])
  const world=get('.cm-world')
  let map
  async function gesture(points,hold=0){
    const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
    for(let i=0;i<points.length;i++){
      const [u,v]=points[i],x=map.e+u*map.a,y=map.f+v*map.d
      if(touch)await send(i?'touchMove':'touchStart',x,y)
      else{
        await page.mouse.move(x,y)
        if(!i)await page.mouse.down()
      }
    }
    if(hold)await page.waitForTimeout(hold)
    if(touch)await send('touchEnd')
    else await page.mouse.up()
  }
  const drag=(from,to)=>gesture([from,[(from[0]+to[0])/2,(from[1]+to[1])/2],to])
  async function solve(id,l){
    if(id==='lacquer'&&l===4){
      await gesture([[150,144],[440,144],[203,144],[450,144]])
      assert.equal(await get('.cm-stage output').innerText(),'0 / 6')
      for(const [x,y] of [[150,144],[112,193],[150,244]]){
        for(let i=0;i<2;i++)await drag([x,y],[600-x,y])
      }
      assert.equal(await get('.cm-live > *').count(),0)
    }else if(id==='embroidery'&&l===4){
      await gesture([[118,430],[482,430]])
      for(let i=0;i<12;i++){
        const [x,y]=polar(i*60+(i<6?30:0),i<6?103:82)
        await drag([i<6?118:300,430],[x,y-70])
      }
      await drag([482,430],[300,180])
    }else if(id==='lantern'&&l===4){
      if(width===320)await tool(1)
      for(const [a,b,r] of width===320?[[-60,45,161],[171,0,115],[-10,90,74]]:[[108,0,161],[-61,215,115],[70,128,74]]){
        await drag(polar(a,r),polar(b,r))
      }
    }else if(id==='dough'&&l===5){
      await gesture(Array.from({length:25},(_,i)=>{const [x,y]=polar(i*15,140);return [x,y+52]}))
      const ears=[[[235,207],[158,51]],[[365,207],[442,51]]]
      for(const [a,b] of ears)await drag(a,b)
      for(const [a,b] of ears)await drag(b,a)
      await drag([252,459],[232,302])
      if(width===320){await tool(1);await tool(2)}
      await drag([348,459],[368,302])
    }else if(id==='lacquer'||id==='blackglaze'){
      const trace=get('.cm-trace')
      for(let n=0;n<6;n++){
        const path=await trace.evaluate(el=>{
          const len=el.getTotalLength(),count=Math.ceil(len/15)
          return Array.from({length:count+1},(_,i)=>{const p=el.getPointAtLength(len*i/count);return [p.x,p.y]})
        })
        if(id==='blackglaze')await tool(n>=1&&n<=3?1:0)
        await gesture(path)
        assert.equal(await get('.cm-stage output').innerText(),(n+1)+' / 6',await note())
      }
    }else if(id==='tiger'&&l===4||id==='embroidery'){
      if(width===320)await click(get('.cm-tools button:last-child'))
      for(let k=0;k<(id==='tiger'?8:18);k++){
        if(width===320&&k%3===0)await tool(k%2+1)
        const [from,to]=await get('.cm-live').evaluate(el=>[...el.querySelectorAll('ellipse')].filter((_,i)=>i===0||i===3).map(e=>[+e.getAttribute('cx'),+e.getAttribute('cy')]))
        await drag(from,to)
      }
    }else if(id==='tiger'){
      const coords=[[147,92],[177,230],[196,297],[300,365],[453,92],[423,230],[404,297]]
      for(const [i,n] of [6,0,3,5,2,4,1].entries()){
        const [x,y]=coords[n]
        await drag([56+81*i,423],[313+x*.48,52+y*.48])
      }
    }else if(id==='luchou'&&l===4){
      const slots=[2,5,3,0,6,4,1]
      for(let i=0;i<7;i++){
        const k=slots.indexOf(i)
        if(i===k)continue
        await drag([66+78*i,420],[66+78*k,420])
        slots[k]=slots[i];slots[i]=i
      }
    }else if(id==='luchou'){
      if(width===320)await tool(1)
      await drag([64,261],[536,261])
      assert.match(await note(),/调整/)
      const lifts=width===320?[[0,4],[1,3],[2],[1,3],[0,4]]:[[2],[1,3],[0,4],[1,3],[2]]
      for(const [j,pick] of lifts.entries()){
        for(const i of pick)await gesture([[124+88*i,171]])
        await drag([j%2?536:64,261],[j%2?64:536,261])
      }
    }else if(id==='dough'){
      for(let i=0;i<8;i++){
        await tool(i%2)
        await drag([300,250],polar(i*45,i%2?147:202))
      }
      await gesture([[300,250]],750)
    }else if(id==='liuli'&&l===4){
      const design=await world.getAttribute('data-glaze')
      for(const [i,c] of design.split(',').map(Number).entries()){
        await tool(c)
        await gesture([75,165].map(d=>polar(i*45,d)))
      }
      await tool(2);await gesture([[300,250]])
    }else if(id==='liuli'){
      for(const [k,i] of [3,0,4,2,1].entries()){
        const from=[88+106*k,402]
        if([3,0,2].includes(i))await gesture([from])
        await drag(from,[88+106*i,172])
      }
    }else if(id==='lantern'){
      await gesture([[267,235]])
      assert.equal(await get('.cm-stage output').innerText(),'0 / 8')
      for(const [i,x] of [175,267,333,425].entries())await drag([x,235],[[111,233,367,489][i],235])
      for(let i=0;i<3;i++)await drag([232+i*68,112],[232+i*68,356])
      await gesture([[300,235]])
    }
  }
  for(const [id,rows] of Object.entries(craftLessons))for(const value of Object.keys(rows)){
    const level=+value,key=`${width}-${id}-${level}`
    if(process.env.CRAFT_FILTER&&!key.includes(process.env.CRAFT_FILTER))continue
    const shot=name=>page.screenshot({path:join(folder,key+'-'+name+'.png')})
    try{
      await page.goto(html.href+'#'+id+'/'+level)
      await get(`.cm-stage[data-art="${id}"][data-lesson="${level}"]`).waitFor()
      await page.evaluate(()=>document.fonts.ready)
      await shot('start')
      map=await world.evaluate(el=>{const {a,d,e,f}=el.getScreenCTM();return {a,d,e,f}})
      assert(await page.evaluate(()=>[...document.querySelectorAll('.cm-tools button,.cm-stage aside p,.cm-stage header')].every(el=>{
        const r=el.getBoundingClientRect()
        return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.top>=0
      })),'stage cropped')
      await solve(id,level)
      assert.equal(await get('.cm-finished').count(),1,await note())
      assert.match(await note(),/完成/)
      if(id==='tiger'||id==='embroidery')await page.waitForFunction(()=>document.querySelector('.cm-body').style.opacity==='0'||!document.querySelector('.folk-relief'))
      await shot('done')
      const quiz=get('dialog[open] .jy-check')
      await quiz.waitFor()
      const [q,correct,other]=questionFor({id},level)
      assert.equal(await quiz.locator('strong').textContent(),q)
      await click(quiz.getByRole('button',{name:other,exact:true}))
      assert.equal(await read(id,level),false)
      await click(quiz.getByRole('button',{name:correct,exact:true}))
      await get('dialog[open] .press-seal').waitFor()
      assert.equal(await read(id,level),true)
      console.log('PASS',key)
    }catch(err){
      await shot('error')
      errors.push([key,err.message.slice(0,220)])
      console.log('FAIL',errors.at(-1))
    }
  }
  await page.close()
}
try{
  await Promise.all([[1366,768],[320,568],[720,360]].map(([w,h])=>suite(w,h)))
}finally{await browser.close()}
assert.deepEqual(errors,[])
