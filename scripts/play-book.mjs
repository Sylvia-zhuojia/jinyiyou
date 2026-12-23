import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {games} from '../catalog.js'
import {albums} from '../festivals.js'
import {discover} from '../discover.js'
import {picks,groups} from '../picks-data.js'
const [, , dir,version]=process.argv
const all=[...games,...albums,...discover]
assert.equal(new Set(picks.map(x=>x.id)).size,all.length)
const audit=JSON.parse(fs.readFileSync(dir+'/audit.json'))
assert.equal(audit.sha256,createHash('sha256').update(fs.readFileSync('dist/index.html')).digest('hex'))
const url='https://sylvia-zhuojia.github.io/jinyiyou/?v='+version+'#'
const controls=[
  ['cart/3','四景车 · 出村、过弯、过坡','握稳后开启体感，轻轻左右倾斜转向。','左右转向，上下控制步速。'],
  ['cart/4','四景车 · 四脚八绳','从柱上金圈向下拉到车板白圈，每只脚两根。','左右换脚，空格牵绳，上键撤回。'],
  ['cart/5','四景车 · 四面合架','把绳心金钮拉到白线，松绳往上，紧绳往下。','左右换面，上收下放。联动会重开。'],
  ['vinegar/4','清徐老陈醋 · 冬捞冰','轻晃敲冰，冰开后把冰块拖进竹篓。','空格敲冰，方向键挑冰，空格收冰。'],
  ['drum/5','绛州鼓乐 · 自由敲','进入自由敲，点选音色后轻晃击鼓。','按各音色按钮标注的字母键。'],
  ['noodles/5','刀削面 · 一锅齐整','划出面叶，左右倾斜移锅。','右键走刀，上下调刀路，空格出刀，左右移锅。'],
  ['jinju/5','晋剧 · 双翎','第四、五关可倾斜舞翎，回正收势。','方向键或 WASD，两键组合扫向斜角，松键回中。'],
  ['lantern/4','横渠花灯 · 转花','左右倾斜转灯，合层时回正。','左右转灯，按住 Shift 微调。'],
  ['sx15106/5','河曲河灯会 · 引灯','上下倾斜引灯，灯入圈后回正。','上下调水路，入圈后松开。']
]
const heading=`# 晋艺游 · 体感与键盘

[挑一局](${url}picks) · [非遗画册](./index.html#folio) · [本地首页](./index.html)

建议在手机浏览器打开公网 HTTPS 版。支持体感的关卡在顶部显示手机图标。握稳手机点图标，允许感应后再轻晃或倾斜。再次点图标可关闭。转屏后先停一停，等姿态校准。普通局域网 HTTP、应用内浏览器和本地文件可能限制体感。触控和鼠标仍可使用。

| 点项目试玩 | 手机 | 电脑 |
|---|---|---|
${controls.map(([path,title,a,b])=>'| ['+title+']('+url+path+') | '+a+' | '+b+' |').join('\n')}

键盘以游戏画面获得焦点为准。网页弹窗打开时先完成问答或关闭弹窗。游戏中的联动规则、配色样稿、指定动作与合成节奏都是教学设计。资料来源和原型差异见每关的非遗手记。
`
fs.writeFileSync('晋艺游-体感与键盘.md',heading)
const shots=picks.map(({name,id,level,hook})=>{
  const game=all.find(x=>x.id===id)
  const path=id+'/'+level
  const file=dir+'/360-'+id+'-'+level+'.png'
  const src=fs.readFileSync(file).toString('base64')
  return {name,html:`<article><a href="${url+path}" target="_blank" rel="noopener"><img loading="lazy" width="360" height="640" alt="${game.label}第${level}关画面" src="data:image/png;base64,${src}"></a>
  <small>${game.city} · 第${level}关</small><h3>${game.label}</h3><p>${hook}</p>
  <footer><a href="./index.html#${path}">离线玩</a><a target="_blank" rel="noopener" href="${url+path}">在线玩 ↗</a></footer></article>`}
})
const out=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>晋艺游 · 38 款推荐关</title>
<style>*{box-sizing:border-box}body{margin:auto;max-width:1150px;background:#fafbf6;color:#153d37;font:16px/1.6 system-ui;padding:20px 4% 60px}a{color:inherit;text-decoration-color:#95ada4;text-underline-offset:5px}nav,footer{display:flex;gap:20px;flex-wrap:wrap}header{padding-bottom:22px;border-bottom:1px solid #99b7ab}h1,h2,h3{font-family:'Songti SC',serif}h1{margin:0}small{color:#805027}h2{margin:34px 0 14px}h3{font-size:19px;line-height:1.4;margin:3px 0}p{margin:6px 0 14px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(192px,100%),1fr));gap:28px 22px}article{display:flex;flex-direction:column}img{width:100%;height:auto;display:block;margin:0 auto 12px}footer{margin-top:auto;justify-content:space-between;font-weight:600}article p{font-size:15px;color:#435854}article{border-bottom:1px solid #c0cfc7;padding-bottom:16px}</style>
<header><small>晋艺游　·　${version}</small><h1>38 款推荐关</h1><p>点击实拍进入在线游戏。解压交付包后也可选择离线玩。图片取自 360 × 640 模拟触屏，部分游戏的起始局面会变化。</p>
<nav>${groups.map(([name],i)=>`<a href="#g${i}">${name}</a>`).join('')}</nav></header>
${groups.map(([name],i)=>`<h2 id="g${i}">${name}</h2><section>${shots.filter(x=>x.name===name).map(x=>x.html).join('')}</section>`).join('')}</html>`
fs.writeFileSync('晋艺游-38款推荐关.html',out)
console.log(shots.length,Buffer.byteLength(out))
