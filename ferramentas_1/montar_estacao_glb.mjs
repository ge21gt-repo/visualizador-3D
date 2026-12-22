// Estação: FBX convertido -> GLB leve. Metros, centro no meio da planta, base em y=0.
// glTF z = leste do modelo (x do FBX), x = norte do modelo (y do FBX), y = altura.
import {NodeIO} from "@gltf-transform/core";import {ALL_EXTENSIONS} from "@gltf-transform/extensions";
import {dedup,weld,prune,meshopt} from "@gltf-transform/functions";import {MeshoptEncoder} from "meshoptimizer";import sharp from "sharp";
const [,,ent,sai]=process.argv;const S="../src/";await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({"meshopt.encoder":MeshoptEncoder});
const d=await io.read(ent),r=d.getRoot();
const esc=[72.32339,100.9258,122.3725]; // escala do PDF (Unity)
const ps=r.listMeshes().flatMap(m=>m.listPrimitives());
const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];const pos=new Set(ps.map(p=>p.getAttribute("POSITION"))),nor=new Set(ps.map(p=>p.getAttribute("NORMAL")));
for(const a of pos){const lo=a.getMin([]),hi=a.getMax([]);for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],lo[i]*esc[i]);mx[i]=Math.max(mx[i],hi[i]*esc[i])}}
const c=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,mn[2]];console.log("tamanho m",mx.map((v,i)=>(v-mn[i]).toFixed(1)),"pivo->centro",c);
for(const a of pos){const v=[];for(let i=0;i<a.getCount();i++){a.getElement(i,v);const[x,y,z]=v.map((q,k)=>q*esc[k]-c[k]);a.setElement(i,[y,z,x])}}
for(const a of nor){const v=[];for(let i=0;i<a.getCount();i++){a.getElement(i,v);const n=[v[1]/esc[1],v[2]/esc[2],v[0]/esc[0]],l=Math.hypot(...n)||1;a.setElement(i,n.map(q=>q/l))}}
for(const n of r.listNodes())n.setTranslation([0,0,0]).setRotation([0,0,0,1]).setScale([1,1,1]);
const L=1024,tex=(nome,b)=>d.createTexture(nome).setImage(b).setMimeType("image/jpeg");
const jpg=(f,q=85)=>sharp(S+f).resize(L,L).removeAlpha().jpeg({quality:q}).toBuffer();
const cinza=f=>sharp(S+f).resize(L,L).greyscale().raw().toBuffer();
const orm=async p=>{const g=await cinza(p+"_Roughness.png"),m=await cinza(p+"_Metallic.png"),o=Buffer.alloc(L*L*3);for(let i=0;i<L*L;i++){o[i*3]=255;o[i*3+1]=g[i];o[i*3+2]=m[i]}return sharp(o,{raw:{width:L,height:L,channels:3}}).jpeg({quality:85}).toBuffer()};
for(const m of r.listMaterials()){const n=m.getName();m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setEmissiveTexture(null).setOcclusionTexture(null).setBaseColorFactor([1,1,1,1]);
 const p=n.startsWith("Train")?"Train_Material":n.startsWith("Trim")?"Trim_Material":null;
 if(p){m.setBaseColorTexture(tex(p+"_cor",await jpg(p+"_BaseColor.png"))).setNormalTexture(tex(p+"_nor",await jpg(p+"_Normal.png",90))).setMetallicRoughnessTexture(tex(p+"_mr",await orm(p))).setMetallicFactor(1).setRoughnessFactor(1)}
 else if(n.startsWith("Light"))m.setBaseColorFactor([1,.96,.85,1]).setEmissiveFactor([.6,.57,.48]).setMetallicFactor(0).setRoughnessFactor(.6);
 else m.setBaseColorFactor([.55,.7,.75,.35]).setAlphaMode("BLEND").setMetallicFactor(0).setRoughnessFactor(.1)}
// Suavização das texturas de longe (sem isso o telhado cintila).
for(const m of r.listMaterials())for(const i of [m.getBaseColorTextureInfo(),m.getNormalTextureInfo(),m.getMetallicRoughnessTextureInfo()])i?.setMinFilter(9987).setMagFilter(9729);
await d.transform(dedup(),weld(),prune(),meshopt({encoder:MeshoptEncoder,level:"medium"}));
await io.write(sai,d);
