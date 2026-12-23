import {questionFor} from '../rounds.js'
import assert from 'node:assert/strict'

export async function claim(p,id,level){
  const [q,yes,no,explanation]=questionFor({id},level)
  const check=p.locator('dialog[open] .jy-check')
  const record=()=>p.evaluate(([id,level])=>JSON.parse(localStorage.getItem('jinyou-marks'))?.[id]?.levels?.[level],[id,level])
  await check.waitFor()
  const before=await record()
  assert.equal(await check.locator('strong').textContent(),q)
  assert.equal(await p.locator('.level-proof').count(),0)
  await check.getByRole('button',{name:no,exact:true}).click()
  assert.equal(await p.locator('.level-proof').count(),0)
  assert.equal(await check.locator('button:disabled').count(),1)
  assert.ok((await check.locator('p').textContent()).includes(explanation))
  assert.deepEqual(await record(),before)
  await check.getByRole('button',{name:yes,exact:true}).click()
  await p.locator('dialog[open] .level-proof').waitFor()
  assert.equal(await check.count(),0)
  assert.ok(await record())
  assert.equal(await p.locator('.press-seal').count(),before?0:1)
  assert.ok((await p.locator('.proof-note').innerText()).includes(explanation))
  const button=p.locator(level===5?'.level-actions [data-ui=home]':'.level-actions [data-ui=play]')
  assert.ok(await button.evaluate(el=>{
    const b=el.getBoundingClientRect()
    return b.y>=0&&b.bottom<=innerHeight&&b.x>=0&&b.right<=innerWidth&&el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
  }),id+'/'+level+' action clipped')
}
