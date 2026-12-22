/* Lõi bộ lọc + chỉnh màu + làm đẹp da/mặt + chỉnh dáng cho app dựng video.
   - Vẽ bằng WebGL trên máy người dùng, dùng chung cho xem trước và xuất.
   - Nhận diện mặt/dáng bằng MediaPipe (vendor/mediapipe), tải khi cần, không gửi ảnh ra ngoài.
   Toạ độ: "đơn vị A" = pixel nguồn / cạnh dài nguồn, gốc trên-trái. */
(()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;

/* ---------- bộ lọc ---------- */
const PK=['br','ct','sa','vib','tmp','tint','hl','sd','fade','mono','s0','s1','s2','h0','h1','h2'];
// g: nhóm, p: thông số, sh/hi: ám màu vùng tối/vùng sáng, vg: tối góc, gr: hạt
const L=(n,g,p,sh,hi)=>({n,g,p:{...p,...(sh?{s0:sh[0],s1:sh[1],s2:sh[2]}:{}),...(hi?{h0:hi[0],h1:hi[1],h2:hi[2]}:{})}});
const GROUPS=[['da','Da sáng'],['tuoi','Tươi'],['han','Hàn Quốc'],['phim','Phim'],['vintage','Vintage'],['am','Đồ ăn & ấm'],['bw','Đen trắng']];
const LOOKS={none:{n:'Gốc',g:'',p:{}},
 bright:L('Sáng da','da',{br:.22,ct:-.03,vib:.08,sd:.12}),
 milk:L('Sữa hồng','da',{br:.2,ct:-.08,sa:-.06,tint:.14,fade:.12},null,[.02,-.005,.01]),
 porcelain:L('Da sứ','da',{br:.26,ct:.02,sa:-.14,tmp:-.12,sd:.12}),
 peach:L('Đào tơ','da',{br:.16,vib:.16,tmp:.1,tint:.12},null,[.025,.005,-.01]),
 clear:L('Trong trẻo','da',{br:.14,ct:.06,vib:.12,tmp:-.06,hl:-.1,sd:.16}),
 vivid:L('Tươi sáng','tuoi',{br:.06,ct:.1,sa:.12,vib:.4}),
 crisp:L('Sắc nét','tuoi',{br:.05,ct:.2,vib:.25,sd:.08}),
 summer:L('Nắng hè','tuoi',{br:.1,ct:.05,vib:.35,tmp:.18},[0,.01,.02],[.03,.015,-.02]),
 sky:L('Trời xanh','tuoi',{br:.1,ct:.06,vib:.4,tmp:-.2},[0,.01,.03]),
 candy:L('Kẹo ngọt','tuoi',{br:.14,sa:.08,vib:.3,tint:.18,fade:.08}),
 seoul:L('Seoul','han',{br:.16,ct:-.06,sa:-.14,tmp:-.08,fade:.14},[0,.01,.025],[.01,.005,0]),
 cream:L('Kem','han',{br:.15,ct:-.08,sa:-.12,tmp:.12,fade:.16},null,[.02,.012,-.012]),
 fade:L('Nhạt','han',{br:.1,ct:-.14,sa:-.14,fade:.2}),
 mist:L('Sương mai','han',{br:.16,ct:-.12,sa:-.2,tmp:-.14,fade:.18},[.01,.012,.03]),
 lilac:L('Tím mơ','han',{br:.12,ct:-.06,sa:-.06,tint:.1,fade:.12},[.02,0,.045],[.012,-.004,.02]),
 cinema:L('Điện ảnh','phim',{ct:.16,sa:-.06,vg:.3},[-.03,.012,.035],[.045,.012,-.035]),
 teal:L('Xanh & cam','phim',{ct:.12,vib:.15},[-.045,.02,.045],[.05,.015,-.045]),
 portra:L('Phim Portra','phim',{br:.08,ct:-.02,sa:-.05,tmp:.1,fade:.1,gr:.2},[.005,.012,.005],[.025,.012,-.012]),
 fuji:L('Phim Fuji','phim',{br:.04,ct:.08,vib:.1,fade:.08,gr:.18},[-.01,.022,.012],[.005,.012,0]),
 night:L('Đêm phố','phim',{br:.03,ct:.18,sa:-.05,tmp:-.2,vg:.35},[-.01,.005,.05],[.03,.005,.01]),
 cool:L('Lạnh','phim',{br:.05,ct:.03,sa:.04,tmp:-.34}),
 retro:L('Hoài cổ','vintage',{ct:-.08,sa:-.22,tmp:.3,fade:.16,vg:.25,gr:.2},[.03,.012,-.02],[.03,.018,-.035]),
 y90:L('Thập niên 90','vintage',{br:.05,ct:.08,sa:-.12,fade:.18,gr:.35},[.02,0,.035],[.03,.018,-.03]),
 polaroid:L('Polaroid','vintage',{br:.12,ct:-.1,sa:-.1,fade:.22,vg:.18},[.01,.02,.035],[.035,.025,-.02]),
 ccd:L('Máy CCD','vintage',{br:.12,ct:.16,vib:.15,tmp:-.12,gr:.3},[.01,0,.03]),
 brown:L('Nâu trầm','vintage',{ct:.05,sa:-.32,tmp:.24,fade:.12,vg:.22},[.03,.012,-.01],[.02,.008,-.02]),
 warm:L('Ấm','am',{br:.05,vib:.14,tmp:.32}),
 yummy:L('Ngon miệng','am',{br:.1,ct:.08,sa:.08,vib:.35,tmp:.18}),
 sunset:L('Hoàng hôn','am',{ct:.05,vib:.2,tmp:.3,tint:.12,vg:.15},[.02,-.005,.02],[.05,.015,-.03]),
 cafe:L('Cà phê','am',{ct:.03,sa:-.18,tmp:.24,fade:.1,vg:.2},[.02,.008,-.012],[.02,.01,-.02]),
 bw:L('Đen trắng','bw',{mono:1,ct:.1}),
 noir:L('Tương phản cao','bw',{mono:1,ct:.36,vg:.35,gr:.2}),
 silver:L('Bạc mềm','bw',{mono:1,br:.12,ct:-.08,fade:.14}),
 sepia:L('Nâu cổ','bw',{mono:1,ct:.02,fade:.1},[.035,.012,-.02],[.04,.018,-.04])};
// phòng khi máy không có WebGL
const cssOf=id=>{const p=(LOOKS[id]||LOOKS.none).p;return Object.keys(p).length?`brightness(${(1+(p.br||0)*.7).toFixed(2)}) contrast(${(1+(p.ct||0)-(p.fade||0)*.4).toFixed(2)}) saturate(${p.mono?0:(1+(p.sa||0)+(p.vib||0)*.6).toFixed(2)})${(p.tmp||0)>.05?` sepia(${(p.tmp*.8).toFixed(2)})`:''}`:'none'};

/* ---------- WebGL ---------- */
const VS='attribute vec2 a;varying vec2 v;uniform float fl;void main(){v=a*.5+.5;if(fl>.5)v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}';
const H='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;\nfloat lum(vec3 c){return dot(c,vec3(.299,.587,.114));}\n';
const FS_WARP=H+`uniform sampler2D src,m1,m2,dsp;uniform vec2 A;uniform float hasMask,hasDsp,hasLeg,hasBody,hasFace,fallback;
uniform vec4 bAx,bSz,bK;uniform float bSl;uniform vec4 seg[8];uniform vec2 segK[8];uniform float lo[6],ls[6];
uniform vec4 fA,fS,fK,fK2,e1,e2,nz,mo;uniform vec3 ref;uniform vec4 mouths[4];uniform vec4 mk,mk2;uniform vec3 lipC;
float ply(float y){float r=ls[5];for(int i=0;i<5;i++){if(y>=lo[i]&&y<=lo[i+1])r=mix(ls[i],ls[i+1],(y-lo[i])/max(lo[i+1]-lo[i],1e-5));}return r;}
vec2 dg(vec2 q){vec4 t=texture2D(dsp,(q+.5)/128.);return (vec2(t.r*255.*256.+t.g*255.,t.b*255.*256.+t.a*255.)/65535.-.5)*.5;}
float bell(float x,float a,float c,float b){return smoothstep(a,c,x)*(1.-smoothstep(c,b,x));}
float fall(float u){return 1.-smoothstep(1.,2.1,abs(u));}
vec2 toSrc(vec2 p){
 if(hasDsp>.5){vec2 g=clamp(p/A*128.-.5,vec2(0.),vec2(126.999)),i=floor(g),f=g-i;p+=mix(mix(dg(i),dg(i+vec2(1.,0.)),f.x),mix(dg(i+vec2(0.,1.)),dg(i+vec2(1.,1.)),f.x),f.y);}
 if(hasLeg>.5){float e=.012*A.y;p.y=(ply(clamp(p.y-e,0.,A.y))+ply(clamp(p.y,0.,A.y))+ply(clamp(p.y+e,0.,A.y))+(p.y<e||p.y>A.y-e?ply(p.y)*3.:0.))/(p.y<e||p.y>A.y-e?6.:3.);}
 if(hasBody>.5){vec2 ex=bAx.zw,ey=vec2(-ex.y,ex.x),d=p-bAx.xy;float V=dot(d,ey)/bSz.x,x=dot(d,ex),o=0.;
  o+=x*bK.x*bell(V,.18,.68,1.12)*fall(x/bSz.y);
  o+=x*bK.y*bell(V,.72,1.1,1.6)*fall(x/bSz.w);
  o+=x*bK.z*bell(V,-.2,.06,.42)*fall(x/bSz.z);
  o+=x*bK.w*smoothstep(-.12,.2,V)*(1.-smoothstep(bSl,bSl+.4,V))*fall(x/bSz.z);
  p+=ex*o;vec2 s=vec2(0.);
  for(int i=0;i<8;i++){if(segK[i].y!=0.){vec2 a=seg[i].xy,b=seg[i].zw,ab=b-a;float l=max(length(ab),1e-4);vec2 t=ab/l,n=vec2(-t.y,t.x),q=p-a;float u=dot(q,t)/l,w=dot(q,n);s+=n*w*segK[i].y*smoothstep(-.12,.2,u)*(1.-smoothstep(.8,1.12,u))*fall(w/segK[i].x);}}
  p+=s;}
 if(hasFace>.5){vec2 ex=fA.zw,ey=vec2(-ex.y,ex.x),c=fA.xy+ey*fS.y*.15,d=p-c;float r=length(d)/fS.z;p+=d*fK2.x*(1.-smoothstep(1.,2.,r));
  d=p-fA.xy;float x=dot(d,ex),u=x/fS.x,V=dot(d,ey)/fS.y;
  float ox=x*fall(u)*(fK.x*smoothstep(-.35,.6,V)*(1.-smoothstep(1.05,1.8,V))+fK.y*bell(V,.35,.95,1.6));
  float oy=fS.y*(1.-smoothstep(.8,1.7,abs(u)))*(fK.z*bell(V,.5,1.05,1.9)+fK.w*bell(V,-1.9,-.95,-.2));
  p+=ex*ox+ey*oy;
  vec2 q=p-e1.xy;float z=min(dot(q,q)/(e1.z*e1.z),1.);p-=q*e1.w*(1.-z)*(1.-z);q=p-e2.xy;z=min(dot(q,q)/(e2.z*e2.z),1.);p-=q*e2.w*(1.-z)*(1.-z);
  q=p-nz.xy;vec2 k=vec2(dot(q,ex),dot(q,ey)*.7)/nz.z;z=min(dot(k,k),1.);p+=ex*dot(q,ex)*nz.w*(1.-z)*(1.-z);
  q=p-mo.xy;z=min(dot(q,q)/(mo.z*mo.z),1.);p+=q*mo.w*(1.-z)*(1.-z);}
 return p;}
void main(){vec2 uv=clamp(toSrc(v*A)/A,vec2(.0005),vec2(.9995));vec3 c=texture2D(src,uv).rgb;float a=0.;
 float l=lum(c);vec2 cc=vec2((c.b-l)*.564,(c.r-l)*.713);
 if(fallback>.5){a=(1.-smoothstep(.04,.085,distance(cc,vec2(-.07,.09))))*smoothstep(.15,.35,l);}
 if(hasMask>.5){vec3 m=texture2D(m1,uv).rgb,n=texture2D(m2,uv).rgb;float rl=lum(ref);vec2 rc=vec2((ref.b-rl)*.564,(ref.r-rl)*.713);float d=distance(cc,rc),dk=smoothstep(.25,.5,l/max(rl,.05));
  a=max(m.r*(1.-smoothstep(.11,.2,d)),m.g*.9*(1.-smoothstep(.045,.09,d)))*dk;
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),wh=n.r*(1.-smoothstep(.22,.45,sat))*smoothstep(.22,.5,l),mt=0.;
  for(int i=0;i<4;i++)if(mouths[i].z>0.)mt=max(mt,1.-smoothstep(.9,1.2,distance(uv*A,mouths[i].xy)/mouths[i].z));
  float wt=wh*mix(mk.x,mk.y,mt);vec3 w=mix(c,vec3(l),.75);c=mix(c,1.-(1.-w)*(1.-w*.35),wt);
  c+=(ref-c)*n.g*mk.z*.85*smoothstep(-.04,.08,rl-l)*step(.001,rl);
  vec3 lp=lipC*(.45+l*1.05);lp=mix(lp,vec3(1.),smoothstep(.72,1.,l)*.6);c=mix(c,lp,m.b*mk.w*.72);
  c=mix(c,c*mix(vec3(1.),lipC*.5+vec3(.62,.5,.5),.75),n.b*mk2.x*.6*dk);}
 gl_FragColor=vec4(clamp(c,0.,1.),a);}`;
const FS_DOWN=H+'uniform sampler2D t;uniform vec2 px;void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)s+=texture2D(t,v+(vec2(float(i),float(j))-1.5)*.25*px);gl_FragColor=s/16.;}';
const FS_BLUR=H+'uniform sampler2D t;uniform vec2 d;void main(){vec4 s=texture2D(t,v)*.16;float w=.16;for(int i=1;i<=6;i++){float k=exp(-float(i*i)/14.)*.16;s+=(texture2D(t,v+d*float(i))+texture2D(t,v-d*float(i)))*k;w+=2.*k;}gl_FragColor=s/w;}';
const FS_DEV=H+'uniform sampler2D t,m;void main(){float d=lum(texture2D(t,v).rgb)-lum(texture2D(m,v).rgb);gl_FragColor=vec4(vec3(min(d*d*16.,1.)),1.);}';
const FS_FIN=H+`uniform sampler2D t,dn,mn,vr;uniform vec2 px,A;uniform float hasSkin,sm,bl,wh,ev,fk,shp,vg,gr,seed;uniform vec3 ref;uniform float f[16],g[16];
vec3 grade(vec3 c,float p[16]){
 c=p[0]>=0.?1.-pow(max(1.-c,0.),vec3(1.+p[0]*1.5)):c*(1.+p[0]*.8);
 float l=lum(c);c+=p[6]*.45*smoothstep(.45,1.,l)*(p[6]>0.?1.-c:c);c+=p[7]*.55*(1.-smoothstep(0.,.55,l))*(p[7]>0.?sqrt(max(c,0.))*.5:c);
 c=(c-.5)*(1.+p[1])+.5;c=clamp(c,0.,1.);
 c*=vec3(1.+p[4]*.2,1.+p[4]*.02,1.-p[4]*.24)*vec3(1.+p[5]*.09,1.-p[5]*.08,1.+p[5]*.03);
 l=lum(c);float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,max(0.,1.+p[2]+p[3]*(1.-s)));
 c=mix(c,vec3(lum(c)),p[9]);l=clamp(lum(c),0.,1.);
 c+=vec3(p[10],p[11],p[12])*(1.-l)*(1.-l)*1.6+vec3(p[13],p[14],p[15])*l*1.4;
 c=c*(1.-p[8]*.45)+p[8]*.19;return clamp(c,0.,1.);}
void main(){vec4 s=texture2D(t,v);vec3 c=s.rgb;
 if(hasSkin>.5){float m=s.a;vec3 D=texture2D(dn,v).rgb,M=texture2D(mn,v).rgb;float V=texture2D(vr,v).r;
  float e=mix(.004,.05,sm);float k=V/(V+e);vec3 det=c-D,q=mix(M,c,k)+det*(1.-k)*mix(.75,.38,sm);vec3 o=c;c=mix(c,q,m*min(1.,sm*1.6));
  float dl=lum(M)-lum(o),rd=(o.r-o.g)-(M.r-M.g);float sp=max(smoothstep(.018,.07,dl)*(1.-smoothstep(.26,.4,dl)),smoothstep(.02,.07,rd))*(1.-smoothstep(.12,.45,V));
  c=mix(c,M+det*.3,sp*m*bl);
  float l=lum(c),rl=lum(ref);vec3 tone=ref+(l-rl);c=mix(c,tone,ev*.5*m*step(.01,rl));
  vec3 w=1.-pow(max(1.-c,0.),vec3(1.+wh*.62));w=mix(w,vec3(lum(w)),wh*.16);w+=vec3(.012,.0,.012)*wh;c=mix(c,w,m*(1.-.6*smoothstep(.75,1.,l)));}
 if(shp>0.){vec3 b=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;c+=(s.rgb-b)*shp*1.6*(1.-.75*s.a*hasSkin);}
 c=clamp(c,0.,1.);c=mix(c,grade(c,f),fk);c=grade(c,g);
 vec2 q=(v-.5)*A*1.5;c*=1.-vg*smoothstep(.25,1.15,length(q))*.85;
 c+=(fract(sin(dot(floor(v/px/1.5)+seed,vec2(12.9898,78.233)))*43758.5453)-.5)*gr*.16;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
let gl=null,glc=null,PR={},quad,dead=false,lastKey='';
const TX={};// tên → {t,fb,w,h}
function prog(fs){const p=gl.createProgram();for(const[ty,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));const u={};return{p,u:n=>n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))}}
function init(){if(gl||dead)return!!gl;try{glc=document.createElement('canvas');gl=glc.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw new Error('no webgl');
  glc.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;PR={};Object.keys(TX).forEach(k=>delete TX[k]);lastKey=''},{once:true});
  PR={warp:prog(FS_WARP),down:prog(FS_DOWN),blur:prog(FS_BLUR),dev:prog(FS_DEV),fin:prog(FS_FIN)};
  quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);return true}catch(e){console.warn('Beauty: không dùng được WebGL',e);gl=null;dead=true;return false}}
function tex(n){let o=TX[n];if(!o){o=TX[n]={t:gl.createTexture(),w:0,h:0};gl.bindTexture(gl.TEXTURE_2D,o.t);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x)}return o}
function fbo(n,w,h){const o=tex(n);if(o.w!==w||o.h!==h){gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);o.w=w;o.h=h;if(!o.fb)o.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0)}return o}
function up(n,s){const o=tex(n);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);return o}
function run(P,out,texs,set){gl.useProgram(P.p);if(out){gl.bindFramebuffer(gl.FRAMEBUFFER,out.fb);gl.viewport(0,0,out.w,out.h)}else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,glc.width,glc.height)}
 gl.uniform1f(P.u('fl'),out?0:1);let i=0;for(const k in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k].t);gl.uniform1i(P.u(k),i++)}gl.activeTexture(gl.TEXTURE0);
 for(const k in set){const x=set[k],u=P.u(k);if(typeof x==='number')gl.uniform1f(u,x);else if(x.v)gl['uniform'+x.n+'fv'](u,x.v);else gl['uniform'+x.length+'fv'](u,x)}
 gl.drawArrays(gl.TRIANGLES,0,3)}
const blur=(a,b,rx,ry)=>{run(PR.blur,b,{t:a},{d:[rx/a.w/2.6,0]});run(PR.blur,a,{t:b},{d:[0,ry/a.h/2.6]})};

/* ---------- mốc khuôn mặt ---------- */
const OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
const EYA=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],EYB=[263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466];
const BRA=[70,63,105,66,107,55,65,52,53,46],BRB=[300,293,334,296,336,285,295,282,283,276];
const LO=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185],LI=[78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191];
const EX=[1,98,327,50,280,151];
const IDX=[...OVAL,...EYA,...EYB,...BRA,...BRB,...LO,...LI,...EX];
const O={};{let o=0;for(const[k,a]of[['oval',OVAL],['ea',EYA],['eb',EYB],['ba',BRA],['bb',BRB],['lo',LO],['li',LI],['ex',EX]]){O[k]=[o,a.length];o+=a.length}}
const NP=IDX.length;

/* ---------- nhận diện (MediaPipe) ---------- */
let mpP=null,mpErr=null;
const base=new URL('vendor/mediapipe/',document.currentScript?document.currentScript.src:location.href).href;
function loadAI(){return mpP||(mpP=(async()=>{const V=await import(base+'vision_bundle.mjs');
  const fs={wasmLoaderPath:base+'vision_wasm_internal.js',wasmBinaryPath:base+'vision_wasm_internal.wasm'};const o=(m,x)=>({baseOptions:{modelAssetPath:base+m,delegate:'CPU'},runningMode:'IMAGE',...x});
  const face=await V.FaceLandmarker.createFromOptions(fs,o('face_landmarker.task',{numFaces:4,minFaceDetectionConfidence:.45}));
  const pose=await V.PoseLandmarker.createFromOptions(fs,o('pose_landmarker_lite.task',{numPoses:2}));mpErr=null;return{face,pose}})().catch(e=>{mpP=null;mpErr=e;throw e}))}
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let cA,cB;
// một khung → {f:[{p,ref,rough}],b}  (p chuẩn hoá 0..1)
async function detect(src,sw,sh){const{face,pose}=await loadAI();const k=Math.min(1,720/Math.max(sw,sh)),w=Math.round(sw*k),h=Math.round(sh*k);
 if(!cA){cA=mkC(w,h);cB=mkC(320,320)}if(cA.width!==w||cA.height!==h){cA.width=w;cA.height=h}const x=cA.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,w,h);
 const poses=pose.detect(cA).landmarks||[];let b=null,best=0;
 for(const L of poses){const vis=L.filter(q=>(q.visibility??1)>.5);if(vis.length<6)continue;const xs=vis.map(q=>q.x*w),ys=vis.map(q=>q.y*h),s=(Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys));if(s>best){best=s;b=L}}
 const out=[];const add=(lm,ox,oy,s)=>{// ox,oy,s: khung cắt theo pixel nguồn
   const p=new Float32Array(NP*2);IDX.forEach((id,i)=>{p[i*2]=(ox+lm[id].x*s[0])/sw;p[i*2+1]=(oy+lm[id].y*s[1])/sh});
   const c=ctr(p),hw=Math.hypot((p[O.oval[0]*2+16]-p[O.oval[0]*2+56])*sw,(p[17]-p[57])*sh)/2;
   if(out.some(f=>Math.hypot((f.c[0]-c[0])*sw,(f.c[1]-c[1])*sh)<Math.max(f.hw,hw)*.9))return;out.push({p,c,hw})};
 for(const lm of face.detect(cA).faceLandmarks||[])add(lm,0,0,[sw,sh]);
 // người đứng xa: mặt nhỏ, cắt riêng vùng đầu theo dáng rồi dò lại
 for(const P of poses){const n=P[0];if((n.visibility??1)<.5)continue;const X=q=>[q.x*sw,q.y*sh],d=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1]);const N=X(n),sl=X(P[11]),sr=X(P[12]);
   if(out.some(f=>Math.hypot(f.c[0]*sw-N[0],f.c[1]*sh-N[1])<f.hw*1.2&&f.hw*k>45))continue;
   const s=Math.max(d(X(P[7]),X(P[8]))*2.6,d(sl,sr)*.95,d(N,[(sl[0]+sr[0])/2,(sl[1]+sr[1])/2])*1.7);const ox=N[0]-s/2,oy=N[1]-s*.52,y=cB.getContext('2d',{willReadFrequently:true});
   y.fillStyle='#777';y.fillRect(0,0,320,320);y.drawImage(src,ox,oy,s,s,0,0,320,320);const r=(face.detect(cB).faceLandmarks||[])[0];if(!r)continue;
   for(let i=out.length-1;i>=0;i--)if(Math.hypot(out[i].c[0]*sw-N[0],out[i].c[1]*sh-N[1])<out[i].hw*1.2)out.splice(i,1);add(r,ox,oy,[s,s])}
 for(const f of out){const y=cB.getContext('2d',{willReadFrequently:true}),s=f.hw*2.6,cx=f.c[0]*sw,cy=f.c[1]*sh;y.drawImage(src,cx-s/2,cy-s/2,s,s,0,0,320,320);const e=O.ex[0];const R=[],ro=[];
   for(const j of[3,4,5]){const px=Math.round(((f.p[(e+j)*2]*sw-cx)/s+.5)*320),py=Math.round(((f.p[(e+j)*2+1]*sh-cy)/s+.5)*320);if(px<9||py<9||px>310||py>310)continue;const d=y.getImageData(px-8,py-8,16,16).data;let a=[0,0,0],l=0,l2=0;for(let i=0;i<d.length;i+=4){a[0]+=d[i];a[1]+=d[i+1];a[2]+=d[i+2];const q=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;l+=q;l2+=q*q}const n=d.length/4;R.push(a.map(q=>q/n/255));ro.push(Math.sqrt(Math.max(0,l2/n-(l/n)**2)))}
   R.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);f.ref=R[R.length>>1]||[.8,.62,.53];f.rough=ro.length?Math.min(...ro):.02;delete f.c;delete f.hw}
 let bp=null;if(b){bp=new Float32Array(99);b.forEach((q,i)=>{bp[i*3]=q.x;bp[i*3+1]=q.y;bp[i*3+2]=q.visibility??1})}
 const z=cB.getContext('2d',{willReadFrequently:true});z.drawImage(src,0,0,48,48);const zd=z.getImageData(0,0,48,48).data;let lm=0;for(let i=0;i<zd.length;i+=4)lm+=zd[i]*.299+zd[i+1]*.587+zd[i+2]*.114;
 return{f:out,b:bp,l:lm/(zd.length/4)/255}}
function ctr(p){let x=0,y=0;const n=O.oval[1];for(let i=0;i<n;i++){x+=p[i*2];y+=p[i*2+1]}return[x/n,y/n]}

/* ---------- đường theo dõi (track) ---------- */
// trk={dt,s:{chỉ số khung:mẫu}} ; ảnh: dt=0, s:{0:mẫu}
const EMPTY={faces:[],body:null};
function build(trk){const ks=Object.keys(trk.s).map(Number).sort((a,b)=>a-b),tr=[];const bs=new Map();let pb=null;
 for(const k of ks){const s=trk.s[k],used=new Set();
  for(const f of s.f){const c=ctr(f.p);let bt=null,bd=.12;for(const T of tr){if(used.has(T)||k-T.last>3)continue;const d=Math.hypot(T.c[0]-c[0],T.c[1]-c[1]);if(d<bd){bd=d;bt=T}}
   if(!bt){bt={m:new Map()};tr.push(bt)}used.add(bt);bt.c=c;bt.last=k;bt.m.set(k,f)}
  if(s.b)bs.set(k,s.b)}
 const jump=(a,b,st)=>{let s=0,n=0;for(let i=0;i<a.length;i+=st){s+=Math.hypot(a[i]-b[i],a[i+1]-b[i+1]);n++}return s/n>.09};
 const smooth=(m,get,st)=>{const o=new Map();for(const[k,v]of m){const a=get(v),r=new Float32Array(a.length);let W=0;for(let j=-2;j<=2;j++){const q=m.get(k+j);if(!q)continue;const b=get(q);if(j&&jump(a,b,st))continue;const w=[.5,.25,.1][Math.abs(j)];W+=w;for(let i=0;i<a.length;i++)r[i]+=b[i]*w}for(let i=0;i<a.length;i++)r[i]/=W;o.set(k,r)}return o};
 const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
 trk.faces=tr.map(T=>{const v=[...T.m.values()];return{p:smooth(T.m,x=>x.p,2),ref:[0,1,2].map(i=>med(v.map(x=>x.ref[i]))),rough:med(v.map(x=>x.rough)),n:v.length}});trk.body=smooth(bs,x=>x,3);trk.jump=jump;return trk}
function lerpAt(trk,m,t,st){const g=trk.dt?t/trk.dt:0,i=Math.floor(g),f=g-i,a=m.get(i),b=m.get(i+1);if(a&&b){if(trk.jump(a,b,st))return[f<.5?a:b,1];const r=new Float32Array(a.length);for(let j=0;j<r.length;j++)r[j]=mix(a[j],b[j],f);return[r,1]}
 if(a)return[a,trk.dt?1-f:1];if(b)return[b,f];return null}
function sample(trk,t){if(!trk||!trk.faces)return EMPTY;const faces=[];for(const T of trk.faces){const r=lerpAt(trk,T.p,t,2);r&&faces.push({p:r[0],w:r[1],ref:T.ref})}const b=lerpAt(trk,trk.body,t,3);return{faces,body:b?{p:b[0],w:b[1]}:null}}

/* ---------- hình học từ mốc ---------- */
function geom(smp,sw,sh){const mx=Math.max(sw,sh),ax=sw/mx,ay=sh/mx;const F=smp.faces.map(f=>{const P=i=>[f.p[i*2]*ax,f.p[i*2+1]*ay],mean=([o,n])=>{let x=0,y=0;for(let i=0;i<n;i++){const q=P(o+i);x+=q[0];y+=q[1]}return[x/n,y/n]};
   const a=mean(O.ea),b=mean(O.eb);let ex=[b[0]-a[0],b[1]-a[1]];const l=Math.hypot(...ex)||1e-4;ex=[ex[0]/l,ex[1]/l];const ey=[-ex[1],ex[0]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1],sub=(p,q)=>[p[0]-q[0],p[1]-q[1]];
   const L=P(28),R=P(8),mid=[(L[0]+R[0])/2,(L[1]+R[1])/2],ce=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=dot(sub(mid,ce),ex),c=[ce[0]+ex[0]*q,ce[1]+ex[1]*q],hw=Math.max(.004,Math.abs(dot(sub(R,L),ex))/2),h=Math.max(.004,dot(sub(P(18),ce),ey));
   const e=O.ex[0],nt=P(e),al=P(e+1),ar=P(e+2),yaw=Math.abs(dot(sub(nt,mid),ex))/hw,lip=mean(O.lo),lw=Math.hypot(...sub(P(O.lo[0]),P(O.lo[0]+10)));
   return{f,P,a,b,ex,ey,c,hw,h,nose:[(al[0]+ar[0])/2,(al[1]+ar[1])/2],yk:1-clamp((yaw-.4)/.45,0,1),lip,lw,ew:l*.45}}).sort((x,y)=>y.hw-x.hw);
 let B=null;if(smp.body){const b=smp.body.p,P=i=>[b[i*3]*ax,b[i*3+1]*ay],V=i=>b[i*3+2]>.5&&b[i*3+1]<1.02&&b[i*3+1]>-.02&&b[i*3]>-.05&&b[i*3]<1.05;const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
   const sh_=V(11)&&V(12),hp=V(23)&&V(24);B={P,V,w:smp.body.w,sh:sh_,hip:hp,ank:V(27)&&V(28),knee:V(25)&&V(26)};
   if(sh_){B.S=m(P(11),P(12));B.sw=d(P(11),P(12))}if(sh_&&hp){B.H=m(P(23),P(24));B.L=Math.max(.01,d(B.S,B.H));const ey=[(B.H[0]-B.S[0])/B.L,(B.H[1]-B.S[1])/B.L];B.ex=[ey[1],-ey[0]];B.tw=Math.max(B.sw*.46,B.L*.27)}
   // khuôn mặt của người chính
   if(F.length>1){const n=P(0);F.sort((x,y)=>Math.hypot(x.c[0]-n[0],x.c[1]-n[1])-Math.hypot(y.c[0]-n[0],y.c[1]-n[1]))}}
 return{ax,ay,F,B}}
// tỉ lệ cơ thể trẻ em: thân ngắn so với mặt
const isKid=G=>{const f=G.F[0],B=G.B;if(!f||!B||!B.sh)return false;if(B.ank&&B.L){const y=(B.P(27)[1]+B.P(28)[1])/2;if(y-B.H[1]>B.L*1.1)return(y-f.c[1])/f.h<10.8}return B.sw/f.hw/2<1.85&&(!B.L||B.L/f.h<3.7)};

/* ---------- mặt nạ da / môi / mắt ---------- */
let M1,M2;
function masks(G){const mx=Math.max(G.ax,G.ay),fw=G.F[0]?G.F[0].hw*2:.1,sz=clamp(Math.round(170/fw),384,1024),w=Math.round(G.ax/mx*sz),h=Math.round(G.ay/mx*sz);if(!M1){M1=mkC(w,h);M2=mkC(w,h)}
 for(const c of[M1,M2])if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=M1.getContext('2d'),y=M2.getContext('2d'),K=w/G.ax;
 for(const c of[x,y]){c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);c.lineCap=c.lineJoin='round'}
 const B=G.B;if(B&&B.sh){x.strokeStyle='#0f0';x.globalAlpha=B.w;const ln=(a,b,r)=>{x.lineWidth=r*2*K;x.beginPath();x.moveTo(a[0]*K,a[1]*K);x.lineTo(b[0]*K,b[1]*K);x.stroke()},u=Math.max(B.sw,B.L?B.L*.55:0);
  for(const[a,b,r]of[[11,13,.2],[13,15,.17],[12,14,.2],[14,16,.17],[15,19,.17],[16,20,.17],[23,25,.3],[25,27,.24],[24,26,.3],[26,28,.24],[27,31,.18],[28,32,.18]])if(B.V(a)&&B.V(b))ln(B.P(a),B.P(b),r*u);
  if(G.F[0]){const f=G.F[0];ln(f.P(18),[B.S[0],B.S[1]+u*.12],Math.max(f.hw*.85,u*.2))}x.globalAlpha=1}
 for(const f of G.F){const w_=f.f.w,poly=(c,[o,n],s,col)=>{let mxx=0,my=0;for(let i=0;i<n;i++){const q=f.P(o+i);mxx+=q[0]/n;my+=q[1]/n}c.beginPath();for(let i=0;i<n;i++){const q=f.P(o+i);c.lineTo((mxx+(q[0]-mxx)*s)*K,(my+(q[1]-my)*s)*K)}c.closePath();c.fillStyle=col;c.fill()};
  const v=Math.round(255*w_);{// nới vùng trán lên chân tóc; tóc tự bị loại vì khác màu da
   x.beginPath();for(let i=0;i<O.oval[1];i++){const q=f.P(i),d=[q[0]-f.c[0],q[1]-f.c[1]],u=-(d[0]*f.ey[0]+d[1]*f.ey[1]),s=u>0?u*.28:0;x.lineTo((f.c[0]+d[0]*1.04-f.ey[0]*s)*K,(f.c[1]+d[1]*1.04-f.ey[1]*s)*K)}x.closePath();x.fillStyle=`rgb(${v},0,0)`;x.fill()}for(const e of[O.ea,O.eb])poly(x,e,1.45,'#000');for(const e of[O.ba,O.bb])poly(x,e,1.15,'#000');poly(x,O.lo,1.1,'#000');poly(x,O.lo,1,`rgb(0,0,${v})`);poly(x,O.li,1,'#000');
  for(const s of[-1,1]){const j=f.P(O.ex[0]+(s<0?3:4)),r=f.hw*.5,g=y.createRadialGradient(j[0]*K,j[1]*K,0,j[0]*K,j[1]*K,r*K);g.addColorStop(0,`rgba(0,0,255,${w_*f.yk})`);g.addColorStop(1,'rgba(0,0,255,0)');y.fillStyle=g;y.beginPath();y.arc(j[0]*K,j[1]*K,r*K,0,7);y.fill()}
  for(const e of[f.a,f.b]){const c=[e[0]+f.ey[0]*f.h*.24,e[1]+f.ey[1]*f.h*.24];y.save();y.translate(c[0]*K,c[1]*K);y.rotate(Math.atan2(f.ex[1],f.ex[0]));y.fillStyle=`rgb(0,${v},0)`;y.beginPath();y.ellipse(0,0,f.ew*.5*K,f.h*.085*K,0,0,7);y.fill();y.restore()}
  poly(y,O.ea,1,`rgb(${v},0,0)`);poly(y,O.eb,1,`rgb(${v},0,0)`);poly(y,O.li,1,`rgb(${v},0,0)`)}
 return{w,h,r:Math.max(1.2,fw*K*.028)}}

/* ---------- kéo đẩy bằng tay ---------- */
const GN=128,lqC=new WeakMap();let lqLast=null;
function bakeLq(lq,ax,ay){let c=lqC.get(lq);if(c)return c;let d,from=0;// nét mới nối tiếp nét cũ thì tính thêm, không làm lại từ đầu
 if(lqLast&&lqLast.lq.length<lq.length&&lqLast.ax===ax&&lqLast.lq.every((s,i)=>s===lq[i])){d=lqLast.d.slice();from=lqLast.lq.length}else d=new Float32Array(GN*GN*2);
 for(let s=from;s<lq.length;s++){const[x0,y0,x1,y1,r]=lq[s],dx=x1-x0,dy=y1-y0,o=d.slice(),cx=(x0+x1)/2,cy=(y0+y1)/2;const at=(x,y,k)=>{x=clamp(x,0,GN-1.001);y=clamp(y,0,GN-1.001);const i=x|0,j=y|0,f=x-i,g=y-j,q=(j*GN+i)*2+k;return mix(mix(o[q],o[q+2],f),mix(o[q+GN*2],o[q+GN*2+2],f),g)};
  for(let j=Math.max(0,((cy-r)/ay*GN-1)|0);j<Math.min(GN,(cy+r)/ay*GN+1);j++)for(let i=Math.max(0,((cx-r)/ax*GN-1)|0);i<Math.min(GN,(cx+r)/ax*GN+1);i++){const x=(i+.5)/GN*ax,y=(j+.5)/GN*ay,z=((x-cx)**2+(y-cy)**2)/(r*r);if(z>=1)continue;const w=(1-z)*(1-z),qx=x-dx*w,qy=y-dy*w,u=qx/ax*GN-.5,v=qy/ay*GN-.5,n=(j*GN+i)*2;d[n]=clamp(at(u,v,0)-dx*w,-.24,.24);d[n+1]=clamp(at(u,v,1)-dy*w,-.24,.24)}}
 const px=new Uint8Array(GN*GN*4);for(let i=0;i<GN*GN;i++)for(let k=0;k<2;k++){const q=Math.round((d[i*2+k]/.5+.5)*65535);px[i*4+k*2]=q>>8;px[i*4+k*2+1]=q&255}
 c={px};lqC.set(lq,c);lqLast={lq,d,ax};return c}
/* chấm mụn: lấp vùng tròn bằng màu da xung quanh */
function heal(x,W,H,sp){const mx=Math.max(W,H);for(const[u,v,r0]of sp){const r=Math.max(2,r0*mx),R=Math.ceil(r*1.5),cx=Math.round(u*mx),cy=Math.round(v*mx),X=Math.max(0,cx-R),Y=Math.max(0,cy-R),w=Math.min(W,cx+R+1)-X,h=Math.min(H,cy+R+1)-Y;if(w<4||h<4)continue;const im=x.getImageData(X,Y,w,h),d=im.data,N=24,ring=[];
  for(let i=0;i<N;i++){const a=i/N*6.2832,s=[0,0,0];let n=0;for(const q of[1.12,1.25,1.38]){const px=clamp(Math.round(cx+Math.cos(a)*r*q)-X,0,w-1),py=clamp(Math.round(cy+Math.sin(a)*r*q)-Y,0,h-1),o=(py*w+px)*4;s[0]+=d[o];s[1]+=d[o+1];s[2]+=d[o+2];n++}ring.push([cx+Math.cos(a)*r*1.12-X,cy+Math.sin(a)*r*1.12-Y,s[0]/n,s[1]/n,s[2]/n])}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=Math.hypot(i+X-cx,j+Y-cy)/r;if(q>=1.1)continue;let a=0,b=0,c=0,W_=0;for(const p of ring){const z=1/((p[0]-i)**2+(p[1]-j)**2+1);W_+=z;a+=p[2]*z;b+=p[3]*z;c+=p[4]*z}const k=q<.75?1:1-(q-.75)/.35,o=(j*w+i)*4,g=(Math.random()-.5)*3;d[o]=mix(d[o],a/W_+g,k);d[o+1]=mix(d[o+1],b/W_+g,k);d[o+2]=mix(d[o+2],c/W_+g,k)}
  x.putImageData(im,X,Y)}}
/* ảnh nguồn: thu về tối đa `cap` px, chấm mụn sẵn, giữ 3 bản gần nhất */
const imC=[];
function prepImg(el,sw,sh,sp,cap){const k=Math.min(1,cap/Math.max(sw,sh)),key=sp&&sp.length?sp:null;let e=imC.find(x=>x.el===el&&x.sp===key&&x.cap===cap);if(e)return e;const w=Math.round(sw*k),h=Math.round(sh*k),c=mkC(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(el,0,0,w,h);if(key)heal(x,w,h,sp);e={el,sp:key,cap,c,w,h,id:++imN};
 if(cap<=2400){imC.unshift(e);if(imC.length>3)imC.pop()}return e}
let imN=0,srcId=0;

/* ---------- vẽ một khung ---------- */
const SKIN=['sm','bl','wh','ev'],MAKE=['eb','tw','ub','lip','bls'],FACE=['slim','vl','chin','fore','eye','nose','mouth','head'],BODY=['thin','waist','hip','shd','arm','leg','legl'];
const any=(o,ks)=>!!o&&ks.some(k=>o[k]);
const needAI=c=>any(c.bt,[...SKIN,...MAKE,...FACE,...BODY]);
const active=c=>!!((c.filter&&c.filter!=='none'&&LOOKS[c.filter])||any(c.adj,Object.keys(c.adj||{}))||needAI(c)||(c.lq&&c.lq.length)||(c.sp&&c.sp.length));
const LIPS=[['#c8384a','Đỏ cổ điển'],['#d9596b','Hồng đất'],['#e0607f','Hồng'],['#d8654a','Cam đào'],['#a8463f','Nâu đất'],['#8f2a3c','Đỏ rượu']];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const arr16=p=>new Float32Array(PK.map(k=>p[k]||0));
/* o: {el,image,sw,sh,mw,mh (cỡ cần vẽ),c (đoạn),smp,fallback,noShape,cap,t} → canvas đã xử lý hoặc null */
function render(o){if(!init()||gl.isContextLost())return null;const c=o.c,bt=c.bt||{},cap=o.cap||2048;
 const mts=gl.getParameter(gl.MAX_TEXTURE_SIZE);let q=Math.min(1,Math.max(o.mw/o.sw,o.mh/o.sh),Math.min(cap,mts)/Math.max(o.sw,o.sh));const W=Math.max(2,Math.round(o.sw*q)),Hh=Math.max(2,Math.round(o.sh*q));
 let im=null;if(o.image){im=prepImg(o.el,o.sw,o.sh,c.sp,Math.min(cap,mts));const key=[im.id,W,Hh,c.filter,c.fk,JSON.stringify(c.adj||0),JSON.stringify(bt),(c.lq||[]).length,JSON.stringify((c.lq||[]).slice(-1)),o.noShape?1:0,o.fallback?1:0,o.smp?1:0,o.smp&&o.smp.faces.length].join('|');if(key===lastKey)return glc;lastKey=key}else lastKey='';
 if(glc.width!==W||glc.height!==Hh){glc.width=W;glc.height=Hh}
 if(!im||srcId!==im.id){up('src',im?im.c:o.el);srcId=im?im.id:0}
 const smp=o.smp||EMPTY,G=geom(smp,o.sw,o.sh),A=[G.ax,G.ay],has=G.F.length>0||!!(G.B&&G.B.sh),skin=any(bt,SKIN),mk=any(bt,MAKE),n=k=>(bt[k]||0)/100;
 const f0=G.F[0],B=G.B,ref=f0?f0.f.ref:[0,0,0],z4=[0,0,0,0];
 const set={A,hasMask:0,hasDsp:0,hasLeg:0,hasBody:0,hasFace:0,fallback:o.fallback&&skin?1:0,ref},tx={src:TX.src};
 if(has&&(skin||mk)&&f0){const m=masks(G);up('m1',M1);up('m2',M2);const a=fbo('m1b',m.w,m.h),b=fbo('mt',m.w,m.h),d=fbo('m2b',m.w,m.h);const bl=(s,t)=>{run(PR.blur,b,{t:s},{d:[m.r/m.w/2.6,0]});run(PR.blur,t,{t:b},{d:[0,m.r/m.h/2.6]})};bl(TX.m1,a);bl(TX.m2,d);tx.m1=a;tx.m2=d;set.hasMask=1;
  set.mk=[n('eb'),n('tw'),n('ub'),n('lip')];set.mk2=[n('bls'),0,0,0];set.lipC=hex(bt.lipc||LIPS[1][0]);const mo=new Float32Array(16);G.F.slice(0,4).forEach((f,i)=>{mo.set([f.lip[0],f.lip[1],f.lw*.7],i*4)});set.mouths={n:4,v:mo}}
 if(!o.noShape){
  if(c.lq&&c.lq.length&&o.image){const k=bakeLq(c.lq,G.ax,G.ay),t=tex('dsp');if(t.px!==k.px){gl.bindTexture(gl.TEXTURE_2D,t.t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,GN,GN,0,gl.RGBA,gl.UNSIGNED_BYTE,k.px);t.px=k.px}tx.dsp=t;set.hasDsp=1}
  if(B&&any(bt,BODY)){const w=B.w;
   if(B.L){set.hasBody=1;set.bAx=[...B.S,...B.ex];const hw=B.tw;set.bSz=[B.L,hw,Math.max(B.sw*.68,hw),hw*1.12];set.bK=[n('waist')*.21*w,-n('hip')*.16*w,-n('shd')*.16*w,n('thin')*.14*w];set.bSl=B.ank?(Math.max(B.P(27)[1],B.P(28)[1])-B.S[1])/B.L:2.2;
    const sg=new Float32Array(32),sk=new Float32Array(16),u=Math.max(B.sw,B.L*.6);[[11,13,.16,'arm'],[13,15,.13,'arm'],[12,14,.16,'arm'],[14,16,.13,'arm'],[23,25,.23,'leg'],[25,27,.17,'leg'],[24,26,.23,'leg'],[26,28,.17,'leg']].forEach(([a,b,r,k],i)=>{if(!bt[k]||!B.V(a)||!B.V(b))return;sg.set([...B.P(a),...B.P(b)],i*4);sk.set([r*u,n(k)*.24*w],i*2)});set.seg={n:4,v:sg};set.segK={n:2,v:sk}}
   if(bt.legl&&B.hip){const hip=B.P(23)[1]*.5+B.P(24)[1]*.5,ft=B.ank?Math.max(B.P(27)[1],B.P(28)[1],B.V(31)?B.P(31)[1]:0,B.V(32)?B.P(32)[1]:0)+.01:G.ay;
    if(ft-hip>.08){const top=Math.max(0,(f0?f0.c[1]-f0.h*1.5:Math.min(B.S[1]-B.sw*.9,hip-.05))),grow=n('legl')*.2*w*(ft-hip),bot=Math.max(0,G.ay-ft);let u=Math.min(grow,top*.55),dn=ft>=G.ay-.012?grow-u:Math.min(grow-u,bot*.6);
     if(u+dn>.001){set.hasLeg=1;const e=1e-4,lo=[0,Math.max(e,top-u),hip-u,Math.max(hip-u+e,ft+dn),G.ay+dn+.01,G.ay+dn+.02],ls=[0,Math.max(e,top),hip,ft,ft>=G.ay-.012?ft+.01:G.ay,G.ay];if(ft<G.ay-.012){lo[4]=G.ay;lo[5]=G.ay+.01}set.lo={n:1,v:new Float32Array(lo)};set.ls={n:1,v:new Float32Array(ls)}}}}}
  if(f0&&any(bt,FACE)){const w=f0.f.w,y=f0.yk*w;set.hasFace=1;set.fA=[...f0.c,...f0.ex];set.fS=[f0.hw*1.04,f0.h,Math.max(f0.h*1.35,f0.hw*1.45),0];
   set.fK=[n('slim')*.17*y,n('vl')*.2*y,-n('chin')*.16*w,n('fore')*.15*w];set.fK2=[n('head')*.16*w,0,0,0];const er=f0.ew*.95;set.e1=[...f0.a,er,n('eye')*.24*y];set.e2=[...f0.b,er,n('eye')*.24*y];set.nz=[...f0.nose,f0.hw*.42,n('nose')*.34*y];set.mo=[...f0.lip,f0.lw*.95,-n('mouth')*.22*y]}}
 for(const[k,d]of[['m1','src'],['m2','src'],['dsp','src']])if(!tx[k])tx[k]=TX[d];
 const wp=fbo('warp',W,Hh);run(PR.warp,wp,tx,set);
 const fin={px:[1/W,1/Hh],A,ref,hasSkin:0,sm:n('sm'),bl:n('bl'),wh:n('wh'),ev:n('ev')*(f0?1:0)};const ft={t:wp};
 if(skin&&(set.hasMask||set.fallback)){const fw=(f0?f0.hw*2:.16)*Math.max(W,Hh),k=clamp(110/fw,.08,1),w=Math.max(8,Math.round(W*k)),h=Math.max(8,Math.round(Hh*k)),r=Math.max(2,fw*k*mix(.035,.06,n('sm')));
  const D=fbo('dn',w,h),T=fbo('tmp',w,h),M=fbo('mn',w,h),V=fbo('vr',w,h);run(PR.down,D,{t:wp},{px:[1/w,1/h]});run(PR.blur,T,{t:D},{d:[r/w/2.6,0]});run(PR.blur,M,{t:T},{d:[0,r/h/2.6]});run(PR.dev,V,{t:D,m:M},{});blur(V,T,r*.7,r*.7);Object.assign(ft,{dn:D,mn:M,vr:V});fin.hasSkin=1}
 else Object.assign(ft,{dn:wp,mn:wp,vr:wp});
 const lk=(LOOKS[c.filter]||LOOKS.none).p,ad=c.adj||{},fk=c.fk??1,aj={};for(const k in ad)aj[k]=ad[k]/100;const S_={br:.4,ct:.5,sa:.8,vib:.8,tmp:.8,tint:.8,hl:1,sd:1,fade:.6};for(const k in S_)if(aj[k])aj[k]*=S_[k];
 Object.assign(fin,{fk,f:{n:1,v:arr16(lk)},g:{n:1,v:arr16(aj)},shp:aj.shp||0,vg:(lk.vg||0)*fk+(aj.vg||0)*.8,gr:(lk.gr||0)*fk*.6+(aj.gr||0)*.8,seed:o.image?1:Math.floor((o.t||0)*24)%97});
 run(PR.fin,null,ft,fin);return glc}

/* ---------- AI tự chỉnh ---------- */
function auto(trk,o){// o:{sw,sh,kid}
 const ks=Object.keys(trk.s).map(Number),n=ks.length;const done=[],tips=[];let F=0,Bn=0,ank=0,kid=0,L=0;
 for(const k of ks){const G=geom(sample(trk,k*trk.dt),o.sw,o.sh);if(G.F.length)F++;if(G.B&&G.B.L){Bn++;if(G.B.ank)ank++}if(isKid(G))kid++}
 const lum=ks.reduce((a,k)=>a+(trk.s[k].l??.5),0)/(n||1),adj={};if(lum<.4){adj.br=Math.round(clamp((.46-lum)*140,8,30));adj.sd=Math.round(adj.br*.8);done.push(`Ánh sáng: khung hơi tối nên nâng sáng ${adj.br}%, màu quần áo giữ nguyên tông`)}
 const bt={},main=trk.faces.slice().sort((a,b)=>b.n-a.n)[0];if(!F&&!Bn)return{bt,adj,done,tips:['Không thấy người trong khung nên AI giữ nguyên. Anh có thể chọn bộ lọc hoặc chỉnh màu bằng tay.'],none:true};
 const child=o.kid===true||o.kid!==false&&kid>=Math.max(1,(F||n)*.5);
 if(F&&main){L=main.ref[0]*.299+main.ref[1]*.587+main.ref[2]*.114;bt.sm=child?18:Math.round(clamp(28+main.rough*900,28,58));bt.bl=child?15:50;bt.wh=Math.round(child?clamp((.72-L)*60,6,18):clamp((.82-L)*85,10,36));bt.ev=child?12:30;if(!child){bt.ub=30;bt.eb=15;bt.tw=20}
  done.push(`Da: mịn ${bt.sm}%, trắng ${bt.wh}%, đều màu ${bt.ev}%, mờ mụn ${bt.bl}% (vẫn giữ lỗ chân lông)`);if(!child)done.push('Mờ quầng thâm, sáng mắt, trắng răng nhẹ')}
 else tips.push('Không thấy rõ mặt nên AI chưa làm da và nét mặt.');
 if(child)tips.push('AI thấy tỉ lệ người giống trẻ em nên chỉ làm da rất nhẹ, không chỉnh mặt và dáng.');
 else{if(F){Object.assign(bt,{slim:22,vl:14,eye:10,nose:10});done.push('Nét mặt: thon mặt, V-line, mắt to, mũi thon ở mức nhẹ')}
  if(Bn>=n*.3){Object.assign(bt,{waist:22,thin:12,arm:12});done.push('Dáng: thon người, eo và tay nhẹ');if(ank>=n*.3){bt.legl=28;bt.leg=12;done.push('Kéo dài chân nhẹ')}else tips.push('Không thấy trọn chân nên chưa kéo dài chân.');tips.push('Nếu sau lưng có vạch thẳng (cửa, gạch, tủ), nhìn lại cạnh eo; thấy cong thì giảm eo.')}
  else if(F)tips.push('Không thấy trọn thân người nên chưa chỉnh dáng.')}
 return{bt,adj,done,tips,child}}

window.Beauty={LOOKS,GROUPS,LIPS,cssOf,render,active,needAI,detect,build,sample,geom,isKid,auto,loadAI,SKIN,MAKE,FACE,BODY,any,ok:()=>init(),err:()=>mpErr};
})();
