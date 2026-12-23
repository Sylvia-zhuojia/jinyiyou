import assert from 'node:assert/strict'

const board='.tower .ci-stage canvas'
export async function playTower(p,level,{touch,snap}){
  const scene=p.locator(board)
  const cdp=touch?await p.context().newCDPSession(p):null
  const control=key=>p.locator('.tower [data-op="'+key+'"]')
  const idle=async expected=>{
    await p.waitForFunction(([sel,n])=>{
      const state=document.querySelector(sel)?.dataset
      return state&&state.busy!=='1'&&state.count!==undefined&&(n==null||Number(state.count)===n)
    },[board,expected])
  }
  const press=async (key,n=1)=>{
    for(let i=0;i<n;i++){
      await idle()
      const btn=control(key)
      if(touch)await btn.tap()
      else await btn.click()
    }
    await idle()
  }
  const point=async index=>{
    await idle()
    const points=JSON.parse(await scene.getAttribute('data-points'))
    const [x,y]=points[index]
    assert(await scene.evaluate((el,[x,y])=>document.elementFromPoint(x,y)===el,[x,y]),'point '+index+' blocked at '+x+','+y)
    return {x,y}
  }
  const dot=async i=>{
    const {x,y}=await point(i)
    if(touch)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
    await idle()
  }
  const drag=async (a,b)=>{
    const start=await point(a),end=await point(b)
    if(touch){
      for(let i=0;i<=6;i++){
        const t=i/6
        const pt={x:start.x*(1-t)+end.x*t,y:start.y*(1-t)+end.y*t}
        await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pt]})
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      await p.mouse.move(start.x,start.y)
      await p.mouse.down()
      await p.mouse.move(end.x,end.y,{steps:7})
      await p.mouse.up()
    }
    await idle()
  }
  const screen=async label=>{
    await idle()
    const blocked=await p.locator('.tower button:visible,.jy-nav button:visible').evaluateAll(items=>items.filter(el=>{
      const b=el.getBoundingClientRect()
      return b.x< -1||b.y< -1||b.right>innerWidth+1||b.bottom>innerHeight+1||
        !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
    }).map(el=>el.outerHTML.slice(0,95)))
    assert.deepEqual(blocked,[])
    await snap(label)
  }
  const mistake=async action=>{
    await action()
    await idle(0)
    assert.equal(await p.locator('.jy-check').count(),0)
    await screen('mistake')
  }
  await idle(0)
  if(level===1){
    await press('plot')
    await p.locator('.jy-guide[data-step="1"]').waitFor()
    await screen('plot')
    await mistake(()=>dot(12))
    for(const [i,n] of [0,4,20,24].entries()){
      await dot(n)
      await idle(i+1)
    }
  }else if(level===2){
    await mistake(()=>press('drop'))
    for(let i=0;i<4;i++){
      await press('turn',[1,3,2,1][i])
      await press('height',[0,1,2,1][i])
      await press('drop')
      await idle(i+1)
    }
  }else if(level===3){
    await mistake(()=>drag(0,2))
    await drag(0,3)
    await idle(1)
    await dot(1)
    await dot(2)
    await idle(2)
    await press('axis')
    await screen('axis')
    await drag(0,1)
    await idle(3)
    await dot(3)
    await dot(2)
    await idle(4)
  }else if(level===4){
    for(let i=0;i<3;i++){
      await press('measure')
      if(i===0)await mistake(()=>press('drop'))
      for(const [op,target] of [['span',[228,280,256][i]],['gauge',[22,30,24][i]]]){
        const value=async()=>(await control(op).innerText()).includes(String(target))
        for(let n=0;n<3&&!await value();n++)await press(op)
        assert(await value(),op+' '+target)
      }
      await press('turn',[1,0,1][i])
      await screen('beam'+i)
      await press('drop')
      await idle(i+1)
    }
  }else{
    await mistake(()=>dot(1))
    for(const [i,n] of [0,6,3,9,1,7,4,10,2,8,5,11].entries()){
      if(i===4){
        await press('length')
        await screen('slope')
      }
      await dot(n)
      await idle(i+1)
    }
    await screen('verify')
    await press('shorten')
    assert.equal(await control('close').count(),0)
    for(let i=0;i<2;i++){
      await press('hint')
      const text=await p.locator('.tower .ci-note').innerText()
      assert.match(text,/伸出|缩入/)
      await press(text.includes('伸出')?'extend':'shorten')
      await press(text.includes('伸出')?'shorten':'extend',2)
    }
    await press('close')
    await press('inspect')
    assert.equal(await control('finish').count(),0)
    await screen('inspect')
    await press('inspect')
  }
  await screen('done')
  assert.equal(await p.locator('.jy-check').count(),0)
  if(cdp)await cdp.detach()
  await press('finish')
}
