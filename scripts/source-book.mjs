import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {registryNote} from '../registry.js'
import {reviews} from '../reviews.js'
import {games} from '../catalog.js'
import {discover} from '../discover.js'
import {albums} from '../festivals.js'
import {questionFor} from '../rounds.js'
const dir=process.argv[2]
const audit=JSON.parse(readFileSync(join(dir,'audit.json')))
assert.equal(audit.sha256,createHash('sha256').update(readFileSync('dist/index.html')).digest('hex'))
const selected=[...games,...discover,...albums].sort((a,b)=>a.city.localeCompare(b.city,'zh-CN'))
assert.deepEqual(Object.keys(reviews).sort(),selected.map(g=>g.id).sort())
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const urls=new Set()
function cite(url,source){
 assert(source&&/^https?:$/.test(new URL(url).protocol))
 urls.add(url)
 return `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(source)} ↗</a>`
}
const sections=selected.map((g,i)=>{
 const {id,label,city}=g
 const r=reviews[id]
 for(const key of ['look','limit','basis','source','url'])assert(r[key]?.trim(),id+' '+key)
 const shots=[1,2,3,4,5].map(n=>{
   const route=id+'/'+n
   const row=audit.reports.find(v=>v.width===360&&v.route===route)
   assert(row?.checked.includes('reference')&&!row.errors.length,route)
   const pic=readFileSync(join(dir,'360-'+id+'-'+n+'.png')).toString('base64')
   return `<figure><img loading="lazy" alt="${label}第${n}关" width="360" height="640" src="data:image/png;base64,${pic}"><figcaption><b>第${n}关</b>　${esc(questionFor(g,n)[3])}</figcaption></figure>`
 }).join('')
 return `<article id="${id}"><h2><small>${String(i+1).padStart(2,'0')}　${city}</small> ${label}</h2>
 ${registryNote(id)}<p>${esc(r.look)}</p><div class="shots">${shots}</div><p><b>实物与文献</b>　${esc(r.basis)}</p><p><b>游戏取舍</b>　${esc(r.limit)}</p><footer>${cite(r.url,r.source)}${r.extraUrl?cite(r.extraUrl,r.extraSource):''}<a href="#top">返回索引 ↑</a></footer></article>`
}).join('')
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>晋艺游 · 非遗原型对照册</title>
<style>
*{box-sizing:border-box}body{max-width:1400px;margin:0 auto;padding:20px 3%;background:#fffef8;color:#263b35;font:16px/1.7 Georgia,"Songti SC",serif}
h1,h2,b{color:#11564e}h1{line-height:1.3}small{color:#825127;font-size:16px}
.heritage-record{display:flex;flex-wrap:wrap;gap:6px 18px;padding:10px 0;border-block:1px solid #e0dfd0;font-size:15px}
nav,footer{display:flex;flex-wrap:wrap;gap:6px 18px}nav a{min-width:126px}
a{color:#1d6357;text-underline-offset:4px;padding:5px 0}article{padding:18px 0 28px;border-top:1px solid #ad986d;margin-top:25px}
.shots{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}img{width:100%;height:auto;display:block}figure{margin:0}figcaption{margin-top:8px;font-size:14px}footer a:last-child{margin-left:auto}
@media(max-width:900px){.shots{grid-template-columns:repeat(3,1fr)}}@media(max-width:620px){.shots{grid-template-columns:repeat(2,1fr);gap:9px}}@media print{article{break-before:page}a{font-size:12px}}
</style><main id="top"><h1>晋艺游 · 非遗原型对照册</h1><p>山西十一市　·　${selected.length} 项体验　·　${urls.size} 条参考链接　·　2026 年 12 月 17 日</p>
<p>下图为游戏在 360 × 640 模拟触屏视口下的关卡开场，配文取自答题解析。名录公布时间指入选批次，不能据此推断项目起源。地市仅作导览。实物照片、演出录像和档案请看各项所附原文。不同地区、作品与传承人的细节会有差异，资料覆盖范围见各项说明。</p>
<nav>${selected.map(g=>`<a href="#${g.id}">${g.label}</a>`).join('')}</nav>${sections}</main></html>`
writeFileSync('晋艺游-非遗原型对照册.html',html)
console.log(selected.length,urls.size,Buffer.byteLength(html))
