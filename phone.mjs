import os from 'node:os'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import QRCode from 'qrcode'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
const here=path.dirname(fileURLToPath(import.meta.url))
if(process.argv.includes('--detach')){
  const child=spawn(process.execPath,[fileURLToPath(import.meta.url)],{cwd:here,stdio:'ignore',detached:true})
  child.unref()
  console.log('静态游戏进程', child.pid)
}else{
  const file=fs.readFileSync(path.join(here,'dist/index.html'))
  const ip=Object.values(os.networkInterfaces()).flat().find(a=>!a.internal&&a.family==='IPv4'&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))?.address
  if(!ip)throw new Error('尚未连接局域网')
  http.createServer((req,res)=>{
    if(!['/','/index.html'].includes(req.url)||!['HEAD','GET'].includes(req.method))return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':file.length})
    res.end(req.method==='GET'?file:undefined)
  }).listen(4197,ip,async()=>{
    const url='http://'+ip+':4197/'
    await QRCode.toFile(path.join(here,'晋艺游局域网扫码.png'),url,{width:240,margin:3,color:{dark:'#133c36'}})
    console.log('同一局域网打开 '+url+'，按 Ctrl+C 结束')
  })
}
