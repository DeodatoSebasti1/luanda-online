// node source/prueba_perfiles_graficos.mjs
// Verifica os 4 perfis gráficos (Económico, Equilibrado, Alto, Ultra), a deteção por GPU/CPU/RAM e a aplicação ao estado R.
import assert from 'node:assert/strict'
import {PERFILES,detectarPerfil,aplicarPerfil,perfilActivo,R,radioCopas} from '../dist/nivelGrafico.js'

// Os quatro perfis obrigatórios existem e diferenciam efectivamente DPR, espelhos, raios, sombras e distâncias.
assert.deepEqual(Object.keys(PERFILES),['economico','equilibrado','alto','ultra'])
const orden=['economico','equilibrado','alto','ultra'].map(k=>PERFILES[k])
for(let i=1;i<orden.length;i++){
 assert.ok(orden[i].dpr>orden[i-1].dpr,'DPR crescente por perfil')
 assert.ok(orden[i].espejos>orden[i-1].espejos,'Espelhos crescentes por perfil')
 assert.ok(orden[i].cargar>orden[i-1].cargar,'Distância de carregamento crescente')
 assert.ok(orden[i].medio>orden[i-1].medio,'Distância média crescente')
 assert.ok(orden[i].fino>orden[i-1].fino,'Distância fina crescente')
 assert.ok(orden[i].sombraAutos>orden[i-1].sombraAutos,'Alcance de sombra de actores crescente')
 assert.ok(orden[i].cuboMs<orden[i-1].cuboMs,'Cadência do cubemap mais rápida em perfis altos')
}
assert.equal(PERFILES.economico.rayos,0)
assert.equal(PERFILES.equilibrado.rayos,0)
assert.equal(PERFILES.alto.rayos,1)
assert.equal(PERFILES.ultra.rayos,2)

// Deteção de capacidade não depende exclusivamente da RAM.
assert.equal(detectarPerfil({gpu:'SwiftShader',memoria:16,nucleos:8,esMovil:false}),'economico')
assert.equal(detectarPerfil({gpu:'Adreno (TM) 610',memoria:8,nucleos:8,esMovil:true}),'economico')
assert.equal(detectarPerfil({gpu:'Apple GPU',memoria:4,nucleos:4,esMovil:true}),'economico')
assert.equal(detectarPerfil({gpu:'Adreno (TM) 730',memoria:8,nucleos:8,esMovil:true}),'equilibrado')
assert.equal(detectarPerfil({gpu:'ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)',memoria:8,nucleos:8,esMovil:false}),'equilibrado')
assert.equal(detectarPerfil({gpu:'ANGLE (Apple, ANGLE Metal Renderer: Apple M2 Pro, Unspecified Version)',memoria:16,nucleos:10,esMovil:false}),'alto')
assert.equal(detectarPerfil({gpu:'NVIDIA GeForce RTX 4080',memoria:16,nucleos:16,esMovil:false}),'ultra')
assert.equal(detectarPerfil({gpu:'ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Max, Unspecified Version)',memoria:32,nucleos:10,esMovil:false}),'ultra')

// Aplicação manual e persistência em armazenamento simulado.
const mem=new Map(),almacen={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)}
assert.equal(aplicarPerfil('economico',almacen),'economico')
assert.equal(R.dpr,1);assert.equal(R.espejos,0);assert.equal(R.rayos,0);assert.equal(R.cargar,420);assert.equal(radioCopas.value,170)
assert.equal(mem.get('luanda.perfil'),'economico')
assert.deepEqual(perfilActivo(),{elegido:'economico',efectivo:'economico'})

assert.equal(aplicarPerfil('equilibrado',almacen),'equilibrado')
assert.equal(R.dpr,1.25);assert.equal(R.cargar,600);assert.equal(R.medio,360);assert.equal(R.fino,150)

assert.equal(aplicarPerfil('ultra',almacen),'ultra')
assert.equal(R.dpr,2);assert.equal(R.espejos,26);assert.equal(R.rayos,2);assert.equal(R.cargar,1500)

console.log('Perfis gráficos (Económico, Equilibrado, Alto, Ultra) e deteção de capacidade verificados.')
