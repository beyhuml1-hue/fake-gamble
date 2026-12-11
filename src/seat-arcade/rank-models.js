// Geometry and shaders from the original Seat arcade rank models.
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
let rankScene=null;
const rankV=(x,y,z)=>[x,y,z],rankAdd=(a,b)=>a.map((v,i)=>v+b[i]),rankSub=(a,b)=>a.map((v,i)=>v-b[i]),rankScale=(a,k)=>a.map(v=>v*k),rankDot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),rankCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],rankNorm=a=>rankScale(a,1/(Math.hypot(...a)||1));
function rankGeometry(platinum){
 const vertices=[],indices=[];const vertex=(p,n)=>{const i=vertices.length/6;vertices.push(...p,...n);return i};
 if(!platinum){
  const rings=84,sides=192,pi=Math.PI,lobes=12;
  for(let y=0;y<=rings;y++){
   const t=y*pi/rings,st=Math.sin(t),ct=Math.cos(t),twist=.98*ct-.25*t,dTwist=-.98*st-.25;
   const envelope=st*st,dEnv=2*st*ct;
   for(let x=0;x<=sides;x++){
    const q=(x%sides)*2*pi/sides,p=q+twist,cp=Math.cos(p),sp=Math.sin(p);
    const w=.5+.5*Math.cos(lobes*q),dw=-.5*lobes*Math.sin(lobes*q);
    const groove=(1-w)*(1-w),dGroove=-2*(1-w)*dw;
    const r=1-.095*envelope*groove,rt=-.095*dEnv*groove,rq=-.095*envelope*dGroove;
    const radial=[st*cp,ct,st*sp],et=[ct*cp,-st,ct*sp],ep=[-st*sp,0,st*cp];
    const pt=rankScale(radial,r);
    const dt=rankAdd(rankScale(radial,rt),rankScale(rankAdd(et,rankScale(ep,dTwist)),r));
    const dq=rankAdd(rankScale(radial,rq),rankScale(ep,r));
    let n=y===0||y===rings?radial:rankNorm(rankCross(dq,dt));if(rankDot(n,radial)<0)n=rankScale(n,-1);vertex(pt,n)
   }
  }
  for(let y=0;y<rings;y++)for(let x=0;x<sides;x++){const i=y*(sides+1)+x;if(y>0)indices.push(i,i+1,i+sides+1);if(y<rings-1)indices.push(i+1,i+sides+2,i+sides+1)}
 }else{
  // Platinum: organic, narrow-bridged openwork shell with sculpted chrome rims.
  // A denser irregular spherical Voronoi network, 22 genuine through-holes.
  const count=22,golden=Math.PI*(3-Math.sqrt(5));
  const ico=Array.from({length:count},(_,i)=>{
    const y=1-2*(i+.5)/count,r=Math.sqrt(1-y*y),a=i*golden;
    const p=[r*Math.cos(a),y,r*Math.sin(a)];
    const j=[.085*Math.sin(i*2.173+.7),.074*Math.cos(i*1.913+.4),.09*Math.sin(i*2.83+1.3)];
    return rankNorm(rankAdd(p,rankSub(j,rankScale(p,rankDot(j,p)))))
  });
  // Convex hull of the spherical seeds. Its dual makes a continuous cell tiling.
  const faces=[];
  for(let i=0;i<count;i++)for(let j=i+1;j<count;j++)for(let k=j+1;k<count;k++){
    const A=ico[i],B=ico[j],C=ico[k];let n=rankNorm(rankCross(rankSub(B,A),rankSub(C,A)));
    if(rankDot(n,A)<0)n=rankScale(n,-1);
    const plane=rankDot(n,A);if(plane<=0)continue;
    if(ico.every((p,t)=>t===i||t===j||t===k||rankDot(n,p)<=plane+1e-9))faces.push([i,j,k])
  }
  const dual=faces.map(f=>{const A=ico[f[0]],B=ico[f[1]],C=ico[f[2]];let n=rankNorm(rankCross(rankSub(B,A),rankSub(C,A)));if(rankDot(n,A)<0)n=rankScale(n,-1);return n});
  const weld=new Map(),normals=[],points=[];
  function deform(p){const [x,y,z]=p,angle=.22*y+.10*z+.065*Math.sin(3*y+2*z);const X=x*Math.cos(angle)+z*Math.sin(angle),Z=-x*Math.sin(angle)+z*Math.cos(angle);const tilt=.34,cs=Math.cos(tilt),sn=Math.sin(tilt);const r=1+.023*Math.sin(3*x+2*y)*Math.cos(4*z);return [.974*r*X,1.025*r*(y*cs-Z*sn),.983*r*(y*sn+Z*cs)]}
  function add(p){p=deform(p);const key=p.map(x=>Math.round(x*1e6)).join(',');if(weld.has(key))return weld.get(key);const i=points.length;weld.set(key,i);points.push(p);normals.push([0,0,0]);return i}
  function tri(a,b,c){if(a===b||b===c||c===a)return;const n=rankCross(rankSub(points[b],points[a]),rankSub(points[c],points[a]));indices.push(a,b,c);for(const i of [a,b,c])normals[i]=rankAdd(normals[i],n)}
  for(let ci=0;ci<ico.length;ci++){
   const C=ico[ci],u=rankNorm(rankCross(Math.abs(C[1])>.9?[1,0,0]:[0,1,0],C)),v=rankCross(C,u);
   const az=p=>Math.atan2(rankDot(p,v),rankDot(p,u));
   const corners=faces.map((f,i)=>f.includes(ci)?dual[i]:null).filter(Boolean).sort((a,b)=>az(a)-az(b));
   const boundary=[],segments=14;
   for(let j=0;j<corners.length;j++)for(let k=0;k<segments;k++){const t=k/segments;boundary.push(rankNorm(rankAdd(rankScale(corners[j],1-t),rankScale(corners[(j+1)%corners.length],t))))}
   const n=boundary.length,profile=[],descriptors=[];
   const angles=boundary.map(p=>Math.acos(Math.max(-1,Math.min(1,rankDot(C,p))))),dirs=boundary.map(p=>rankNorm(rankSub(p,rankScale(C,rankDot(C,p)))));
   const holes=dirs.map((p,j)=>{const a=az(p),phase=ci*1.91;let sm=0,w=0;for(let k=-7;k<=7;k++){const t=Math.exp(-k*k/18);sm+=angles[(j+k+n)%n]*t;w+=t}sm/=w;const desired=sm-.036+.018*Math.cos(2*a+phase)+.011*Math.sin(3*a-phase);const bound=angles[j]-.024;const h=Math.max(.016-Math.abs(desired-bound),0)/.016;return Math.min(desired,bound)-h*h*.016*.25});
   const steps=4,bevel=10,thickness=.058;
   for(let j=0;j<=steps;j++)descriptors.push({kind:0,t:j/steps,theta:0});
   for(let j=1;j<=bevel;j++)descriptors.push({kind:1,t:1,theta:j*Math.PI/bevel});
   for(let j=1;j<=steps;j++)descriptors.push({kind:2,t:j/steps,theta:Math.PI});
   for(const D of descriptors){const row=[];
    for(let j=0;j<n;j++){
     const outer=angles[j],lip=holes[j],theta=D.theta;
     const a=D.kind===0?outer+(lip-outer)*D.t:D.kind===1?lip-.021*Math.sin(theta):lip+(outer-lip)*D.t;
     const t=D.kind===0?D.t:1-D.t;const raise=.021*(.5-.5*Math.cos(Math.PI*t));const r=D.kind===0?1+raise:D.kind===2?1-thickness+raise:1+.021-thickness/2+thickness/2*Math.cos(theta);
     const radial=rankAdd(rankScale(C,Math.cos(a)),rankScale(dirs[j],Math.sin(a)));
     row.push(add(rankScale(radial,r)))
    }profile.push(row)
   }
   for(let row=0;row<profile.length-1;row++)for(let j=0;j<n;j++){
    const k=(j+1)%n,a=profile[row][j],b=profile[row][k],c=profile[row+1][j],d=profile[row+1][k];tri(a,b,c);tri(b,d,c)
   }
  }
  for(let i=0;i<points.length;i++)vertex(points[i],rankNorm(normals[i]));
 }
 return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
}
export function rankFallback(platinum){
 const col=platinum?'#aac2d1':'#dce0e7',dark=platinum?'#526675':'#646b75';
 const defs='<defs><radialGradient id="r-fallback" cx="30%" cy="23%" r="80%"><stop stop-color="#ffffff"/><stop offset=".42" stop-color="'+col+'"/><stop offset=".75" stop-color="'+dark+'"/><stop offset="1" stop-color="#a9afb9"/></radialGradient><clipPath id="r-cut"><circle cx="80" cy="80" r="68"/></clipPath></defs>';
 let shape='';
 if(!platinum){shape='<circle cx="80" cy="80" r="68" fill="url(#r-fallback)"/><g clip-path="url(#r-cut)" fill="none" stroke-linecap="round">';for(let x=-75;x<170;x+=14)shape+='<path d="M'+x+' 4 C'+(x+55)+' 45 '+(x+5)+' 103 '+(x+95)+' 158" stroke="#373d48" stroke-opacity=".65" stroke-width="5"/><path d="M'+(x+3)+' 4 C'+(x+58)+' 45 '+(x+8)+' 103 '+(x+98)+' 158" stroke="#ffffff" stroke-opacity=".73" stroke-width="3"/>';shape+='</g>'}
 else{shape='<g fill="none" stroke="url(#r-fallback)" stroke-width="6" stroke-linejoin="round"><path d="M80 12Q113 10 132 38L147 77 135 118 105 143 61 145 27 119 13 80 30 39Z"/><path d="M80 12L72 54 30 39M132 38L107 60 147 77M135 118L103 110 105 143M61 145L56 109 27 119M13 80L49 72 30 39M72 54L107 60 119 88 103 110 56 109 49 72Z"/><path d="M72 54L80 12M119 88L147 77M56 109L61 145"/></g>'}
 return '<svg class="rank-fallback" viewBox="0 0 160 160" aria-hidden="true">'+defs+shape+'</svg>'
}
const rankVertexShader="attribute vec3 p;attribute vec3 n;uniform float angle;varying vec3 N;varying vec3 P;void main(){float c=cos(angle),s=sin(angle);mat3 y=mat3(c,0.,-s,0.,1.,0.,s,0.,c);float a=.14,b=-.17;mat3 x=mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a));mat3 z=mat3(cos(b),sin(b),0.,-sin(b),cos(b),0.,0.,0.,1.);P=z*x*y*p;N=z*x*y*n;float perspective=1./(1.-P.z*.10);gl_Position=vec4(P.x*.89*perspective,P.y*.89*perspective+.025,-P.z*.5,1.);}";
const rankFragmentShader="precision mediump float;varying vec3 N;varying vec3 P;uniform float platinum;\nfloat panel(vec3 r,vec3 d,vec3 right,vec2 halfSize,float feather){float facing=dot(r,d);vec3 up=normalize(cross(d,right));vec2 q=abs(vec2(dot(r,right),dot(r,up)))/max(facing,.01);return smoothstep(.0,.22,facing)*(1.-smoothstep(halfSize.x-feather,halfSize.x+feather,q.x))*(1.-smoothstep(halfSize.y-feather,halfSize.y+feather,q.y));}\nvoid main(){vec3 n=normalize(N);vec3 v=normalize(vec3(-P.x*.1,-P.y*.1,1.));vec3 r=reflect(-v,n);\nvec3 d1=normalize(vec3(-.54,.72,.72)),d2=normalize(vec3(.86,.36,.28)),d3=normalize(vec3(-.25,-.65,.44));\nfloat key=panel(r,d1,normalize(cross(vec3(0.,1.,0.),d1)),vec2(.65,.46),.20);\nfloat strip=panel(r,d2,normalize(cross(vec3(0.,1.,0.),d2)),vec2(.15,1.12),.07);\nfloat bounce=panel(r,d3,normalize(cross(vec3(0.,1.,0.),d3)),vec2(.84,.24),.14);\nfloat top=pow(max(r.y,0.),2.);float rim=pow(1.-abs(dot(n,v)),3.);\nfloat env=.075+.14*max(0.,r.y*.5+.5)+.76*key+.67*strip+.27*bounce+.16*top;\nvec3 tint=mix(vec3(.98,.99,1.),vec3(.91,.97,1.),platinum);vec3 color=tint*env+vec3(.045,.055,.067)*rim;float soft=.06*max(dot(n,d1),0.);color+=soft;gl_FragColor=vec4(clamp(pow(max(color,vec3(0.)),vec3(.82)),0.,1.),1.);}";
// Platinum shares Silver's studio setup, with brighter neutral reflections.
const platinumVertexShader=rankVertexShader.replace('b=-.17','b=.15');
const platinumFragmentShader="precision mediump float;\nvarying vec3 N;varying vec3 P;uniform float platinum;\nfloat softbox(vec3 r,vec3 d,vec3 right,vec2 halfSize,float f){float facing=dot(r,d);vec3 up=normalize(cross(d,right));vec2 q=abs(vec2(dot(r,right),dot(r,up)))/max(facing,.01);return smoothstep(0.,.15,facing)*(1.-smoothstep(halfSize.x-f,halfSize.x+f,q.x))*(1.-smoothstep(halfSize.y-f,halfSize.y+f,q.y));}\nfloat box(vec3 r,vec3 d,vec2 size,float f){d=normalize(d);return softbox(r,d,normalize(cross(vec3(0.,1.,0.),d)),size,f);}\nvoid main(){vec3 n=normalize(N);vec3 v=normalize(vec3(-P.x*.1,-P.y*.1,1.));vec3 r=reflect(-v,n);\nfloat key=box(r,vec3(-.65,.75,.75),vec2(.72,.46),.16);\nfloat right=box(r,vec3(.9,.35,.28),vec2(.16,1.2),.065);\nfloat left=box(r,vec3(-.9,.10,-.28),vec2(.19,1.2),.065);\nfloat ceiling=box(r,vec3(.15,.96,-.25),vec2(.88,.45),.15);\nfloat floor=box(r,vec3(.05,-.80,.42),vec2(1.1,.20),.09);\nfloat rear=box(r,vec3(.05,.35,-.9),vec2(.65,.48),.16);\nfloat longFill=box(r,vec3(.55,-.30,.75),vec2(.32,.95),.18);\nfloat top=pow(max(r.y,0.),2.);float fres=pow(1.-abs(dot(n,v)),2.4);\nfloat horizon=smoothstep(-.18,.14,r.y);\nvec3 base=mix(vec3(.095,.14,.17),vec3(.34,.44,.48),horizon);\nvec3 color=base+vec3(.93,.98,1.)*(.78*key+.9*right+.68*left+.70*ceiling+.57*floor+.57*rear+.29*longFill)+vec3(.12,.18,.21)*top+vec3(.13,.18,.20)*fres;\ncolor=pow(max(color,vec3(0.)),vec3(.83));gl_FragColor=vec4(clamp(color,0.,1.),1.);}";
export function stopRankModel(){if(!rankScene)return;const scene=rankScene;rankScene=null;cancelAnimationFrame(scene.frame);document.removeEventListener('visibilitychange',scene.visibility);scene.canvas.removeEventListener('webglcontextlost',scene.lost);if(scene.observer)scene.observer.disconnect();if(scene.gl){const g=scene.gl;g.deleteBuffer(scene.vbo);g.deleteBuffer(scene.ibo);g.deleteProgram(scene.program);if(scene.studioTex)g.deleteTexture(scene.studioTex);if(scene.planeTex)g.deleteTexture(scene.planeTex);if(scene.facetTex)g.deleteTexture(scene.facetTex);g.getExtension('WEBGL_lose_context')?.loseContext()}}

/* Independent Base and Bronze meshes; existing Silver and Platinum unchanged. */

// Base consists entirely of independently moving 3D particles; no enclosing mesh.

// Camera-facing particle quads avoid mobile GPU point-sprite visibility issues.
function baseParticles(){
 const vertices=[],indices=[],count=1800;let seed=24681357;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<count;i++){
  const t=random()*Math.PI*2,h=(random()-.5)*1.7,rad=(.16+.79*Math.pow(random(),.65))*Math.sqrt(Math.max(.1,1-h*h*.65));
  const angle=t+h*2.1,spread=.08*(random()-.5),p=[Math.cos(angle)*rad+spread,h,Math.sin(angle)*rad+spread],n=[random(),random(),random()];
  const j=i*4;for(const corner of [[-1,-1],[1,-1],[1,1],[-1,1]])vertices.push(...p,...n,...corner);
  indices.push(j,j+1,j+2,j,j+2,j+3)
 }
 return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),particles:count,stride:32}
}
// Gold: dense, flowing liquid-metal contours and continuous polished folds.
// Gold is a dense reference sphere; its actual radius and normals evolve on the GPU.
let goldMesh=null;
function newRankGeometry(kind){
 if(goldMesh)return goldMesh;
 const vertices=[],indices=[],rings=160,sides=272,pi=Math.PI;
 for(let y=0;y<=rings;y++){const t=y*pi/rings;for(let x=0;x<=sides;x++){const q=(x%sides)*2*pi/sides,p=[Math.sin(t)*Math.cos(q),Math.cos(t),Math.sin(t)*Math.sin(q)];vertices.push(...p,...p)}}
 for(let y=0;y<rings;y++)for(let x=0;x<sides;x++){const i=y*(sides+1)+x;if(y>0)indices.push(i,i+1,i+sides+1);if(y<rings-1)indices.push(i+1,i+sides+2,i+sides+1)}
 return goldMesh={vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
}
const goldSeeds=[[.12,.13,.984],[-.88,.32,.28],[.72,-.64,.27],[.37,.85,-.38],[-.30,-.48,-.82]].map(rankNorm);
function goldCenters(time){const out=[];for(let i=0;i<goldSeeds.length;i++){const p=goldSeeds[i],t=time*(.72+.09*i),phase=i*2.31;const offset=[.25*Math.sin(t+phase),.21*Math.cos(t*.83+phase),.22*Math.sin(t*1.13+phase+1.2)];out.push(...rankNorm(rankAdd(p,offset)))}return new Float32Array(out)}
const bronzeVertexShader=rankVertexShader;
const bronzeFragmentShader=rankFragmentShader.replace('vec3 tint=mix(vec3(.98,.99,1.),vec3(.91,.97,1.),platinum);','vec3 tint=vec3(1.,.62,.43);').replace('vec3(.045,.055,.067)*rim','vec3(.067,.037,.025)*rim').replace('color+=soft;','color+=vec3(1.,.78,.64)*soft;');
const goldVertexShader="precision highp float;\nattribute vec3 p;attribute vec3 n;\nuniform float angle;uniform float liquidTime;uniform vec3 centers[5];\nvarying vec3 N;varying vec3 P;\nvoid main(){\n vec3 u=normalize(p);float t=liquidTime;\n // Smooth interference field: multiple moving wells merge and separate.\n vec3 k=vec3(3.7,2.1,-2.8),k2=vec3(-2.6,4.2,1.7);\n float s1=dot(u,k)+t*1.1,s2=dot(u,k2)-t*.83;\n vec3 v1=vec3(.13,.07,-.09),v2=vec3(-.05,.12,.08);\n vec3 w=u+v1*sin(s1)+v2*sin(s2);\n // Exponential soft-min of distances; differentiable even where ripples meet.\n float sum=0.;vec3 grad=vec3(0.);\n for(int i=0;i<5;i++){vec3 c=centers[i];vec3 delta=w-c;float e=exp(-8.0*dot(delta,delta));sum+=e;grad+=e*(-16.0*delta);}\n float safeSum=max(sum,1e-8);float field=-log(safeSum)/8.;\n vec3 g=-grad/(8.*safeSum);g+=k*(cos(s1)*dot(g,v1))+k2*(cos(s2)*dot(g,v2));\n // Smooth positive distance, no hard clamp that creates creases.\n float h=field+.055;float root=sqrt(h*h+.008);float dist=sqrt(.018+.5*(h+root));\n vec3 dg=g*(.25*(1.+h/root)/dist);\n float waveA=dot(u,vec3(3.2,-2.5,2.1))+t*1.25;\n float waveB=dot(u,vec3(-2.,3.8,1.4))-t*.91;\n float phase=30.*dist+1.15*sin(waveA)+.85*sin(waveB)-t*1.65;\n vec3 gp=30.*dg+1.15*cos(waveA)*vec3(3.2,-2.5,2.1)+.85*cos(waveB)*vec3(-2.,3.8,1.4);\n float f=.5+.5*cos(phase),val=1.-f;\n float amp=.075+.028*sin(dot(u,vec3(2.4,1.5,-2.))+t*.72);\n vec3 ga=.028*cos(dot(u,vec3(2.4,1.5,-2.))+t*.72)*vec3(2.4,1.5,-2.);\n float swell=dot(u,vec3(2.8,3.2,-1.6))+t*.68;\n float r=.98-amp*val*val+.025*sin(swell);\n vec3 dr=-ga*val*val-amp*val*sin(phase)*gp+.025*cos(swell)*vec3(2.8,3.2,-1.6);\n dr-=u*dot(dr,u);vec3 normal=normalize(r*u-dr);\n float c=cos(angle),s=sin(angle);mat3 y=mat3(c,0.,-s,0.,1.,0.,s,0.,c);\n float a=.22,b=.08;mat3 x=mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a));mat3 z=mat3(cos(b),sin(b),0.,-sin(b),cos(b),0.,0.,0.,1.);\n P=z*x*y*(u*r);N=z*x*y*normal;float perspective=1./(1.-P.z*.10);gl_Position=vec4(P.x*.89*perspective,P.y*.89*perspective+.025,-P.z*.5,1.);\n}";
const goldFragmentShader=rankFragmentShader.replace('vec3 tint=mix(vec3(.98,.99,1.),vec3(.91,.97,1.),platinum);','vec3 tint=vec3(1.,.65,.17);').replace('float env=.075+.14','float env=.055+.16').replace('+.76*key+.67*strip+.27*bounce+.16*top','+1.05*key+.91*strip+.33*bounce+.20*top').replace('color+=soft;','color+=vec3(1.,.72,.30)*soft+vec3(.27,.21,.13)*pow(clamp(key+strip,0.,1.),2.5);');
const baseVertexShader='attribute vec3 p;attribute vec3 n;attribute vec2 corner;uniform float angle;varying vec2 uv;varying float glow;varying float hue;void main(){float t=angle;float a=t*(.6+.45*n.x)+.48*sin(t*1.2+n.y*6.28+p.y*3.);float c=cos(a),s=sin(a);vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);q.y+=.11*sin(t*1.7+n.z*6.28+p.x*4.);q.x+=.06*sin(t*1.3+n.y*6.28);q.z+=.06*cos(t+n.x*6.28);float tilt=.32;vec3 P=vec3(q.x,q.y*cos(tilt)-q.z*sin(tilt),q.y*sin(tilt)+q.z*cos(tilt));float perspective=1./(1.-P.z*.15);float size=(1.8+3.0*pow(n.z,4.))*perspective;gl_Position=vec4(P.x*.88*perspective,P.y*.88*perspective,-P.z*.5,1.);gl_Position.xy+=corner*size/155.;uv=corner;glow=(.62+.38*n.y)*(.76+.24*sin(t*2.+n.x*6.28));hue=n.x;}';
const baseFragmentShader='precision mediump float;varying vec2 uv;varying float glow;varying float hue;void main(){float d=length(uv);float a=exp(-2.6*d*d)*(1.-smoothstep(.60,1.,d))*glow;vec3 col=mix(vec3(.37,.59,.82),vec3(.88,.96,1.),hue);gl_FragColor=vec4(col*a,a);}';

const gemKinds=['emerald','diamond','obsidian'],gemCache=new Map();

// Densely tessellated cut facets with continuous micro-polished edge bands.
// Shared geometric edge positions, independent face normals away from bevels.
function polishGemMesh(vertices,indices,planes,target=105000,clean=false){
 const count=indices.length/3,steps=Math.ceil(Math.sqrt(target/count));
 const v=[],ix=[],width=clean?.013:.022;
 function point(p,n){
  let min=1,nx=n[0],ny=n[1],nz=n[2];
  for(const plane of planes){
   const align=plane[0]*n[0]+plane[1]*n[1]+plane[2]*n[2];if(align>.99999)continue;
   const gap=Math.max(0,plane[3]-plane[0]*p[0]-plane[1]*p[1]-plane[2]*p[2]);min=Math.min(min,gap);
   if(gap<width){const q=1-gap/width,w=q*q*(3-2*q);nx+=plane[0]*w;ny+=plane[1]*w;nz+=plane[2]*w;}
  }
  const q=Math.max(0,1-min/width),r=clean?1:1-.0018*q*q,l=Math.hypot(nx,ny,nz)||1;
  v.push(p[0]*r,p[1]*r,p[2]*r,nx/l,ny/l,nz/l);
 }
 for(let i=0;i<indices.length;i+=3){
  const A=indices[i]*6,B=indices[i+1]*6,C=indices[i+2]*6,n=vertices.slice(A+3,A+6),rows=[];
  for(let r=0;r<=steps;r++){rows.push(v.length/6);for(let j=0;j<=steps-r;j++){const s=r/steps,t=j/steps,u=1-s-t,p=[0,1,2].map(k=>vertices[A+k]*u+vertices[B+k]*s+vertices[C+k]*t);point(p,n)}}
  for(let r=0;r<steps;r++)for(let j=0;j<steps-r;j++){const a=rows[r]+j,b=rows[r+1]+j,c=a+1;ix.push(a,b,c);if(j<steps-r-1)ix.push(b,b+1,c)}
 }
 if(v.length/6>65535)throw Error('Polished gem exceeds 16-bit vertex budget');
 return {vertices:new Float32Array(v),indices:new Uint16Array(ix)};
}

function gemGeometry(kind, compact=false){
 const cacheKey=compact?kind+":compact":kind;
 if(gemCache.has(cacheKey))return gemCache.get(cacheKey);
 const pts=[],vertices=[],indices=[],planes=[];
 const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
 const square=[[.80,.62],[.62,.80],[-.62,.80],[-.80,.62],[-.80,-.62],[-.62,-.80],[.62,-.80],[.80,-.62]];
 const outline=kind==='emerald'?square.map(([x,y])=>rot(x,y,Math.PI/4)):kind==='diamond'?Array.from({length:6},(_,i)=>[1.02*Math.cos(i*Math.PI/3+Math.PI/2),.96*Math.sin(i*Math.PI/3+Math.PI/2)]):[[.04,1.02],[-.47,.52],[-.76,.04],[-.82,-.49],[-.07,-.98],[.58,-.63],[.78,.12],[.48,.60]];
 function ring(scale,z,offset=0){for(const [x,y] of outline){const p=rot(x*scale,y*scale,offset);pts.push([p[0],p[1],z])}}
 if(kind==='emerald'){ring(.98,-.065);ring(1,.065);ring(.83,.22);ring(.66,.40);ring(.60,.46);ring(.79,-.31);ring(.44,-.56);pts.push([0,0,-.69])}
 else if(kind==='diamond'){ring(1,0);ring(.72,.34,Math.PI/6);ring(.49,.51);ring(.80,-.33,Math.PI/6);ring(.53,-.57);pts.push([0,0,-.70])}
 else{ring(1,0);ring(.79,.31,.10);ring(.54,.53,-.13);ring(.72,-.43,-.15);pts.push([.07,-.09,-.72])}
 const seen=new Set(),eps=1e-5;
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)for(let k=j+1;k<pts.length;k++){
  let n=rankNorm(rankCross(rankSub(pts[j],pts[i]),rankSub(pts[k],pts[i])));if(rankDot(n,n)<.9)continue;
  let dist=rankDot(n,pts[i]);if(dist<0){n=rankScale(n,-1);dist=-dist}
  if(pts.some(p=>rankDot(n,p)>dist+eps))continue;
  const face=pts.map((p,l)=>Math.abs(rankDot(n,p)-dist)<eps?l:-1).filter(l=>l>=0),key=face.join(',');if(seen.has(key))continue;seen.add(key);
  const center=rankScale(face.reduce((acc,l)=>rankAdd(acc,pts[l]),[0,0,0]),1/face.length),u=rankNorm(rankSub(pts[face[0]],center)),v=rankCross(n,u);
  face.sort((l,r)=>Math.atan2(rankDot(rankSub(pts[l],center),v),rankDot(rankSub(pts[l],center),u))-Math.atan2(rankDot(rankSub(pts[r],center),v),rankDot(rankSub(pts[r],center),u)));
  const base=vertices.length/6;for(const l of face)vertices.push(...pts[l],...n);
  for(let l=1;l<face.length-1;l++)indices.push(base,base+l,base+l+1);
  planes.push([...n,dist]);
 }
 if(planes.length>64)throw Error('Gem facet budget exceeded');
 const flat=new Float32Array(64*4);for(let i=0;i<64;i++)flat.set(planes[i]||[0,0,0,100],i*4);
 const clean=kind==='emerald'||kind==='diamond';const mesh=polishGemMesh(vertices,indices,planes,compact?10000:105000,clean);const geo={...mesh,planes:flat,facetCount:planes.length,baseTriangles:indices.length/3,lodSource:{vertices,indices,planes},lodCache:new Map(),clean};gemCache.set(cacheKey,geo);return geo
}
function gemLod(geo,level){if(level===0)return geo;if(!geo.lodCache.has(level)){const s=geo.lodSource;geo.lodCache.set(level,polishGemMesh(s.vertices,s.indices,s.planes,geo.clean?(level===1?12000:5000):(level===1?10000:3500),geo.clean))}return geo.lodCache.get(level)}
const gemVertexShader='attribute vec3 p;attribute vec3 n;uniform mediump float angle;varying vec3 O;varying vec3 L;varying vec3 eye;void main(){float c=cos(angle),s=sin(angle);mat3 y=mat3(c,0.,-s,0.,1.,0.,s,0.,c);float a=.14,b=-.10;mat3 x=mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a));mat3 z=mat3(cos(b),sin(b),0.,-sin(b),cos(b),0.,0.,0.,1.);mat3 R=z*x*y;O=p;L=n;eye=vec3(dot(R[0],vec3(0.,0.,1.)),dot(R[1],vec3(0.,0.,1.)),dot(R[2],vec3(0.,0.,1.)));vec3 P=R*p;float perspective=1./(1.-P.z*.10);gl_Position=vec4(P.x*.86*perspective,P.y*.86*perspective+.025,-P.z*.5,1.);}';
const gemFragmentShader="precision mediump float;\nvarying vec3 O;varying vec3 L;varying vec3 eye;\nuniform mediump float angle;uniform float gemType;uniform vec4 planes[64];uniform float facetCount;\nvec3 world(vec3 p){float c=cos(angle),s=sin(angle);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);float a=.14,b=-.10;p=vec3(p.x,cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z);return vec3(cos(b)*p.x-sin(b)*p.y,sin(b)*p.x+cos(b)*p.y,p.z);}\nfloat panel(vec3 d,vec3 dir,float w,float h){dir=normalize(dir);vec3 u=normalize(cross(vec3(0.,1.,0.),dir)),v=cross(dir,u);float z=dot(d,dir);vec2 q=abs(vec2(dot(d,u),dot(d,v)))/max(z,.02);return smoothstep(.0,.2,z)*(1.-smoothstep(w*.75,w*1.25,q.x))*(1.-smoothstep(h*.75,h*1.25,q.y));}\nvec3 studio(vec3 d){d=normalize(world(d));vec3 c=mix(vec3(.10,.13,.17),vec3(.50,.59,.67),smoothstep(-.4,.8,d.y));c+=vec3(1.,.98,.91)*1.25*panel(d,vec3(-.65,.8,.55),.5,.65);c+=vec3(.81,.93,1.)*1.3*panel(d,vec3(.90,.2,-.25),.17,1.1);c+=vec3(.95,.98,1.)*.85*panel(d,vec3(.1,-.72,.45),.8,.22);c+=vec3(.66,.82,1.)*.7*panel(d,vec3(-.8,.3,-.5),.36,.8);return c;}\nvec4 hitGem(vec3 o,vec3 d){float nearest=20.;vec3 n=vec3(0.,0.,1.);for(int i=0;i<64;i++){if(float(i)>=facetCount)break;vec4 pl=planes[i];float q=dot(pl.xyz,d);if(q>.0001){float t=(pl.w-dot(pl.xyz,o))/q;if(t>.001&&t<nearest){nearest=t;n=pl.xyz;}}}return vec4(n,nearest);}\nvoid main(){vec3 n=normalize(L),v=normalize(eye),inc=-v;float ior=gemType<.5?1.58:gemType<1.5?2.42:1.70;vec3 absorption=gemType<.5?vec3(2.7,.20,1.35):gemType<1.5?vec3(.05,.025,.01):vec3(1.65,2.2,.12);float f0=pow((ior-1.)/(ior+1.),2.),fres=f0+(1.-f0)*pow(1.-clamp(dot(n,v),0.,1.),5.);vec3 refl=studio(reflect(inc,n));vec3 dir=normalize(refract(inc,n,1./ior)),o=O-n*.003;float travel=0.;vec3 inside=vec3(0.);float weight=1.;\nfor(int bounce=0;bounce<2;bounce++){vec4 h=hitGem(o,dir);if(h.w>10.)break;travel+=h.w;vec3 point=o+dir*h.w;vec3 exit=refract(dir,-h.xyz,ior);float f=f0+(1.-f0)*pow(1.-clamp(dot(dir,h.xyz),0.,1.),5.);if(dot(exit,exit)>.001){vec3 env=studio(exit);if(gemType>.5&&gemType<1.5){env.r=studio(normalize(exit+h.xyz*.045)).r;env.b=studio(normalize(exit-h.xyz*.045)).b;}inside+=weight*env*exp(-absorption*travel)*(1.-f);weight*=f;}dir=reflect(dir,-h.xyz);o=point-h.xyz*.003;}\ninside+=weight*studio(dir)*exp(-absorption*travel)*.72;vec3 color=mix(inside,refl,fres);\nif(gemType<.5)color=color*vec3(.30,1.10,.64)+vec3(.008,.10,.045);else if(gemType>1.5)color=color*vec3(.80,.51,1.13)+vec3(.055,.025,.17)+vec3(.38,.14,.62)*pow(1.-clamp(dot(n,v),0.,1.),1.7);else color=color*1.30+vec3(.13,.145,.16)+refl*.14;\ngl_FragColor=vec4(clamp(pow(max(color,vec3(0.)),vec3(.80)),0.,1.),1.);}";
const polishedGemFragmentShader="#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying mediump vec3 O;varying mediump vec3 L;varying mediump vec3 eye;\nuniform mediump float angle;uniform float gemType;uniform vec4 planes[64];uniform float facetCount;uniform int bounceLimit;\nvec3 world(vec3 p){float c=cos(angle),s=sin(angle);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);float a=.14,b=-.10;p=vec3(p.x,cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z);return vec3(cos(b)*p.x-sin(b)*p.y,sin(b)*p.x+cos(b)*p.y,p.z);}\nuniform samplerCube studioMap;\nvec3 studio(vec3 d){return textureCube(studioMap,normalize(world(d))).rgb*8.;}\nvec4 hitGem(vec3 o,vec3 d){float nearest=20.;vec3 n=vec3(0.,0.,1.);for(int i=0;i<64;i++){if(float(i)>=facetCount)break;vec4 pl=planes[i];float q=dot(pl.xyz,d);if(q>.0001){float t=(pl.w-dot(pl.xyz,o))/q;if(t>.0003&&t<nearest){nearest=t;n=pl.xyz;}}}return vec4(n,nearest);}\nfloat fresnel(float ci,float n1,float n2){ci=clamp(ci,0.,1.);float st=n1/n2*sqrt(max(0.,1.-ci*ci));if(st>=1.)return 1.;float ct=sqrt(max(0.,1.-st*st));float rs=(n1*ci-n2*ct)/max(.0001,n1*ci+n2*ct);float rp=(n2*ci-n1*ct)/max(.0001,n2*ci+n1*ct);return .5*(rs*rs+rp*rp);}\nvoid main(){vec3 n=normalize(L),v=normalize(eye+.075*(eye*dot(O,eye)-O)),inc=-v;bool emerald=gemType<.5,diamond=gemType>.5&&gemType<1.5;float ior=emerald?1.58:diamond?2.417:1.69;vec3 absorption=emerald?vec3(4.6,.22,2.95):diamond?vec3(.012,.009,.005):vec3(1.90,3.05,.08);\nfloat entry=fresnel(dot(n,v),1.,ior);vec3 reflected=studio(reflect(inc,n));vec3 color=reflected*entry;vec3 ray=normalize(refract(inc,n,1./ior)),o=O+ray*.0015;vec3 weight=vec3(1.-entry);\nfor(int bounce=0;bounce<5;bounce++){if(bounce>=bounceLimit)break;vec4 h=hitGem(o,ray);if(h.w>10.)break;weight*=exp(-absorption*h.w);vec3 point=o+ray*h.w;float ci=dot(ray,h.xyz);float f=fresnel(ci,ior,1.);vec3 exitDir=refract(ray,-h.xyz,ior);\nif(dot(exitDir,exitDir)>.00001){vec3 env=studio(exitDir);if(diamond){vec3 er=refract(ray,-h.xyz,2.400);vec3 eb=refract(ray,-h.xyz,2.445);env.r=dot(er,er)>.00001?studio(er).r:0.;env.b=dot(eb,eb)>.00001?studio(eb).b:0.;}color+=weight*(1.-f)*env;}\nweight*=f;if(max(weight.r,max(weight.g,weight.b))<.012)break;ray=normalize(reflect(ray,-h.xyz));o=point+ray*.0015;\n}\ncolor+=weight*studio(ray)*(bounceLimit<3?.48:.30);float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);color+=reflected*(.10+.16*edge);\nif(emerald){color*=vec3(.35,1.24,.71);color+=vec3(.001,.008,.003);}else if(!diamond){color*=vec3(.65,.64,1.36);color+=vec3(.004,.005,.022);}\nelse color+=vec3(.012,.017,.022);\ncolor=max(color,vec3(0.));color*=1.36;color=color*(1.+color/5.)/(1.+color);gl_FragColor=vec4(clamp(pow(color,vec3(.4545)),0.,1.),1.);\n}";

// Precompute the analytic studio lights as a small floating-direction lookup.
// Not a rendered rank image: the mesh, light transport and animation remain real-time.
const gemLightCache=new Map();
function gemStudioTexture(gl,kind){
 const purple=kind==='obsidian',key=purple?'violet':'neutral',size=128;
 if(!gemLightCache.has(key)){
  const panels=[
   [[-.6,.8,.65],.56,.72,.12,[3,2.88,2.67]],[[.95,.25,.15],.13,.95,.035,[1.694,1.936,2.2]],
   [[-.85,.02,-.35],.34,.83,.06,purple?[3.2,.72,4.4]:[2.376,2.538,2.7]],
   [[.15,-.77,.5],.88,.25,.07,[1.53,1.615,1.7]],[[.25,.65,-.9],.60,.50,.09,purple?[.32,1.20,5.2]:[2.408,2.632,2.8]],
   [[.15,-.35,-.95],.5,.6,.09,[.646,.714,.85]],
   [[-.18,.94,-.25],.09,.38,.018,[3.8,3.8,4.3]],[[.70,-.40,.58],.12,.48,.026,purple?[1.6,.40,4.8]:[3.2,3.5,3.9]],
   [[-.88,-.32,.18],.15,.30,.025,purple?[.9,1.8,5.5]:[3.4,3.7,4.2]],[[.56,.38,-.74],.08,.68,.02,[2.9,3.0,3.4]]
  ].map(([d,w,h,f,col])=>{const n=rankNorm(d),u=rankNorm(rankCross([0,1,0],n));return {n,u,v:rankCross(n,u),w,h,f,col}});
  const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  const faces=[],axis=rankNorm([-.4,.3,.85]);
  for(let face=0;face<6;face++){const bytes=new Uint8Array(size*size*4);
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){const s=2*(i+.5)/size-1,t=2*(j+.5)/size-1,p=rankNorm([[1,-t,-s],[-1,-t,s],[s,1,t],[s,-1,-t],[s,-t,1],[-s,-t,-1]][face]);
    const sky=smooth(-.8,.95,p[1]),broad=Math.pow(Math.max(0,rankDot(p,axis)),3),c=[.012+.138*sky+.12*broad,.018+.172*sky+.14*broad,.035+.215*sky+.16*broad];
    for(const l of panels){const z=rankDot(p,l.n);if(z<=0)continue;const x=Math.abs(rankDot(p,l.u))/Math.max(z,.001),y=Math.abs(rankDot(p,l.v))/Math.max(z,.001),a=smooth(0,.1,z)*(1-smooth(l.w-l.f,l.w+l.f,x))*(1-smooth(l.h-l.f,l.h+l.f,y));for(let k=0;k<3;k++)c[k]+=a*l.col[k]}
    const off=(j*size+i)*4;for(let k=0;k<3;k++)bytes[off+k]=Math.round(Math.min(1,c[k]/8)*255);bytes[off+3]=255
   }faces.push(bytes)
  }gemLightCache.set(key,faces)
 }
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_CUBE_MAP,tex);for(let i=0;i<6;i++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,gemLightCache.get(key)[i]);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex
}


function gemPackedShader(code){return code.replace('uniform vec4 planes[64];','uniform sampler2D planeMap;').replace('vec4 pl=planes[i];','float u=(float(i)+.5)/64.;vec4 hi=texture2D(planeMap,vec2(u,.25)),lo=texture2D(planeMap,vec2(u,.75));vec4 packedPlane=hi*.99610895+lo*.00389105;vec4 pl=vec4(packedPlane.xyz*2.-1.,packedPlane.w*1.5);')}
function gemPlaneTexture(gl,geo){const data=new Uint8Array(64*2*4);for(let i=0;i<geo.facetCount;i++)for(let j=0;j<4;j++){const p=geo.planes[i*4+j],v=Math.round(Math.max(0,Math.min(1,j===3?p/1.5:(p+1)/2))*65535);data[i*4+j]=v>>>8;data[256+i*4+j]=v&255}const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,64,2,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);return tex}



// Accelerated convex crystal ray exit: a directional map of the real supporting
// planes supplies a conservative intersection candidate. Refine along the ray.
const facetMapCache=new Map();
function gemFacetTexture(gl,geo,kind){
 const size=geo.clean?256:128,fp=!!gl.getExtension('OES_texture_float'),key=kind+':'+fp+':'+size;
 if(!facetMapCache.has(key)){
  const faces=[];
  for(let face=0;face<6;face++){const bytes=fp?new Float32Array(size*size*4):new Uint8Array(size*size*4);
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){const s=2*(i+.5)/size-1,t=2*(j+.5)/size-1,p=[[1,-t,-s],[-1,-t,s],[s,1,t],[s,-1,-t],[s,-t,1],[-s,-t,-1]][face];let best=-1,idx=0;
    for(let k=0;k<geo.facetCount;k++){const off=k*4,n=geo.planes,dot=(n[off]*p[0]+n[off+1]*p[1]+n[off+2]*p[2])/n[off+3];if(dot>best){best=dot;idx=off}}
    const offset=(j*size+i)*4;for(let k=0;k<4;k++){const x=geo.planes[idx+k];bytes[offset+k]=fp?x:Math.round(255*Math.max(0,Math.min(1,k===3?x/1.5:(x+1)*.5)))}
   }faces.push(bytes)
  }facetMapCache.set(key,faces)
 }
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_CUBE_MAP,tex);
 for(let i=0;i<6;i++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,gl.RGBA,size,size,0,gl.RGBA,fp?gl.FLOAT:gl.UNSIGNED_BYTE,facetMapCache.get(key)[i]);
 gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);return {tex,fp}
}
function gemFastFragment(){
 const start=polishedGemFragmentShader.indexOf('vec4 hitGem('),end=polishedGemFragmentShader.indexOf('float fresnel(',start);
 const hit='uniform samplerCube facetMap;uniform float facetEncoded;vec4 faceAt(vec3 p){vec4 a=textureCube(facetMap,p);if(facetEncoded>.5)a=vec4(normalize(a.xyz*2.-1.),a.w*1.5);return a;}vec4 hitGem(vec3 o,vec3 d){float b=dot(o,d),t=-b+sqrt(max(.001,b*b+1.5625-dot(o,o)));vec3 normal=vec3(0.,0.,1.);for(int i=0;i<4;i++){vec4 p=faceAt(o+d*(t+.002));float q=dot(p.xyz,d);if(q<=.0001)break;float h=(p.w-dot(p.xyz,o))/q;if(h<=.0003||h>t+.009)break;normal=p.xyz;if(abs(t-h)<.001){t=h;break;}t=h;}return vec4(normal,t);}\n';
 return (polishedGemFragmentShader.slice(0,start)+hit+polishedGemFragmentShader.slice(end)).replace('uniform vec4 planes[64];','').replace('uniform float facetCount;','')
}


function gemCleanFragment(highPrecision){
 let code=gemFastFragment();
 const start=code.indexOf('vec4 hitGem('),end=code.indexOf('float fresnel(',start);
 const hit='vec4 bestFace(vec3 p){vec4 best=faceAt(p);float bestValue=dot(best.xyz,p)/max(best.w,.001);vec3 u=normalize(cross(normalize(p),abs(normalize(p).y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.)))*length(p)*.006;vec3 v=cross(normalize(p),u);for(int k=0;k<4;k++){vec3 delta=k==0?u:k==1?-u:k==2?v:-v;vec4 candidate=faceAt(p+delta);float value=dot(candidate.xyz,p)/max(candidate.w,.001);if(value>bestValue){bestValue=value;best=candidate;}}return best;}vec4 hitGem(vec3 o,vec3 d){float b=dot(o,d),t=-b+sqrt(max(.001,b*b+1.5625-dot(o,o)));vec3 normal=vec3(0.,0.,1.);for(int i=0;i<6;i++){vec4 p=faceAt(o+d*(t+.001));float q=dot(p.xyz,d);if(q<=.0001||i==5)p=bestFace(o+d*(t+.001));q=dot(p.xyz,d);if(q<=.0001)break;float h=(p.w-dot(p.xyz,o))/q;if(h<=.00015||h>t+.005)break;normal=p.xyz;if(abs(t-h)<.002){t=h;break;}t=h;}return vec4(normal,t);}\n';
 code=code.slice(0,start)+hit+code.slice(end);
 if(highPrecision)code=code.replaceAll('varying mediump vec3','varying highp vec3');
 return code;
}

function gemVertexOptics(){
 const optical=polishedGemFragmentShader.slice(polishedGemFragmentShader.indexOf('uniform float gemType;')).replace('uniform float gemType;','uniform mediump float gemType;').replace('void main(){','vec3 opticalTransport(vec3 O,vec3 L,vec3 eye){').replace('gl_FragColor=vec4(clamp(pow(color,vec3(.4545)),0.,1.),1.);','return color;');
 const source=gemVertexShader.replaceAll('varying vec3',highPrecision?'varying highp vec3':'varying mediump vec3').replace('void main(){','varying mediump vec3 crystalLight;\n'+optical+'\nvoid main(){');
 return source.replace(',-P.z*.5,1.);}',',-P.z*.5,1.);crystalLight=opticalTransport(O,L,eye);}')
}
const gemMobileFragment='precision mediump float;varying mediump vec3 O;varying mediump vec3 L;varying mediump vec3 eye;varying mediump vec3 crystalLight;uniform mediump float angle;uniform float gemType;uniform samplerCube studioMap;vec3 world(vec3 p){float c=cos(angle),s=sin(angle);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);float a=.14,b=-.10;p=vec3(p.x,cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z);return vec3(cos(b)*p.x-sin(b)*p.y,sin(b)*p.x+cos(b)*p.y,p.z);}void main(){vec3 n=normalize(L),v=normalize(eye+.075*(eye*dot(O,eye)-O));vec3 r=textureCube(studioMap,normalize(world(reflect(-v,n)))).rgb;float edge=pow(1.-max(0.,dot(n,v)),4.);vec3 tint=gemType<.5?vec3(.48,1.,.68):gemType>1.5?vec3(.59,.54,1.):vec3(1.);vec3 color=pow(max(crystalLight,vec3(0.)),vec3(.4545));vec3 sparkle=pow(r,vec3(3.))*(.22+.55*edge)*tint;color+=sparkle;gl_FragColor=vec4(clamp(color,0.,1.),1.);}';

const gemFallbackFragmentShader="precision mediump float;varying vec3 O;varying vec3 L;varying vec3 eye;uniform mediump float angle;uniform float gemType;void main(){vec3 n=normalize(L),v=normalize(eye);float c=cos(angle),s=sin(angle);vec3 r=reflect(-v,n);r=vec3(c*r.x+s*r.z,r.y,-s*r.x+c*r.z);vec3 tint=gemType<.5?vec3(.035,.78,.34):gemType<1.5?vec3(.88,.96,1.):vec3(.29,.16,.98);float key=pow(max(dot(r,normalize(vec3(-.5,.8,.7))),0.),8.);float strip=pow(max(0.,1.-abs(r.x+.4)*2.5),4.);float f=pow(1.-abs(dot(n,v)),3.);float inner=.23+.52*max(dot(n,normalize(vec3(.5,.7,.8))),0.);vec3 col=tint*(inner+.65*key+.40*strip)+vec3(.9,.96,1.)*(.55*key+.32*f);gl_FragColor=vec4(clamp(col,0.,1.),1.);}";
export function mountRankModel(host,platinum,kind='',compact=false){
 const canvas=host?.querySelector('canvas');if(!canvas)return;let gl;
 try{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const isGem=gemKinds.includes(kind),phone=matchMedia('(max-width:680px)').matches||matchMedia('(pointer:coarse)').matches,lowDevice=phone&&((navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4);const cleanGem=kind==='emerald'||kind==='diamond';const side=compact?208:isGem?(cleanGem?(phone?(lowDevice?360:420):448):phone?(lowDevice?260:320):Math.min(352,Math.max(224,Math.round(170*Math.min(devicePixelRatio||1,2))))):Math.min(352,Math.max(208,Math.round(170*Math.min(devicePixelRatio||1,2))));canvas.width=canvas.height=side;
  gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'high-performance',premultipliedAlpha:kind==='base'||cleanGem,depth:true,preserveDrawingBuffer:false});if(!gl)return;
  function compile(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const error=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(error)}return s}
  const gem=gemKinds.includes(kind);host.dataset.rankKind=kind;const polished=gem,fastOptics=gem&&(phone||compact),vertexOptics=false,packedPlanes=gem&&!fastOptics&&gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS)<70,highPrecision=cleanGem&&gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision>0;const vs=compile(gl.VERTEX_SHADER,gem?(vertexOptics?gemVertexOptics():gemVertexShader.replaceAll('varying vec3','varying mediump vec3')):kind==='gold'?goldVertexShader:kind==='bronze'?bronzeVertexShader:kind==='base'?baseVertexShader:platinum?platinumVertexShader:rankVertexShader),fs=compile(gl.FRAGMENT_SHADER,gem?(fastOptics?(cleanGem?gemCleanFragment(highPrecision):gemFastFragment()):(packedPlanes?gemPackedShader(polishedGemFragmentShader):polishedGemFragmentShader).replaceAll('varying mediump vec3',highPrecision?'varying highp vec3':'varying mediump vec3')):kind==='gold'?goldFragmentShader:kind==='bronze'?bronzeFragmentShader:kind==='base'?baseFragmentShader:platinum?platinumFragmentShader:rankFragmentShader),program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const geo=gem?gemGeometry(kind,compact):kind==='base'?baseParticles():kind==='gold'?newRankGeometry(kind):rankGeometry(platinum),vbo=gl.createBuffer(),ibo=gl.createBuffer();let drawGeo=gem&&phone&&!compact?gemLod(geo,lowDevice?2:1):geo;gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,drawGeo.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,drawGeo.indices,gl.STATIC_DRAW);
  gl.useProgram(program);let studioTex=null,planeTex=null,facetTex=null;if(gem){const map=gl.getUniformLocation(program,'studioMap');if(map!==null){studioTex=gemStudioTexture(gl,kind);gl.uniform1i(map,0)}if(fastOptics){const info=gemFacetTexture(gl,geo,kind);facetTex=info.tex;gl.uniform1i(gl.getUniformLocation(program,'facetMap'),2);gl.uniform1f(gl.getUniformLocation(program,'facetEncoded'),info.fp?0:1)}else if(packedPlanes){planeTex=gemPlaneTexture(gl,geo);gl.uniform1i(gl.getUniformLocation(program,'planeMap'),1)}else gl.uniform4fv(gl.getUniformLocation(program,'planes[0]'),geo.planes);gl.uniform1f(gl.getUniformLocation(program,'facetCount'),geo.facetCount);gl.uniform1f(gl.getUniformLocation(program,'gemType'),gemKinds.indexOf(kind))}const p=gl.getAttribLocation(program,'p'),n=gl.getAttribLocation(program,'n');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,3,gl.FLOAT,false,geo.stride||24,0);if(n>=0){gl.enableVertexAttribArray(n);gl.vertexAttribPointer(n,3,gl.FLOAT,false,geo.stride||24,12);}if(kind==='base'){const corner=gl.getAttribLocation(program,'corner');gl.enableVertexAttribArray(corner);gl.vertexAttribPointer(corner,2,gl.FLOAT,false,32,24)}const bounceLocation=gem?gl.getUniformLocation(program,'bounceLimit'):null;const angle=gl.getUniformLocation(program,'angle'),liquidTime=kind==='gold'?gl.getUniformLocation(program,'liquidTime'):null,centers=kind==='gold'?gl.getUniformLocation(program,'centers[0]'):null;gl.uniform1f(gl.getUniformLocation(program,'platinum'),platinum?1:0);if(kind==='base'){gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}else gl.enable(gl.DEPTH_TEST);if(gem){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW)}gl.clearColor(0,0,0,0);gl.viewport(0,0,side,side);
  const scene={gl,program,vbo,ibo,canvas,studioTex,planeTex,facetTex,slowFrames:0,fastFrames:0,bounces:fastOptics?(cleanGem&&lowDevice?2:3):phone?2:5,lod:gem&&phone?(lowDevice?2:1):0,paintCount:0,frame:0,visible:true,last:0,rotation:polished?.02:gem?.10:platinum?.18:.26,liquid:0,observer:null};rankScene=scene;
  function paint(){scene.paintCount++;if(bounceLocation!==null)gl.uniform1i(bounceLocation,scene.bounces);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(angle,scene.rotation);if(kind==='gold'){gl.uniform1f(liquidTime,scene.liquid);gl.uniform3fv(centers,goldCenters(scene.liquid))}gl.drawElements(gl.TRIANGLES,drawGeo.indices.length,gl.UNSIGNED_SHORT,0)}
  function tick(now){scene.frame=0;if(rankScene!==scene||document.hidden||!scene.visible||reduced)return;if(!scene.last||now-scene.last>=(compact?48:32)){const elapsed=scene.last?now-scene.last:0,dt=Math.min(elapsed,gem?500:80);if(gem&&elapsed&&!compact){if(elapsed>65){scene.slowFrames++;scene.fastFrames=0;if(scene.slowFrames>=2){if(scene.lod<2){scene.lod++;drawGeo=gemLod(geo,scene.lod);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,drawGeo.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,drawGeo.indices,gl.STATIC_DRAW);host.dataset.renderTriangles=String(drawGeo.indices.length/3)}else if(scene.bounces>2)scene.bounces--;else if(canvas.width>(cleanGem?300:224)){const size=Math.max(cleanGem?300:224,Math.round(canvas.width*.88));canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}scene.slowFrames=0}}else{scene.slowFrames=0;if(elapsed<43)scene.fastFrames++;else scene.fastFrames=0;if(scene.fastFrames>=60&&scene.bounces<(phone?(cleanGem&&lowDevice?2:3):5)){scene.bounces++;scene.fastFrames=0}}host.dataset.optics=String(scene.bounces)}scene.rotation+=dt*(kind==='base'?.00105:kind==='gold'?.00024:.00031);if(kind==='gold')scene.liquid+=dt*.00145;scene.last=now;paint()}scene.frame=requestAnimationFrame(tick)}
  function resume(){if(rankScene!==scene)return;cancelAnimationFrame(scene.frame);scene.frame=0;scene.last=0;if(!document.hidden&&scene.visible&&!reduced)scene.frame=requestAnimationFrame(tick)}
  scene.visibility=resume;document.addEventListener('visibilitychange',resume);
  scene.lost=e=>{e.preventDefault();host.dataset.ready='false';stopRankModel()};canvas.addEventListener('webglcontextlost',scene.lost);
  if('IntersectionObserver'in window){scene.observer=new IntersectionObserver(entries=>{const visible=entries[0]?.isIntersecting!==false;if(visible!==scene.visible){scene.visible=visible;resume()}});scene.observer.observe(host)}
  paint();host.dataset.ready='true';host.dataset.vertices=String(geo.vertices.length/(kind==='base'?8:6));host.dataset.triangles=String(geo.indices.length/3);if(kind==='base')host.dataset.particles=String(geo.particles);if(gem){host.dataset.opticsMode=fastOptics?'accelerated-fragment':'fragment';host.dataset.facets=String(geo.facetCount);host.dataset.renderTriangles=String(drawGeo.indices.length/3)}resume()
 }catch(e){host.dataset.ready='false';host.dataset.error='renderer unavailable';if(rankScene)stopRankModel();else gl?.getExtension('WEBGL_lose_context')?.loseContext()}
}
