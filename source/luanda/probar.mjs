// Chrome instalado, playwright-core en .geo. No guarda datos del usuario.
import {chromium} from '../../.geo/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const navegador=await chromium.launch({channel:'chrome'})
const filtro=process.argv.slice(2)
const resultados=[]
try{
 for(const perfil of ['equilibrado','economico','alto','ultra','auto']){
  if(filtro.length&&!filtro.includes(perfil))continue
  const pagina=await navegador.newPage({viewport:{width:1024,height:640},deviceScaleFactor:1})
  const errores=[],avisos=[],celdas=new Set()
  pagina.on('pageerror',e=>errores.push(e.message))
  pagina.on('console',m=>{
   if(m.type()==='error')errores.push(m.text())
   if(m.type()==='warning'&&avisos.length<5)avisos.push(m.text().slice(0,140))
   if(m.text().includes('GL_INVALID_OPERATION')&&!errores.length)errores.push(m.text())
  })
  pagina.on('response',r=>{
   const ruta=new URL(r.url()).pathname
   if(r.status()>=400||/^\/(ciudad\/|vias.json|barrio.json)/.test(ruta))errores.push(ruta)
   if(ruta.startsWith('/luanda/celdas/'))celdas.add(ruta)
  })
  try{
   await pagina.goto('http://127.0.0.1:8000/?perfil='+perfil,{timeout:60000})
   await pagina.waitForFunction(()=>window.ensayo?.().cuadros>30,null,{timeout:70000})
   const estado=()=>pagina.evaluate(()=>({...window.ensayo(),ms:performance.now(),heap:performance.memory?.usedJSHeapSize}))
   const medir=async(ms)=>{
    const a=await estado()
    await pagina.waitForTimeout(ms)
    const b=await estado()
    return {fps:+(1000*(b.cuadros-a.cuadros)/(b.ms-a.ms)).toFixed(1),m:Math.hypot(b.x-a.x,b.z-a.z),fin:b}
   }
   const foto=nombre=>pagina.screenshot({path:'.geo/'+nombre+'.jpg',quality:92})
   const quieto=await medir(2500),q=quieto.fin
   assert.equal(q.perfil.elegido,perfil)
   assert.deepEqual([q.bna,q.mar,q.paseo],[1,1,0])
   assert.ok(q.celdas.length&&q.perdidas===0)
   let andando,auto
   if(perfil==='equilibrado'){
    await foto('rua05')
    await pagina.keyboard.down('w')
    andando=await medir(850)
    await pagina.keyboard.up('w')
    assert.ok(andando.m>.3&&!andando.fin.auto)
    await pagina.keyboard.press('e')
    await pagina.waitForTimeout(450)
    assert.equal((await estado()).auto,true)
    await pagina.keyboard.down('w')
    auto=await medir(3000)
    await pagina.keyboard.up('w')
    assert.ok(auto.m>4&&auto.fin.auto)
    await foto('auto05')
    await pagina.keyboard.down('Space')
    await pagina.waitForTimeout(1800)
    await pagina.keyboard.up('Space')
    await pagina.keyboard.press('v')
    await pagina.waitForTimeout(900)
    await foto('mar05')
    await pagina.click('#hora')
    await pagina.waitForTimeout(800)
    await foto('noite05')
   }
   const fin=await estado()
   assert.equal(fin.perdidas,0)
   assert.deepEqual(errores,[])
   const r={perfil,efectivo:q.perfil.efectivo,solicitudes:celdas.size,activas:q.celdas.length,
    fps:quieto.fps,triangulos:q.triangulos,heapMiB:Math.round(q.heap/1048576),dpr:q.dpr,
    aPie:andando?.m,metros:auto?.m,fpsAuto:auto?.fps,errores,avisos}
   resultados.push(r)
   console.log(JSON.stringify(r))
   await writeFile('.geo/resultados05'+filtro.join('-')+'.json',JSON.stringify(resultados,null,2))
  }finally{if(errores.length)console.error(errores.slice(0,3));await pagina.close()}
 }
}finally{await navegador.close()}
