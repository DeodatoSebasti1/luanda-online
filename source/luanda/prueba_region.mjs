import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {ciudad,crearRegion,adaptaciones,modelos} from './region.js'
const leer=nombre=>readFileSync(new URL(nombre,import.meta.url))
const region=crearRegion(...['cotas','costa','puntos'].map(n=>JSON.parse(leer(n+'.json'))))
let n=0,casas=0,senales=0,arboles=0,mar=0,menor=Infinity,mayor=0
for(let i=-9;i<=-4;i++)for(let j=3;j<=8;j++){
 if(!region.contiene(i,j))continue
 const id=i+'_'+j
 const d=region.abrir(JSON.parse(gunzipSync(leer('celdas/'+id+'.bin'))),id)
 assert.deepEqual(region.lotes(null,d,2),d[1])
 for(const [tipo,p] of d[2])if(tipo===3){
  mar++
  for(const [x,z] of p)assert.equal(region.altura(x,z),0)
 }
 for(const p of [...d[0].map(v=>v[3]),...d[1].map(q=>q[3]),...d[4],...d[2].filter(v=>v[0]!==3).map(v=>v[1])]){
  for(let k=0;k<p.length;k++){
   const [x,z]=p[k],[u,v]=p[(k+1)%p.length]
   function comprobar(t){
    const X=x+(u-x)*t,Z=z+(v-z)*t
    assert.ok(Z>region.orilla(X))
    const y=region.altura(X,Z)
    assert.ok(Number.isFinite(y)&&y>=0)
    menor=Math.min(menor,y);mayor=Math.max(mayor,y)
   }
   comprobar(0)
   if(d[1].some(q=>q[3]===p)||k<p.length-1)
    for(let t=1;t<Math.hypot(u-x,v-z);t++)comprobar(t/Math.hypot(u-x,v-z))
  }
 }
 for(const [x,z] of d[3])assert.ok(z>region.orilla(x))
 if(d.ids.includes(37013316)){
  adaptaciones.set(37013316,{pisos:4})
  assert.equal(region.lotes(null,d,1).find(q=>q[0]===37013316)[1],4)
  modelos.set(37013316,()=>true)
  assert.equal(region.lotes(null,d,2).length,d[1].length-1)
  modelos.clear();adaptaciones.clear()
 }
 casas+=d[1].length;arboles+=d[3].length;senales+=d[5].length;n++
}
assert.deepEqual([n,casas,mar],[16,150,7])
assert.ok(ciudad.flota.every(q=>ciudad.catalogo.includes(q.modelo)))
console.log({n,casas,mar,arboles,senales,menor,mayor})
