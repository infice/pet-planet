// Strand fur in one extra draw call: the body is repeated in thin layers, a hash on the UV map cuts each layer into round hairs.
// Method and shader adapted from "fur.js", maew-yipeng (https://github.com/phoneBooth-project/maew-yipeng)
// Copyright (c) 2026 PhoneBooth-project, MIT License. Permission is hereby granted, free of charge, to any person obtaining a copy of this
// software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
// rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
// Software is furnished to do so, subject to the following conditions: the above copyright notice and this permission notice shall be included
// in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
import{Color,Vector3,Vector4,FrontSide,InstancedBufferAttribute,InstancedBufferGeometry,Mesh,SkinnedMesh}from'three'
const PLACE=`#include <begin_vertex>
{float tq=exp(-dot(position-furTouch.xyz,position-furTouch.xyz)/(furTouch.w*furTouch.w)),len=_fur*furLength*(1.-.5*tq);   // hair lies down under a fingervShell=shell;vFur=_fur;vOpen=_open;
 transformed+=normal*len*(.55*shell-.20*shell*shell)+_flow*len*(.55*shell+.60*shell*shell)+(furWind+furDrag*tq)*len*shell*shell;}`
const STRANDS=`#include <map_fragment>
{if(vFur<.00025)discard;
 float cells=length(fwidth(vMapUv))*furDensity*1.5,k=exp2(ceil(max(0.,log2(max(cells,1e-5)))));   // far away hairs double in size instead of flickering
 vec2 g=vMapUv*furDensity/k;g+=.42*sin(g.yx*.71+vec2(0.,2.1))+.23*sin(g.yx*2.17+vec2(1.3,.4));
 vec2 c=floor(g),f=fract(g)-.5;float a=furHash(c),b=furHash(c+19.7),d=furHash(c+71.3),reach=.60+.40*a,t=vShell/reach;if(t>1.)discard;
 float edge=length(f-(vec2(b,d)-.5)*.42)-mix(.66,.14,t*t);
 if(edge>0.)discard;
 vec3 root=mix(vec3(.95,.89,.83),vec3(1.),sqrt(vShell));
 diffuseColor.rgb=mix(diffuseColor.rgb,furRoot.rgb,furRoot.a*(1.-smoothstep(.15,.62,vShell)));      // coats with pale roots
 diffuseColor.rgb*=root*mix(.92,1.05,d)*mix(vec3(.78,.62,.54),vec3(1.),smoothstep(.35,.85,vOpen));}`
const GLOW=`{float e=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.6);
 outgoingLight+=diffuseColor.rgb*furGlow*e*vShell*furRim*smoothstep(.6,.95,vOpen);}
#include <opaque_fragment>`
const height=i=>{let v=0;for(let h=.5;i;i>>=1,h/=2)if(i&1)v+=h;return 1-v}
/** Adds the coat to every mesh with hair data (body and eyelids); works with a skeleton and with morph shapes. Returns {meshes,uniforms,layers(n)}. */
export function furCoat(model,{layers=24,density=720,length=1,rim=.8,glow=0xffd9a0}={}){
 const list=[];model.traverse(o=>{if(o.isMesh&&o.geometry.attributes._fur)list.push(o)});if(!list.length)return null
 const all={furLength:{value:length},furRim:{value:rim},furGlow:{value:new Color(glow)},furWind:{value:new Vector3()},furTouch:{value:new Vector4(0,-9,0,.03)},furDrag:{value:new Vector3()},furRoot:{value:new Vector4(1,1,1,0)}},meshes=[]
 for(const body of list){
  const src=body.geometry,geo=new InstancedBufferGeometry();geo.setIndex(src.index);for(const n in src.attributes)geo.setAttribute(n,src.attributes[n])
  geo.morphAttributes=src.morphAttributes;geo.morphTargetsRelative=src.morphTargetsRelative
  geo.setAttribute('shell',new InstancedBufferAttribute(Float32Array.from({length:32},(_,i)=>height(i)),1));geo.instanceCount=layers;geo.boundingSphere=src.boundingSphere;geo.boundingBox=src.boundingBox
  const u={...all,furLength:{value:length},furDensity:{value:body.userData.furDensity??density}},m=body.material.clone();m.side=FrontSide
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
   s.vertexShader='attribute vec3 _flow;attribute float _fur,_open,shell;uniform float furLength;uniform vec3 furWind,furDrag;uniform vec4 furTouch;varying float vShell,vFur,vOpen;\n'+s.vertexShader.replace('#include <begin_vertex>',PLACE)
   s.fragmentShader='varying float vShell,vFur,vOpen;uniform float furDensity,furRim;uniform vec3 furGlow;uniform vec4 furRoot;float furHash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n'+s.fragmentShader.replace('#include <map_fragment>',STRANDS).replace('#include <opaque_fragment>',GLOW)}
  m.customProgramCacheKey=()=>'cat-fur-4'
  let mesh;if(body.isSkinnedMesh){mesh=new SkinnedMesh(geo,m);mesh.bind(body.skeleton,body.bindMatrix)}else mesh=new Mesh(geo,m)
  if(body.morphTargetInfluences){mesh.morphTargetInfluences=body.morphTargetInfluences;mesh.morphTargetDictionary=body.morphTargetDictionary}
  mesh.name=body.name+'_Fur';mesh.receiveShadow=true;mesh.frustumCulled=false;if(body.isSkinnedMesh){mesh.position.copy(body.position);mesh.quaternion.copy(body.quaternion);mesh.scale.copy(body.scale);body.parent.add(mesh)}else body.add(mesh);mesh.furLength=u.furLength;meshes.push(mesh)}
 return{meshes,uniforms:all,layers:n=>{for(const o of meshes)o.geometry.instanceCount=Math.min(32,Math.max(1,n))}}}
