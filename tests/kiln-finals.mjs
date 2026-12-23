import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'

// Shared by the local browser check and the project regression run.
export async function checkKilns(page,url,mobile=false,after){
  const expect=(condition,why)=>{if(!condition)throw Error(why)}
  const act=key=>page.click('[data-act="'+key+'"]')
  const phase=name=>page.waitForSelector('.kiln-finals[data-phase="'+name+'"]',{timeout:3500})
  const read=()=>page.evaluate(()=>document.querySelector('.kf-info').textContent)
  const pointer=async points=>{
    const rect=await page.evaluate(()=>document.querySelector('.kiln-finals canvas').getBoundingClientRect().toJSON())
    const coords=points.map(([x,y])=>[rect.left+x*rect.width/720,rect.top+y*rect.height/480])
    if(mobile){
      for(const [i,[x,y]] of coords.entries()){
        await page.cdp('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
      }
      await page.cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      await page.mouse.move(...coords[0])
      await page.mouse.down()
      for(const target of coords.slice(1))await page.mouse.move(...target)
      await page.mouse.up()
    }
  }
  const circle=(x,y,r,n)=>Array.from({length:n+1},(_,i)=>[x+r*Math.sin(i*Math.PI/16),y-r*Math.cos(i*Math.PI/16)])
  for(const id of ['iron/4','iron/5','glass/5','copper/5','bayi/5']){
    await page.goto(url+'#'+id)
    await page.waitForSelector('.kiln-finals[data-id="'+id.split('/')[0]+'"]')
    const info=await page.evaluate(()=>{
      const el=document.querySelector('.kiln-finals'),canvas=el.querySelector('canvas')
      const p=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
      let painted=0
      for(let j=3;j<p.length;j+=32)if(p[j])painted++
      const rect=canvas.getBoundingClientRect()
      return {painted,width:rect.width,visible:el.scrollHeight<=el.clientHeight+3&&el.scrollWidth<=el.clientWidth+3}
    })
    expect(info.painted>3000&&info.width>240&&info.visible,id+' layout '+JSON.stringify(info))
    if(id==='iron/4'){
      await act('fit');expect((await read()).includes('朝向'),'iron rotation feedback')
      await act('left');await pointer([[524,240],[420,240],[202,240]]);await act('fit')
      const angle=await page.evaluate(()=>{const {target,turn}=document.querySelector('.kiln-finals').dataset;return (+target-turn+4)%4})
      for(let i=0;i<angle;i++)await act('right')
      await pointer([[202,240],[360,240],[514,240]]);await act('fit')
    }else if(id==='iron/5'){
      for(let i=0;i<3;i++){
        await phase('pour')
        if(!i){
          const pos=await page.evaluate(()=>document.querySelector('[data-act="pour"]').getBoundingClientRect().toJSON())
          await page.mouse.move(pos.left+16,pos.top+15)
          await page.mouse.down()
          await page.waitForFunction(()=>+document.querySelector('.kiln-finals').dataset.fill>=.594)
          await page.mouse.up()
        }else await page.evaluate(()=>{for(let j=0;j<16;j++)document.querySelector('[data-act="step"]')?.click()})
        await phase('lift')
        await pointer([[302,210],[302,142],[302,91]])
        if(i<2)await act('close')
      }
    }else if(id==='glass/5'){
      await pointer(circle(520,182,130,29))
      expect((await read()).includes('偏大'),'glass overflow recovery')
      for(const n of [19,21,24])await pointer(circle(520,182,130,n))
    }else if(id==='copper/5'){
      for(const q of [[258,144],[433,135],[433,135],[503,268],[351,368],[351,368],[228,292]])await pointer([q])
      await phase('buff')
      await pointer(circle(360,232,147,36))
    }else{
      for(let i=0;i<6;i++){
        const oil=await page.evaluate(()=>document.querySelector('.kiln-finals').dataset.glaze==='oil')
        if(!i){
          await act(oil?'hair':'oil')
          expect((await read()).includes('试试'),'glaze mismatch feedback')
        }
        await pointer([[253,182],[280,239],[oil?495:173,410]])
      }
    }
    await phase('won')
    await page.waitForSelector('#sheet[open] .folio',{timeout:4000})
    const [project,level]=id.split('/')
    if(after)await after(page,project,Number(level))
    console.log(id,mobile?'touch':'mouse',info.painted)
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {chromium}=await import('playwright')
  const {claim}=await import('./claim.mjs')
  const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
  try{
    const url=pathToFileURL(resolve(process.argv[2]||'dist/index.html')).href
    for(const [width,height,mobile] of [[1366,768,false],[390,844,true],[667,375,true]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:mobile})
      page.setDefaultTimeout(6000)
      const session=await page.context().newCDPSession(page)
      page.cdp=(...args)=>session.send(...args)
      await checkKilns(page,url,mobile,claim)
      await page.close()
    }
  }finally{await browser.close()}
}
