import assert from "node:assert/strict"
import {chromium} from '../../.geo/node_modules/playwright-core/index.mjs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1024,height:640}})
p.on('pageerror',e=>console.log('ERROR',e.message))
p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,120))})
await p.goto('http://127.0.0.1:8000/?perfil=economico')
await p.waitForFunction(()=>window.ensayo?.().cuadros>65,null,{timeout:45000})
const inicial=await p.evaluate(()=>window.ensayo().celdas)
const costa=await p.evaluate(async()=>{
 const {actor,step}=await import('/control.js')
 const {cabeAuto}=await import('/espacio.js')
 const {cars}=await import('/cars.js')
 const entrar=(x,z)=>Object.assign(actor,{x,z,a:0})
 const pared=!!cabeAuto(-1721.52,1221.2,0,cars[0]),agua=!!cabeAuto(-1650,1000,0,cars[0])
 entrar(-1650,1062)
 for(let i=0;i<180;i++)step(1/60,1,0,false,true)
 const z=actor.z
 entrar(-2070,1260)
 return {z,pared,agua}
})
await p.waitForTimeout(2800)
const oeste=await p.evaluate(()=>window.ensayo().celdas)
await p.evaluate(async()=>Object.assign((await import('/control.js')).actor,{x:-1650,z:1136,a:1.27}))
await p.waitForTimeout(2700)
const regreso=await p.evaluate(()=>window.ensayo().celdas)
assert.ok(costa.z>1057.6&&costa.z<1058.3&&costa.agua&&costa.pared)
assert.ok(oeste.length<inicial.length)
assert.deepEqual(regreso.sort(),inicial.sort())
console.log({costa,inicial:inicial.length,oeste:oeste.length,regreso:regreso.length})
}finally{await b.close()}
