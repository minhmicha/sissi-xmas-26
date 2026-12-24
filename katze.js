/* Yuna und Mika: Netz mit Skelett (katzen.js), Fell als Schalen, Farben nach Fotos im Shader. */
{
const T=THREE,D2=Math.PI/180;
const dec=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
const noise=(()=>{const n=64,d=new Uint8Array(n*n*n);let s=12345;for(let i=0;i<d.length;i++){s=Math.imul(s,1664525)+1013904223|0;d[i]=s>>>24}const t=new T.Data3DTexture(d,n,n,n);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t})();
const GL_COMMON=`
uniform highp sampler3D uN;uniform vec3 uH;uniform float uS;uniform vec3 uE;uniform float uEr;
float nz(vec3 p){return texture(uN,p/64.).r;}
float fb(vec3 p){return nz(p)*.55+nz(p*2.03+7.)*.3+nz(p*4.1+3.)*.15;}
float isHead(vec3 p){vec3 q=(p-uH)/uS;return max(smoothstep(.200,.182,length((q-vec3(.02,-.008,0.))*vec3(.95,1.,.96))),smoothstep(.0,.03,q.y)*step(-.2,q.x));}
vec3 hq(vec3 p){return (p-uH)/uS;}
float earM(vec3 q){return smoothstep(.166,.180,length((q-vec3(-.002,.010,0.))*vec3(1.,1.,.96)))*smoothstep(.06,.09,q.y)*smoothstep(.03,.05,abs(q.z))*smoothstep(.062,.035,q.x);}
`;
const FURLEN=`
float furLen(vec3 p,vec3 n){vec3 q=hq(p);float h=isHead(p);p.y+=.045;
 float b=mix(.024,.031,smoothstep(.62,.45,p.y));
 b=mix(b,.038,smoothstep(.36,.5,p.x)*smoothstep(.95,.7,p.y)*smoothstep(.45,.6,p.y));
 float leg=smoothstep(.36,.22,p.y);b=mix(b,.014,leg);b=mix(b,.009,smoothstep(.11,.04,p.y));
 b=mix(b,.030,smoothstep(-.5,-.6,p.x)*smoothstep(.5,.58,p.y));
 float f=mix(.03,.009,smoothstep(-.02,.13,q.x));f=mix(f,.028,smoothstep(.10,.14,abs(q.z))*smoothstep(.12,.0,q.x)*smoothstep(.08,-.02,q.y));
 f=mix(f,.007,earM(q));
 float nose=smoothstep(.022,.014,length((q-vec3(.186,-.0265,0.))*vec3(1.,1.45,1.05)));f*=1.-nose;
 f*=1.-.8*smoothstep(.040,.018,length((q-vec3(.160,-.056,0.))*vec3(.4,1.1,.8)));vec3 e=vec3(q.xy,abs(q.z))-uE;f*=smoothstep(uEr*.95,uEr*1.5,length(e));
 return mix(b,f*uS,h);}
vec3 comb(vec3 p,vec3 n){vec3 q=hq(p);p.y+=.045;vec3 c=vec3(-1.,-.35,0.);c=mix(c,vec3(-.15,-1.,0.),smoothstep(.45,.3,p.y));c=mix(c,vec3(-1.,0.,0.),smoothstep(-.5,-.56,p.x));
 vec3 f=normalize(q-vec3(.175,-.025,0.));f=mix(f,vec3(0.,1.,sign(q.z)*.3),earM(q));c=mix(c,f,isHead(p));c-=n*dot(c,n);return c;}
`;
const PAINT={
mika:`
vec3 paint(vec3 p,vec3 n,out float inner){vec3 q=hq(p);float h=isHead(p),az=abs(q.z);p.y+=.045;vec3 W=vec3(.93,.90,.87);
 float w=(fb(p*34.)-.5)*.10;float t=nz(p*vec3(120.,300.,300.));
 vec3 br=mix(vec3(.27,.17,.13),vec3(.115,.075,.065),smoothstep(.35,.75,t));vec3 bk=vec3(.018,.015,.018);
 vec3 c=W;
 /* Flecken auf Rücken, Flanke, Schenkel */
 float s=p.z>0.?1.:-1.;
 float a=length((p-vec3(-.02,.70,s*.10))*vec3(.95,1.25,1.))-.155-w*1.3;
 float b=length((p-vec3(-.40,.60,s*.13))*vec3(1.1,.9,1.))-.145-w*1.3;
 float d=length((p-vec3(-.22,.40,s*.16))*vec3(1.,.8,1.))-.05-w;
 float bd=min(min(a,b),d);vec3 pc=mix(br,bk*2.2,smoothstep(.02,.16,-bd)*.35);c=mix(c,pc,smoothstep(.014,-.014,bd));
 float tl=smoothstep(-.47,-.52,p.x+w*.3)*smoothstep(.50,.58,p.y);c=mix(c,bk*(.7+t*.9),tl);
 /* Kopf: braune Kappe an den Ohren, weiße Blesse, schwarzer Punkt */
 vec3 H=W;float cap=max(.052+max(0.,.06-q.y)*.9-az+w*.35, .052-q.y-max(0.,az-.09)*.65+w*.3);cap=max(cap,q.x-.135);
 vec3 cc=mix(br*1.15,bk*1.6,smoothstep(.10,.055,az)*smoothstep(.09,.125,q.y));H=mix(H,cc,smoothstep(.008,-.008,cap));
 float dot1=length(vec2((q.y-.093)*.62,(q.z-.003)*1.25))-.0095+step(q.x,.0);H=mix(H,bk*2.,smoothstep(.004,-.003,dot1+w*.05));
 float sm=smoothstep(.02,.0,abs(q.z-.028)+abs(q.y-.012)*.5)*.25;H=mix(H,vec3(.45,.42,.42),sm*smoothstep(.12,.15,q.x));
 float ea=earM(q);vec3 f=normalize(vec3(.8,0.,.6*sign(q.z)));inner=ea*smoothstep(.05,.45,dot(n,f));
 vec3 out1=mix(br*1.1,vec3(.80,.70,.65),smoothstep(.15,.21,q.y));H=mix(H,out1,ea);
 vec3 in1=mix(vec3(.80,.36,.31),vec3(.86,.53,.46),smoothstep(.14,.27,q.y));H=mix(H,in1,inner);
 vec3 e=vec3(q.xy,az)-uE;float rim=length(e)/uEr;H=mix(H,vec3(.42,.24,.23),smoothstep(1.22,1.06,rim)*.8);
 return mix(c,H,h);}
vec3 noseCol(){return vec3(.84,.36,.37);}`,
yuna:`
vec3 paint(vec3 p,vec3 n,out float inner){vec3 q=hq(p);float h=isHead(p),az=abs(q.z);p.y+=.045;vec3 W=vec3(.90,.87,.83);
 float w=(fb(p*30.)-.5);float t=nz(p*vec3(110.,300.,300.));
 vec3 bk=mix(vec3(.022,.017,.014),vec3(.20,.135,.085),smoothstep(.55,.82,t)*.75);
 vec3 og=mix(vec3(.27,.095,.022),vec3(.43,.19,.055),t);
 float m=fb(vec3(p.x*13.,p.y*10.+p.x*5.,p.z*10.)+21.)+.10*sin(p.x*17.+p.y*9.);
 vec3 c=mix(bk,og,smoothstep(.525,.60,m+w*.16));
 float st=smoothstep(.5,.9,sin(p.x*46.+p.y*14.+w*7.));c=mix(c,vec3(.016,.012,.011),st*.45*(1.-smoothstep(.52,.56,m)));
 float s=p.z>0.?1.:-1.;
 float wh=min(p.y-.475-w*.12-smoothstep(.1,-.4,p.x)*-.05, 9.);
 wh=min(wh,.40-p.x+max(0.,p.y-.60)*.55+w*.10+smoothstep(.06,.16,abs(p.z))*.07);
 wh=min(wh,(p.x>.1?p.y-.40:p.y-.27)+w*.10);
 float tl=smoothstep(-.44,-.5,p.x)*smoothstep(.50,.58,p.y);wh=mix(wh,.2,tl);
 c=mix(c,W,smoothstep(.014,-.014,wh));
 /* Kopf */
 float m2=fb(vec3(q.x*13.,q.y*16.,q.z*13.)+4.);vec3 H=mix(bk,og,smoothstep(.50,.55,m2+.09*smoothstep(-.02,.05,q.z)*smoothstep(.16,.02,q.y)-.03));
 float str=smoothstep(.35,.8,sin(az*165.+.6+q.x*8.))*smoothstep(.055,.085,q.y)*(1.-earM(q));H=mix(H,vec3(.014,.011,.010),str*.85);
 float ck=smoothstep(.45,.85,sin((q.y+q.x*.45)*120.))*smoothstep(.085,.11,az)*smoothstep(.08,.03,q.y);H=mix(H,vec3(.016,.012,.011),ck*.6);
 float fl=q.y-(.085-az*2.1);fl=max(fl,-(q.x-.02));float bz=az-.012-max(0.,.05-q.y)*.42+w*.012;bz=max(bz,.06-q.x);bz=max(bz,q.y-.115);
 float mz=length((q-vec3(.16,-.062,0.))*vec3(.8,1.,.90))-.070+w*.02;float chn=max(q.y+.075-q.x*.12+w*.035,-.12-q.x);
 float wf=min(min(bz,mz),chn);H=mix(H,W,smoothstep(.007,-.007,wf));
 float ea=earM(q);vec3 f=normalize(vec3(.8,0.,.6*sign(q.z)));inner=ea*smoothstep(.05,.45,dot(n,f));
 H=mix(H,mix(bk,og,.18)*1.3,ea);H=mix(H,mix(vec3(.50,.27,.23),vec3(.40,.28,.25),smoothstep(.12,.2,q.y)),inner);
 vec3 e=vec3(q.xy,az)-uE;float rim=length(e)/uEr;H=mix(H,vec3(.012,.009,.009),smoothstep(1.26,1.08,rim));{vec2 u=vec2(az-uE.z,q.y-uE.y)/uEr,A=vec2(.55,.72),D=vec2(1.25,.72);float t=clamp(dot(u-A,D)/dot(D,D),0.,1.);float ld=length(u-A-D*t)-.34*(1.-t);H=mix(H,vec3(.012,.009,.009),smoothstep(.10,.0,ld)*step(.02,q.x));}H=mix(H,og*1.1,smoothstep(.28,.0,abs(rim-1.5))*.35*(1.-smoothstep(.007,-.007,wf)));
 return mix(c,H,h);}
vec3 noseCol(){return vec3(.62,.27,.24);}`};
const FACE=`
 float inn;vec3 col=paint(vP,normalize(vNo),inn);vec3 q=hq(vP);float hh_=isHead(vP);
 float ns=smoothstep(.0215,.0175,length((q-vec3(.186,-.0245+max(0.,abs(q.z)-.006)*-.35,0.))*vec3(.9,1.6,1.08)))*hh_;
 col=mix(col,noseCol(),ns);
 float nst=smoothstep(.0058,.0035,length((vec3(q.xy,abs(q.z))-vec3(.199,-.029,.008))*vec3(.4,1.6,1.1)));col=mix(col,vec3(.05,.02,.02),nst*hh_);
 float az=abs(q.z),ph=smoothstep(.0026,.0010,az)*step(q.y,-.036)*step(-.054,q.y);
 float sy=-.0525-.9*az+56.*az*az;float sm=smoothstep(.0036,.0016,abs(q.y-sy))*step(az,.0235);
 col=mix(col,vec3(.07,.035,.03),max(ph,sm)*.85*hh_*step(.13,q.x));`;
const irisTex=(inn,out,pw,ph)=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#120e0e';x.fillRect(0,0,1024,512);x.translate(512,256);const R=188;
  let g=x.createRadialGradient(0,0,20,0,0,R);g.addColorStop(0,inn);g.addColorStop(.62,out);g.addColorStop(.9,out);g.addColorStop(1,'#0d0b0c');x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill();
  for(let i=0;i<260;i++){const a=i*2.399,r0=40+(i*37%40),r1=110+(i*53%70);x.strokeStyle=i%2?'#ffffff1c':'#00000022';x.lineWidth=2;x.beginPath();x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);x.lineTo(Math.cos(a+.05)*r1,Math.sin(a+.05)*r1);x.stroke()}
  x.fillStyle='#050406';x.beginPath();x.ellipse(0,0,pw,ph,0,0,7);x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const LOOK={yuna:{iris:['#d3c878','#7f8038',84,132],lid:'#2a1c14',shell:1},mika:{iris:['#cfe4f2','#6f9cbc',88,130],lid:'#c9b3ab',shell:1}};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
window.Katze=function(key,scene,shells){
  const K=KATZEN[key],L=LOOK[key],g=new T.BufferGeometry(),pq=dec(K.p,Int16Array),pos=new Float32Array(pq.length);for(let i=0;i<pq.length;i++)pos[i]=pq[i]/20000;
  const n4=dec(K.n,Int8Array),nv=pos.length/3,nor=new Float32Array(nv*3),ao=new Float32Array(nv);for(let i=0;i<nv;i++){for(let k=0;k<3;k++)nor[i*3+k]=n4[i*4+k]/127;ao[i]=n4[i*4+3]/127}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('ao',new T.BufferAttribute(ao,1));
  g.setAttribute('skinIndex',new T.BufferAttribute(dec(K.s,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(dec(K.w,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(dec(K.i,Uint16Array),1));
  const U={uN:{value:noise},uH:{value:new T.Vector3(...K.head)},uS:{value:K.hd},uE:{value:new T.Vector3((K.eyes[1][0]-K.head[0])/K.hd,(K.eyes[1][1]-K.head[1])/K.hd,K.eyes[1][2]/K.hd)},uEr:{value:K.er/K.hd},uW:{value:new T.Vector3()}};
  const mat=shell=>{const m=new T.MeshStandardMaterial({roughness:.82,metalness:0});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='attribute float ao;varying vec3 vP,vNo;varying float vH,vA,vL;'+GL_COMMON.replace('uniform highp sampler3D uN;','uniform highp sampler3D uN;uniform vec3 uW;')+FURLEN+'\n'+s.vertexShader.replace('#include <begin_vertex>',`vP=position;vNo=normal;vA=ao;float L_=furLen(position,normal);vL=L_;
      ${shell?`vH=(float(gl_InstanceID)+1.)/${shells.toFixed(1)};vec3 cb=comb(position,normal);vec3 dr=normalize(normal+cb*(.55+.75*vH)+vec3(0.,-.18*vH,0.));vec3 transformed=position+dr*L_*vH;`:'vH=0.;vec3 transformed=position;'}`);
    s.fragmentShader='varying vec3 vP,vNo;varying float vH,vA,vL;'+GL_COMMON+PAINT[key]+'\n'+s.fragmentShader.replace('#include <color_fragment>',`
      ${shell?`if(vL<.0015)discard;float dn=nz(vP*290.)*.66+nz(vP*150.+9.)*.34;if(dn<mix(.22,.80,pow(vH,.85)))discard;`:''}
      ${FACE}
      float cl=nz(vP*60.+3.);col*=.86+.28*cl;
      float rt=${shell?'mix(.50,1.12,vH)':'mix(.95,.55,clamp(vL/.02,0.,1.))'};
      diffuseColor.rgb=col*rt*mix(.42,1.,vA);`)
     .replace('#include <opaque_fragment>',`float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=col*fr*${shell?'.55*vH':'.1'};
      outgoingLight+=inn*vec3(.10,.025,.015)*hh_;
      #include <opaque_fragment>`)};m.customProgramCacheKey=()=>key+shell+shells;return m};
  const bones=K.bones.map(b=>{const o=new T.Bone();o.name=b[0];return o}),B={};
  K.bones.forEach((b,i)=>{const p=b[1]<0?[0,0,0]:K.bones[b[1]][2];bones[i].position.set(b[2][0]-p[0],b[2][1]-p[1],b[2][2]-p[2]);if(b[1]>=0)bones[b[1]].add(bones[i]);B[b[0]]=bones[i]});
  const root=new T.Group();root.add(bones[0]);scene.add(root);root.updateMatrixWorld(true);
  const skel=new T.Skeleton(bones),core=new T.SkinnedMesh(g,mat(0));core.castShadow=true;core.receiveShadow=false;core.frustumCulled=false;root.add(core);core.bind(skel,new T.Matrix4());
  const ig=new T.InstancedBufferGeometry();ig.index=g.index;for(const k in g.attributes)ig.setAttribute(k,g.attributes[k]);ig.instanceCount=shells;
  const fur=new T.SkinnedMesh(ig,mat(1));fur.frustumCulled=false;root.add(fur);fur.bind(skel,new T.Matrix4());
  /* Augen */
  const hb=K.bones[4][2],tex=irisTex(...L.iris),eyes=K.eyes.map((e,i)=>{const s=i?1:-1,o=new T.Group();o.position.set(e[0]-hb[0],e[1]-hb[1],e[2]);o.rotation.x=-s*(key=='yuna'?.30:.10);o.scale.set(1,key=='yuna'?.95:1.02,1.06);B.head.add(o);
    const ball=new T.Mesh(new T.SphereGeometry(K.er,40,28),new T.MeshPhysicalMaterial({map:tex,roughness:.25,clearcoat:1,clearcoatRoughness:.04,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.22}));o.add(ball);
    const gl=new T.Mesh(new T.SphereGeometry(K.er*.21,16,12),new T.MeshBasicMaterial({color:'#ffffff'}));gl.position.set(K.er*.86,K.er*.42,-K.er*.02);gl.scale.set(.5,1.1,.9);const hold=new T.Group();hold.rotation.y=-s*.42;hold.add(gl);o.add(hold);
    const g2=gl.clone();g2.scale.multiplyScalar(.45);g2.position.set(K.er*.88,-K.er*.30,K.er*.22);hold.add(g2);
    const lid=new T.Mesh(new T.SphereGeometry(K.er*1.07,28,12,0,Math.PI*2,0,Math.PI*.5),new T.MeshStandardMaterial({color:L.lid,roughness:.95,side:T.DoubleSide}));const lh=new T.Group();lh.rotation.y=-s*.3;lh.add(lid);o.add(lh);return{ball,lid,s,hold}});
  /* Schnurrhaare */
  const wm=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85});for(const s of[-1,1])for(let i=0;i<7;i++){const r=i/6,a=new T.Vector3(.150-.02*(i%2),-.040-.020*r,s*(.040+.008*(i%2))),len=.12+.05*Math.sin(r*3.1),b=a.clone().add(new T.Vector3(-.05-.03*r,.055-.11*r,s*len*.6)),c=a.clone().add(new T.Vector3(-.13-.05*r,.045-.17*r,s*len));
    const h=v=>v.multiplyScalar(K.hd).add(new T.Vector3(...K.head)).sub(new T.Vector3(...hb));const m=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(h(a),h(b),h(c)),10,.0013,4),wm);B.head.add(m)}
  /* ---- Haltung ---- */
  const bp={};K.bones.forEach(b=>bp[b[0]]=[b[2],b[3]]);const v=(n)=>{const[a,b]=bp[n];return[b[0]-a[0],b[1]-a[1]]},len=n=>Math.hypot(...v(n)),ang=n=>Math.atan2(v(n)[1],v(n)[0]);
  const rot=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)],off=(a,b)=>[bp[b][0][0]-bp[a][0][0],bp[b][0][1]-bp[a][0][1]];
  /* hx hy  ph ps pc pn  | vorne L x y f, R | hinten L x y f, R | Schwanz: Grund, Bogen, Seite */
  const F4=(ph,x0,y0,l,A,st)=>{ph=(ph%1+1)%1;if(ph<st){const k=ph/st;return[x0+A*(1-2*k),y0,k>.75?-(k-.75)*130:0]}const k=(ph-st)/(1-st);return[x0-A+2*A*(k*k*(3-2*k)),y0+Math.sin(k*Math.PI)*l,-75*Math.sin(k*Math.PI)*(1-k*.8)]};
  const sitz=[-.24,.195,45,-15,-11,8, .285,.08,0,.30,.08,0, .02,.05,60,.02,.05,60, -38,2,30],sn=Math.sin,mx=Math.max;
  const mit=(o,...v)=>{o=o.slice();for(let i=0;i<v.length;i+=2)o[v[i]]=v[i+1];return o};
  const S={
    stand:()=>[-.36,.555,0,0,0,2, .325,.08,0,.325,.08,0, -.36,.05,0,-.36,.05,0, -42,-7,0],
    walk:(c)=>{const d=key=='yuna',l=d?.075:.11,j=d?0:.03*sn(c.ph*4.1);return[-.36,.545+(d?.006:.016)*Math.cos(c.ph*4*Math.PI),d?0:2.5*sn(c.ph*6.28),0,0,d?4:0].concat(F4(c.ph+.25,.325,.08,l,c.stride,.62),F4(c.ph+.75+j,.325,.08,l,c.stride,.62),F4(c.ph+.5,-.36,.05,l*.75,c.stride,.62),F4(c.ph+j,-.36,.05,l*.75,c.stride,.62),d?[-58,-11,0]:[-38,-9,0])},
    lauf:(c)=>{const k=sn(c.ph*6.28);return[-.36,.53+.035*sn(c.ph*6.28+1),7*k,-9*k,-7*k,4].concat(F4(c.ph,.36,.08,.13,.23,.42),F4(c.ph+.12,.36,.08,.13,.23,.42),F4(c.ph+.5,-.32,.05,.12,.25,.42),F4(c.ph+.6,-.32,.05,.12,.25,.42),[-12,-4,0])},
    sit:()=>sitz,
    /* Pfoten: putzen, winken, tatzen, Milchtritt */
    putzen:(c)=>{const k=sn(c.t*4.2);return mit(sitz,5,2,6,.50+.02*k,7,.60+.055*k,8,75+25*k)},
    winken:(c)=>{const k=sn(c.t*2.4);return mit(sitz,6,.52,7,.44+.045*k,8,-28+30*k)},
    tatzen:(c)=>{const k=sn(c.t*8.5),q=mx(0,k),z=mx(0,sn(c.t*8.5+2.6)*sn(c.t*1.3));return mit(sitz,2,48,9,.40+.20*q,10,.36+.26*q+mx(0,c.hp)*.2,11,-45+95*q,6,.29+.22*z,7,.08+.34*z,8,-40*z)},
    kneten:(c)=>{const k=sn(c.t*5.2);return mit(sitz,3,-13+2*k,6,.32+.03*mx(0,k),7,.08+.085*mx(0,k),8,-55*mx(0,k),9,.32+.03*mx(0,-k),10,.08+.085*mx(0,-k),11,-55*mx(0,-k))},
    strecken:(c)=>[-.34,.555+.01*sn(c.t*3),-23,-5,4,26, .60,.075,0,.57,.075,0, -.36,.05,0,-.36,.05,0, -84,-10,0],
    platsch:()=>[-.34,.47,-31,-8,6,16, .63,.075,8,.56,.075,-8, -.50,.05,12,-.38,.05,0, -72,4,0],
    crouch:(c)=>[-.36,.45+.008*sn(c.t*17),-9,-3,5,12, .35,.08,0,.31,.08,0, -.29,.05,22,-.31,.05,22, -22,-4,8*sn(c.t*9)],
    rear:(c)=>{const u=c.str;return[-.30,.47+u*.05,60+u*8,8,4,-14, c.px+.05*u,c.py+.10*sn(c.t*13)*u,c.pf,c.px-.03,c.py-.10*sn(c.t*13+.8)*u-.04,c.pf, -.33,.05,-4,-.38,.05,-4, -72,-9,0]}};
  const c={key,root,B,eyes,core,fur,ph:Math.random(),stride:.13,str:0,px:.5,py:.95,pf:60,w:{stand:0,walk:0,lauf:0,sit:1,crouch:0,rear:0,putzen:0,winken:0,tatzen:0,kneten:0,strecken:0,platsch:0},schuettel:0,goal:'sit',look:null,lookW:1,blink:2+Math.random()*3,lid:0,happy:0,t:Math.random()*9,rate:7,yaw:0,hy:0,hp:0};
  const q1=new T.Quaternion,q2=new T.Quaternion,E=new T.Euler,vv=new T.Vector3;
  const leg=(u,l,f,J,Tg,phi,bend,pA,flat)=>{ /* zwei Knochen plus Fuß */
    const L1=len(u),L2=len(l);let dx=Tg[0]-J[0],dy=Tg[1]-J[1],d=Math.hypot(dx,dy);const m=L1+L2-.002,mi=Math.abs(L1-L2)+.01;d=Math.min(m,Math.max(mi,d));const a=Math.atan2(dy,dx),A=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d))));
    const a1=a+bend*A,kx=J[0]+Math.cos(a1)*L1,ky=J[1]+Math.sin(a1)*L1,tx=J[0]+Math.cos(a)*d,ty=J[1]+Math.sin(a)*d,a2=Math.atan2(ty-ky,tx-kx);
    const r1=wrap(a1-ang(u)),r2=wrap(a2-ang(l));B[u].rotation.z=wrap(r1-pA);B[l].rotation.z=wrap(r2-r1);B[f].rotation.z=wrap(phi-r2)};
  c.pose=dt=>{c.t+=dt*(key=='yuna'?.72:1);let P=null,sum=0;for(const k in c.w){c.w[k]+=((k==c.goal?1:0)-c.w[k])*(1-Math.exp(-c.rate*dt));if(c.w[k]>.002){const x=S[k](c),w=c.w[k];sum+=w;P=P?P.map((q,i)=>q+x[i]*w):x.map(q=>q*w)}}P=P.map(q=>q/sum);
    const br=Math.sin(c.t*2.1)*.004,[hx,hy]=[P[0],P[1]+br],p0=P[2]*D2,p1=p0+P[3]*D2,p2=p1+P[4]*D2+br*.6,p3=p2+P[5]*D2;
    B.hips.position.set(hx,hy,0);B.hips.rotation.z=p0;B.spine.rotation.z=p1-p0;B.chest.rotation.z=p2-p1;const sway=Math.sin(c.ph*2*Math.PI)*c.w.walk*(key=='mika'?1.7:1.15);B.hips.rotation.y=sway*.05;B.chest.rotation.y=-sway*.06;B.hips.rotation.x=sway*.03;
    let s=[hx,hy],o=rot(off('hips','spine'),p0);s=[s[0]+o[0],s[1]+o[1]];o=rot(off('spine','chest'),p1);const ch=[s[0]+o[0],s[1]+o[1]];
    ['L','R'].forEach((k,i)=>{let j=rot(off('chest','fu'+k),p2);const e=6+i*3;leg('fu'+k,'fl'+k,'fp'+k,[ch[0]+j[0],ch[1]+j[1]],[P[e],P[e+1]],P[e+2]*D2,c.w.rear>.5?-1:-1,p2);
      j=rot(off('hips','bu'+k),p0);const h=12+i*3,phi=P[h+2]*D2,b0=bp['bp'+k],m=rot([-.36-b0[0][0],.05-b0[0][1]],phi);leg('bu'+k,'bl'+k,'bp'+k,[hx+j[0],hy+j[1]],[P[h]-m[0],P[h+1]-m[1]],phi,1,p0)});
    /* Pfoten seitlich: zum Mund, zur Laufstegmitte */
    const cw=key=='yuna'?c.w.walk*.10:-c.w.walk*.04,zm=c.w.putzen*.42+c.w.winken*.10;B.fuL.rotation.y=-zm;B.fuR.rotation.y=c.w.tatzen*(.12+.2*Math.sin(c.t*8.5));B.fuL.rotation.x=-cw;B.fuR.rotation.x=cw;B.buL.rotation.x=-cw;B.buR.rotation.x=cw;
    /* Kopf schaut */
    let ty=0,tp=0;if(c.look){root.updateMatrixWorld();vv.copy(c.look);root.worldToLocal(vv);const nx=ch[0]+.36,ny=ch[1]+.33;ty=Math.atan2(-vv.z,vv.x-nx);tp=Math.atan2(vv.y-ny,Math.hypot(vv.x-nx,vv.z));if(Math.abs(ty)>2.4)ty=0;ty=Math.max(-1.35,Math.min(1.35,ty));tp=Math.max(-.7,Math.min(.62,tp))}
    if(c.w.putzen>.4){ty=.22;tp=-.42+.13*Math.sin(c.t*4.2)}if(c.w.strecken>.4)tp=.25;c.schuettel=Math.max(0,c.schuettel-dt);
    const k=1-Math.exp(-(key=='mika'?8:4.5)*dt);c.hy+=(ty-c.hy)*k;c.hp+=(tp-c.hp)*k;
    B.neck.rotation.set(0,c.hy*.35,p3-p2+c.hp*.25);q1.copy(B.hips.quaternion).multiply(B.spine.quaternion).multiply(B.chest.quaternion).multiply(B.neck.quaternion);
    E.set(c.schuettel*.75*Math.sin(c.t*34)+(key=='mika'?Math.max(-.2,Math.min(.2,Math.sin(c.t*.9)*.3)):Math.sin(c.t*.6)*.02)+(c.tilt||0),c.hy,c.hp,'YZX');q2.setFromEuler(E);B.head.quaternion.copy(q1.invert()).multiply(q2);
    const tw=Math.max(0,Math.sin(c.t*1.3+(key=='mika'?2:0))-.97)*9;B.earL.rotation.set(tw*.5,0,tw*.4);B.earR.rotation.set(0,0,Math.max(0,Math.sin(c.t*.9+1)-.98)*9);
    c.blink-=dt;if(c.blink<-.16)c.blink=1.8+Math.random()*4;c.happy=Math.max(0,c.happy-dt);const sh=c.blink<0?1:c.happy>0?.98:(key=='yuna'?.46:0);c.lid+=(sh-c.lid)*(1-Math.exp(-28*dt));
    if(c.w.putzen>.5||c.schuettel>.1)c.lid=Math.max(c.lid,.8);eyes.forEach(e=>{e.lid.rotation.z=1.25-c.lid*1.75;e.ball.rotation.y=e.s*(key=='mika'?.13:-.17)+Math.max(-.2,Math.min(.2,(ty-c.hy)*.6));e.ball.rotation.z=Math.max(-.2,Math.min(.2,(tp-c.hp)*.6))});
    /* Schwanz */
    const tz=P[18]*D2,tc=P[19]*D2,ts=P[20]*D2;for(let i=0;i<7;i++){const b=B['t'+i];b.rotation.z=(i?tc:tz-(0))+Math.sin(c.t*1.7-i*.55)*.05;b.rotation.y=(i?ts*(1-c.w.walk):ts*.6)+Math.sin(c.t*1.25-i*.6)*.09*(1-c.w.sit*.6)}
  };
  return c};
}
