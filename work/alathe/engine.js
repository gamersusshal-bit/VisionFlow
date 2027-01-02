// Alathe 3D: a small WebGL2 viewer for machined parts. Studio light is computed, nothing is downloaded for it.
// Soft shadows come from 24 light directions, kept with the part, so they stay smooth while it turns.
(() => {
const ND = 24, SM = 320;
const DIRS = (() => { const o = []; for (let i = 0; i < ND; i++) { const z = .08 + .9 * (i + .5) / ND, a = i * 2.39996 + .4, r = Math.sqrt(1 - z * z); o.push([r * Math.cos(a), r * Math.sin(a), z]) } return o })();
const COMMON = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DArrayShadow;
#define PI 3.14159265
`;
// the photo studio: big soft boxes, dark boards beside them so that steel gets crisp edges
const STUDIO = `uniform float uDark;
float bx(vec3 d,float az,float el,float w,float h,float s){float A=atan(d.y,d.x)-az;A=atan(sin(A),cos(A));float E=asin(clamp(d.z,-1.,1.))-el;float k=max(cos(el),.15);return smoothstep(w+s,w-s,abs(A)*k)*smoothstep(h+s,h-s,abs(E));}
vec3 studio(vec3 d){float z=d.z;
 vec3 L=mix(vec3(.34,.365,.36),vec3(.92,.95,.95),smoothstep(-.1,.95,z));L=mix(L,vec3(.46,.49,.48),smoothstep(.02,-.5,z));
 vec3 D=mix(vec3(.050,.080,.071),vec3(.13,.18,.165),smoothstep(-.1,1.,z));D=mix(D,vec3(.055,.095,.083),smoothstep(-.05,-.7,z));
 vec3 c=mix(L,D,uDark);
 float f=-1.5708; // the camera stands here
 float flags=max(bx(d,f-.98,.26,.22,.60,.12),max(bx(d,f+1.05,.24,.26,.58,.12),bx(d,f,.0,.62,.20,.14)));c=mix(c,c*mix(.10,.5,uDark),flags*.94);
 c=mix(c,c*.30,bx(d,f+2.6,1.1,.5,.25,.3)*(1.-uDark));
 float s1=bx(d,f+.35,1.02,.46,.17,.13),s2=bx(d,f-1.58,.40,.17,.50,.07),s3=bx(d,f+1.78,.36,.13,.52,.07),s4=bx(d,f+3.1,.62,.60,.18,.14);
 c+=vec3(3.3,3.35,3.3)*s1*s1*mix(1.,1.25,uDark)+vec3(3.3,3.35,3.3)*s2*mix(1.,.9,uDark)+vec3(2.5,2.62,2.58)*s3*mix(1.,.95,uDark)+vec3(1.5,1.56,1.52)*s4*mix(.8,1.1,uDark)+uDark*(vec3(.95,1.02,.98)*bx(d,f+.15,-.62,.75,.13,.16)+vec3(.55,.62,.59)*bx(d,f-.4,.12,.9,.10,.12));
 return c;}
`;
const FSQ = COMMON + `void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const PREF = COMMON + STUDIO + `uniform float uR;uniform vec2 uS;uniform float uEnc;out vec4 o;
float vdc(uint b){b=(b<<16u)|(b>>16u);b=((b&0x55555555u)<<1u)|((b&0xAAAAAAAAu)>>1u);b=((b&0x33333333u)<<2u)|((b&0xCCCCCCCCu)>>2u);b=((b&0x0F0F0F0Fu)<<4u)|((b&0xF0F0F0F0u)>>4u);b=((b&0x00FF00FFu)<<8u)|((b&0xFF00FF00u)>>8u);return float(b)*2.3283064365386963e-10;}
void main(){vec2 u=gl_FragCoord.xy/uS;float a=(u.x*2.-1.)*PI,e=(u.y-.5)*PI;vec3 n=vec3(cos(e)*cos(a),cos(e)*sin(a),sin(e));vec3 c=vec3(0);
 if(uR<.02){vec2 px=vec2(2.*PI,PI)/uS;for(int i=0;i<4;i++)for(int j=0;j<4;j++){float A=a+(float(i)-1.5)*.25*px.x,E=e+(float(j)-1.5)*.25*px.y;c+=studio(vec3(cos(E)*cos(A),cos(E)*sin(A),sin(E)));}c/=16.;}
 else{vec3 t=normalize(abs(n.z)<.9?cross(vec3(0,0,1),n):cross(vec3(1,0,0),n)),b=cross(n,t);float w=0.,r4=uR*uR*uR*uR;const int N=256;
  for(int i=0;i<N;i++){vec2 x=vec2((float(i)+.5)/float(N),vdc(uint(i)));vec3 l;float k;
   if(uR>.95){float s=sqrt(x.x);l=normalize(t*s*cos(2.*PI*x.y)+b*s*sin(2.*PI*x.y)+n*sqrt(1.-x.x));k=1.;}
   else{float ct=sqrt((1.-x.x)/(1.+(r4-1.)*x.x)),st=sqrt(1.-ct*ct);vec3 h=t*st*cos(2.*PI*x.y)+b*st*sin(2.*PI*x.y)+n*ct;l=2.*dot(n,h)*h-n;k=max(dot(n,l),0.);}
   c+=studio(l)*k;w+=k;}c/=w;}
 o=vec4(uEnc>.5?sqrt(c/8.):c,1.);}`;
const VDEP = COMMON + `layout(location=0)in vec3 aP;uniform mat4 uM;uniform float uH;uniform vec3 uMid,uOff;uniform mat3 uRot;out vec3 vP;void main(){vP=uRot*(aP*uH+uMid)+uOff;gl_Position=uM*vec4(vP,1.);}`;
const FDEP = COMMON + `in vec3 vP;uniform vec4 uC;void main(){if(dot(vP,uC.xyz)>uC.w)discard;}`;
const VMAIN = COMMON + `layout(location=0)in vec3 aP;layout(location=1)in uint aF;layout(location=2)in vec2 aN;uniform mat4 uVP;uniform float uH;uniform vec3 uMid,uOff;uniform mat3 uRot;out vec3 vP,vL,vN;flat out uint vF;
vec3 oct(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
void main(){vL=aP*uH;vP=uRot*(vL+uMid)+uOff;vN=oct(aN);vF=aF;gl_Position=uVP*vec4(vP,1.);}`;
const SHADE = `uniform sampler2DArrayShadow uSh;uniform highp sampler2DArray uEnv;uniform vec4 uL[${ND * 2}];uniform vec3 uD[${ND}];uniform float uW[${ND}];uniform float uRad,uGround,uEnc;uniform mat2 uYaw;uniform vec3 uEye;
vec3 envL(vec3 d,float r){vec3 s=vec3(uYaw*d.xy,d.z);vec2 u=vec2(atan(s.y,s.x)/(2.*PI)+.5,asin(clamp(s.z,-1.,1.))/PI+.5);float L=r<.1?r/.1:r<.2?1.+(r-.1)/.1:r<.35?2.+(r-.2)/.15:r<.55?3.+(r-.35)/.2:4.+(r-.55)/.45;float a=floor(L),f=L-a;
 vec3 x=textureLod(uEnv,vec3(u,a),0.).rgb,y=textureLod(uEnv,vec3(u,min(a+1.,5.)),0.).rgb;if(uEnc>.5){x=x*x*8.;y=y*y*8.;}return mix(x,y,f);}
float one(int i,vec3 p,vec3 n,vec2 j){vec3 q=p/uRad,a=uL[i*2].xyz,b=uL[i*2+1].xyz;float nd=max(dot(n,uD[i]),.12);vec2 g=vec2(dot(n,a),dot(n,b))/nd;vec2 u=vec2(dot(a,q),dot(b,q))+j;float z=.5-.5*dot(uD[i],q)+.5*clamp(dot(g,j),-.06,.06);return texture(uSh,vec4(u*.5+.5,float(i),z-.0016));}
vec3 neutral(vec3 c){const float s=.76,d=.15;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float e=1.-s,q=1.-e*e/(p+e-s);c*=q/p;float g=1.-1./(d*(p-q)+1.);return mix(c,vec3(q),g);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`;
const FMAIN = COMMON + SHADE + `in vec3 vP,vL,vN;uniform mat3 uRot;uniform vec3 uMid,uOff;flat in uint vF;uniform highp sampler2D uFace;uniform vec3 uF0,uPaint;uniform vec4 uC;uniform float uRough,uCap,uExp,uFine;uniform mat4 uVP;uniform vec3 uCapA,uCapB;out vec4 o;
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(vec2(i,3.1)),hash(vec2(i+1.,3.1)),f);}
float marks(float s,float px){float v=0.;for(float k=1.;k<65.;k*=4.){float fq=uFine*k;v+=(ns(s*fq)-.5)*smoothstep(.9,.2,px*fq);}return v;}
void main(){if(dot(vP,uC.xyz)>uC.w)discard;vec3 V=normalize(uEye-vP);
 vec3 pw=vP,pl=vL,nl=normalize(vN),n,t=vec3(0);bool cap=!gl_FrontFacing;
 if(cap){if(uCap<.5){discard;}float k=(uC.w-dot(uEye,uC.xyz))/dot(-V,uC.xyz);vec3 q=uEye-V*k;
  if(uCap<1.5){vec3 a=normalize(abs(uC.z)>.9?vec3(1,0,0):cross(vec3(0,0,1),uC.xyz)),b=cross(uC.xyz,a);float h=(dot(q,a)+dot(q,b))*.7071/(uRad*.036),w=length(vec2(dFdx(h),dFdy(h)));float l=clamp((.07-abs(fract(h)-.5))/max(w,1e-4)+.5,0.,1.)*clamp(.14/max(w,1e-4)+.25,0.,1.);o=vec4(srgb(mix(uCapA,uCapB,l)),1.);return;}
  pw=q;}
 ivec2 f=ivec2(int(vF),0);vec4 A=texelFetch(uFace,f,0),B=texelFetch(uFace,f+ivec2(0,1),0),K=texelFetch(uFace,f+ivec2(0,2),0);int lay=int(A.w);float fin=B.w,s=0.;
 if(cap){lay=1;fin=0.;n=uC.xyz;vec3 c=pw-uOff;c-=n*dot(c,n);s=length(c);t=s>1e-3?cross(n,c/s):vec3(0);}
 else{vec3 r=pl-A.xyz;r-=B.xyz*dot(r,B.xyz);float rl=length(r);n=nl;
  if(lay==1&&rl>1e-4){vec3 rn=r/rl;t=cross(B.xyz,rn);if(abs(K.x)+abs(K.y)>.1)n=normalize(rn*K.x+B.xyz*K.y);}else if(lay==2)t=B.xyz;
  s=lay==1?(abs(K.y)>.5?rl:dot(pl-A.xyz,B.xyz)):dot(pl,cross(n,t));n=uRot*n;t=uRot*t;}
 if(dot(n,V)<0.)n=normalize(n-V*dot(n,V)*1.02);
 float ra=.11,rb=.30;if(fin>.5&&fin<1.5){ra=.07;rb=.17;}if(lay==0){ra=.24;rb=.24;}if(lay==2){ra=.13;rb=.25;}bool paint=fin>1.5&&fin<2.5;if(fin>2.5){ra=.44;rb=.44;}ra*=uRough;rb*=uRough;vec3 F0=uF0;
 vec3 b=lay==0?vec3(0):normalize(cross(n,t));
 if(lay>0&&!paint&&fin<2.5){float m=marks(s,fwidth(s));n=normalize(n+b*m*(fin>.5?.018:.045));}
 if((paint||fin>2.5)&&!cap){vec3 g=pl*.9;float m=ns(g.x*1.3+ns(g.y*1.7)*3.+ns(g.z*1.5)*2.)-.5;n=normalize(n+vec3(ns(g.y*2.+g.z)-.5,ns(g.z*2.+g.x)-.5,m)*.05);
  if(fin>3.5){float a=atan(pl.y,pl.z);vec2 w=vec2(cos(a),sin(a))*37.;vec2 k=vec2(pl.x+w.x*.35,w.y+w.x*.6);float q=n2(k*.028)*.42+n2(k*.085+7.)*.28+n2(k*vec2(.10,.42))*.18+n2(k*.6)*.12;q=smoothstep(.28,.72,q);F0=mix(vec3(.150,.150,.158),vec3(.36,.315,.275),q);ra=rb=mix(.42,.58,q);}}
 vec3 R=reflect(-V,n);float ao=0.,aw=0.,so=0.,sw=0.;vec3 P=pw+n*uRad*.006;
 for(int i=0;i<${ND};i++){float ja=float(i)*1.7;vec2 j1=vec2(cos(ja),sin(ja))*.034,j2=vec2(-j1.y,j1.x);float v=(one(i,P,n,j1)+one(i,P,n,-.5*j1+.866*j2)+one(i,P,n,-.5*j1-.866*j2))/3.,c=max(dot(n,uD[i]),0.)*uW[i],k=max(dot(R,uD[i]),0.);k*=k;k*=k;k*=uW[i];ao+=v*c;aw+=c;so+=v*k;sw+=k;}
 float hgt=clamp((pw.z-uGround)/(uRad*1.1),0.,1.),fl=mix(.34,1.,sqrt(hgt));ao=(ao+.10*fl)/(aw+.10);float dn=smoothstep(.15,-.35,R.z);so=mix((so+.02)/(sw+.02),fl*mix(.55,1.,ao),dn);so=mix(so,so*ao,.25);
 float nv=max(dot(n,V),0.);vec3 c;
 if(paint){vec3 D=uPaint*envL(n,1.)*ao;float F=.04+.96*pow(1.-nv,5.);c=D*(1.-F)+envL(R,.42)*F*so;}
 else{vec3 e=vec3(0);if(lay==0||fin>2.5)e=envL(R,ra);else{float W=0.;float j=hash(gl_FragCoord.xy)-.5;for(int i=-4;i<=4;i++){float x=(float(i)+j*.9)/3.1,g=exp(-.5*x*x*1.9);vec3 m=normalize(n+b*x*rb*.95);vec3 q=reflect(-V,m);e+=envL(q,ra)*g;W+=g;}e/=W;}
  vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*.75;c=e*F*so;c+=F0*envL(n,1.)*.05*ao;}
 c*=uExp;c=srgb(neutral(c));c+=(hash(gl_FragCoord.xy+.7)-.5)/255.;o=vec4(c,1.);}`;
const GS = 2.6, GN = 85, GT = 384;
const VGR = COMMON + `layout(location=0)in vec2 aQ;uniform mat4 uVP;uniform float uRad,uGround;out vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=uVP*vec4(aQ*uRad*${GS.toFixed(1)},uGround,1.);}`;
const FGR = COMMON + `in vec2 vU;uniform sampler2D uT;uniform float uStr;out vec4 o;float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float s=texture(uT,vU).r,d=length(vU*2.-1.);s=pow(s,1.15)*smoothstep(1.,.45,d)*uStr;s+=(hash(gl_FragCoord.xy)-.5)/255.;o=vec4(vec3(.012,.04,.032)*s,s);}`;
const VPL = COMMON + `layout(location=0)in vec3 aP;uniform float uH,uRad,uGround;uniform vec3 uDir;uniform vec3 uMid,uOff;uniform mat3 uRot;out vec3 vP;void main(){vP=uRot*(aP*uH+uMid)+uOff;vec2 g=vP.xy-uDir.xy/uDir.z*(vP.z-uGround);gl_Position=vec4(g/(uRad*${GS.toFixed(1)}),0.,1.);}`;
const FPL = COMMON + `in vec3 vP;uniform vec4 uC;out vec4 o;void main(){if(dot(vP,uC.xyz)>uC.w)discard;o=vec4(${(3 / 255).toFixed(6)});}`;
const FBL = COMMON + `uniform sampler2D uT;uniform vec2 uB;out vec4 o;void main(){vec2 s=1./vec2(textureSize(uT,0)),u=gl_FragCoord.xy*s;float a=0.,w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/38.);a+=texture(uT,u+uB*s*float(i)).r*k;w+=k;}o=vec4(a/w);}`;
const VED = COMMON + `layout(location=0)in vec3 aP;uniform mat4 uVP;uniform float uH;uniform vec3 uMid,uOff;uniform mat3 uRot;out vec3 vP;void main(){vP=uRot*(aP*uH+uMid)+uOff;gl_Position=uVP*vec4(vP,1.);gl_Position.z-=.00035*gl_Position.w;}`;
const FED = COMMON + `in vec3 vP;uniform vec4 uC,uInk;out vec4 o;void main(){if(dot(vP,uC.xyz)>uC.w+1e-3)discard;o=vec4(uInk.rgb*uInk.a,uInk.a);}`;

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o };
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const METAL = { steel: { f: [.60, .612, .625], r: 1 }, stainless: { f: [.68, .665, .645], r: .9 }, aluminium: { f: [.84, .85, .86], r: 1.12 }, brass: { f: [.86, .68, .36], r: .95 } };

function part(buf) { // the file made by mesh.py
  const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; h.vb = new Uint8Array(buf, o, h.v * 12); o += h.v * 12; const T = h.big ? Uint32Array : Uint16Array; h.idx = new T(buf, o, h.t * 3); o += h.t * 3 * T.BYTES_PER_ELEMENT; o += (4 - o % 4) % 4; h.edg = new T(buf, o, h.e * 2); return h }

class Viewer {
  constructor(cv, op = {}) {
    this.cv = cv; this.op = op; const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: true, stencil: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.keep }); if (!gl) throw new Error('no webgl2');
    this.yaw = op.yaw ?? -.6; this.pitch = op.pitch ?? .42; this.zoom = 1; this.vy = 0; this.vp = 0; this.cut = null; this.metal = METAL.steel; this.ink = op.ink || [.03, .1, .08, .5]; this.shift = op.shift || [0, 0]; this.fit = op.fit || 1; this.list = []; this.objs = []; this.dirty = true; this.on = true;
    const P = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x) } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; const k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < k; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a) } return { p, u } };
    this.P = P; this.pr = { dep: P(VDEP, FDEP), main: P(VMAIN, FMAIN), gr: P(VGR, FGR), pl: P(VPL, FPL), bl: P(FSQ, FBL), ed: P(VED, FED) };
    this.float = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear'); this.studio(op.dark || 0);
    const t = this.sh = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT16, SM, SM, ND); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
    this.fb = gl.createFramebuffer(); this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    this.L = new Float32Array(ND * 8); this.D = new Float32Array(ND * 3); DIRS.forEach((d, i) => { const a = norm(Math.abs(d[2]) > .95 ? cross([1, 0, 0], d) : cross([0, 0, 1], d)), b = cross(d, a); this.L.set([...a, 0, ...b, 0], i * 8); this.D.set(d, i * 3) });
    new ResizeObserver(() => { this.dirty = true; this.go() }).observe(cv); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.on = false; cv.dispatchEvent(new CustomEvent('lost')) });
  }
  studio(dark) { const gl = this.gl, W = 256, H = 128, p = this.P(FSQ, PREF), t = this.env = gl.createTexture(); this.dark = dark; gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, this.float ? gl.RGBA16F : gl.RGBA8, W, H, 6); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.useProgram(p.p); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.uniform2f(p.u.uS, W, H); gl.uniform1f(p.u.uDark, dark); gl.uniform1f(p.u.uEnc, this.float ? 0 : 1); [0, .1, .2, .35, .55, 1].forEach((r, i) => { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, i); gl.uniform1f(p.u.uR, r); gl.drawArrays(gl.TRIANGLES, 0, 3) }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f) }
  upload(h) { // points, triangles, edges and how each face was made go to the graphics card
    const gl = this.gl, m = { h, metal: null, mid: [0, 0, 0], off: [0, 0, 0], rot: 0, clip: null, cap: 1, show: true }; m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao); m.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, h.vb, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_SHORT, 12, 6); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.SHORT, true, 12, 8); m.i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, h.idx, gl.STATIC_DRAW);
    m.ev = gl.createVertexArray(); gl.bindVertexArray(m.ev); gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 12, 0); m.e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, h.edg, gl.STATIC_DRAW); gl.bindVertexArray(null);
    const k = Math.max(1, h.faces.length), F = new Float32Array(k * 12); h.faces.forEach((f, i) => { F.set([f[1] - h.mid[0], f[2] - h.mid[1], f[3] - h.mid[2], f[0]], i * 4); F.set([f[4], f[5], f[6], f[12] || 0], (k + i) * 4); F.set([f[7], f[8], f[11] || 0, 0], (2 * k + i) * 4) }); m.f = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, m.f); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, k, 3, 0, gl.RGBA, gl.FLOAT, F); for (const x of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, x, gl.NEAREST);
    m.type = h.idx instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; return m }
  load(h) { const m = this.upload(h); this.objs.forEach(o => this.free(o)); this.objs = [m]; this.size3 = h.size; this.rad = Math.hypot(...h.size) / 2; this.ground = -h.size[2] / 2; this.cut = null; this.shadows(); this.dirty = true; this.go(); return m }
  scene(list, size, rad) { this.objs = list; this.size3 = size; this.rad = rad; this.ground = -rad; this.shadows(); this.dirty = true; this.go() } // several objects, already placed
  place(u, o) { const gl = this.gl, c = Math.cos(o.rot), s = Math.sin(o.rot); gl.uniform1f(u.uH, o.h.half); gl.uniform3fv(u.uMid, o.mid); gl.uniform3fv(u.uOff, o.off); gl.uniformMatrix3fv(u.uRot, false, [1, 0, 0, 0, c, s, 0, -s, c]); gl.uniform4fv(u.uC, o.clip || this.plane()) }
  free(m) { const gl = this.gl; gl.deleteVertexArray(m.vao); gl.deleteVertexArray(m.ev); [m.b, m.i, m.e].forEach(x => gl.deleteBuffer(x)); gl.deleteTexture(m.f) }
  plane() { const c = this.cut; if (!c) return [0, 0, 0, 1e9]; const s = this.size3, e = Math.abs(c.n[0]) * s[0] + Math.abs(c.n[1]) * s[1] + Math.abs(c.n[2]) * s[2]; return [...c.n, e / 2 * c.at] }
  shadows(from = 0, step = 1) { const gl = this.gl, p = this.pr.dep, r = this.rad; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, SM, SM); gl.useProgram(p.p); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    for (let i = from; i < ND; i += step) { const a = this.L.subarray(i * 8, i * 8 + 3), b = this.L.subarray(i * 8 + 4, i * 8 + 7), d = DIRS[i]; gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, this.sh, 0, i); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(p.u.uM, false, [a[0] / r, b[0] / r, -d[0] / r, 0, a[1] / r, b[1] / r, -d[1] / r, 0, a[2] / r, b[2] / r, -d[2] / r, 0, 0, 0, 0, 1]); for (const o of this.objs) if (o.show) { this.place(p.u, o); gl.bindVertexArray(o.vao); gl.drawElements(gl.TRIANGLES, o.h.idx.length, o.type, 0) } }
    gl.disable(gl.POLYGON_OFFSET_FILL); if (!this.op.noGround && !this.light) this.floor(); gl.bindFramebuffer(gl.FRAMEBUFFER, null) }
  floor() { const gl = this.gl, m = this.objs[0], p = this.pr.pl; if (!this.gt) { this.gt = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, GT, GT); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f } }); this.gd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.gd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, GT, GT); gl.bindFramebuffer(gl.FRAMEBUFFER, this.gt[0].f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.gd) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.gt[0].f); gl.viewport(0, 0, GT, GT); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(p.p); this.place(p.u, m); gl.uniform1f(p.u.uRad, this.rad); gl.uniform1f(p.u.uGround, this.ground); gl.bindVertexArray(m.vao); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthFunc(gl.LESS);
    for (let i = 0; i < GN; i++) { const c = Math.sqrt(1 - (i + .5) / GN * .97), s = Math.sqrt(1 - c * c), a = i * 2.39996; gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform3f(p.u.uDir, s * Math.cos(a), s * Math.sin(a), Math.max(c, .17)); gl.drawElements(gl.TRIANGLES, m.h.idx.length, m.type, 0) }
    const b = this.pr.bl; gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(b.p); gl.uniform1i(b.u.uT, 0); gl.activeTexture(gl.TEXTURE0); for (const [x, y, s, d] of [[1, 0, 0, 1], [0, 1, 1, 0]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.gt[d].f); gl.bindTexture(gl.TEXTURE_2D, this.gt[s].t); gl.uniform2f(b.u.uB, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3) } gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL) }
  camera() { const cv = this.cv, w = cv.clientWidth || 1, h = cv.clientHeight || 1, F = (this.op.fov || 24) * Math.PI / 180, as = w / h, R = this.rad, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const dir = [cp * Math.sin(-this.yaw), -cp * Math.cos(-this.yaw), sp], right = norm(cross([0, 0, 1], dir)), up = cross(dir, right);
    // how wide and high the part looks from here, so it always fills its frame
    const s = this.size3, ext = v => Math.abs(v[0]) * s[0] / 2 + Math.abs(v[1]) * s[1] / 2 + Math.abs(v[2]) * s[2] / 2; const ew = (this.op.free ? ext(right) : Math.max(ext(right), this.op.wide ? R * .78 : R * .62)), eh = Math.max(ext(up), R * .3), T = Math.tan(F / 2), de = Math.max(ew / (T * as), eh / T) * 1.16 / (this.zoom * this.fit) + ext(dir) * .55, eye = dir.map(x => x * de);
    const n = Math.max(de - R * 3.4, de * .02), f = de + R * 4.5, P = new Float32Array(16); P[0] = 1 / (T * as); P[5] = 1 / T; P[8] = -this.shift[0]; P[9] = -this.shift[1]; P[10] = (f + n) / (n - f); P[11] = -1; P[14] = 2 * f * n / (n - f);
    const V = new Float32Array([right[0], up[0], dir[0], 0, right[1], up[1], dir[1], 0, right[2], up[2], dir[2], 0, -dot(right, eye), -dot(up, eye), -dot(dir, eye), 1]); return { VP: mul(P, V), eye, dir, right, up, w, h } }
  project(c, p) { const m = c.VP, x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(x / w * .5 + .5) * c.w, (.5 - y / w * .5) * c.h] }
  common(p, c) { const gl = this.gl, u = p.u; gl.uniformMatrix4fv(u.uVP, false, c.VP); gl.uniform1f(u.uRad, this.rad); gl.uniform1f(u.uGround, this.ground); gl.uniform4fv(u.uL, this.L); gl.uniform3fv(u.uD, this.D); gl.uniform1fv(u.uW, this.W); gl.uniform1i(u.uSh, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.sh); if (u.uEnv) { gl.uniform1i(u.uEnv, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.env); gl.uniform1f(u.uEnc, this.float ? 0 : 1); gl.uniformMatrix2fv(u.uYaw, false, [Math.cos(this.yaw), Math.sin(this.yaw), -Math.sin(this.yaw), Math.cos(this.yaw)]); gl.uniform3fv(u.uEye, c.eye) } }
  draw() { const gl = this.gl, cv = this.cv; if (!this.objs.length || !this.on) return; const dpr = Math.min(this.op.dpr || 2, window.devicePixelRatio || 1) * (this.q || 1), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
    const c = this.cam = this.camera(); // light from the front left and above, as the studio has it
    this.W = new Float32Array(DIRS.map(d => { const x = d[0] * Math.cos(this.yaw) - d[1] * Math.sin(this.yaw), y = d[0] * Math.sin(this.yaw) + d[1] * Math.cos(this.yaw); return .55 + 1.1 * Math.max(0, x * -.5 + y * -.25 + d[2] * .8) ** 2 }));
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clearStencil(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); const u = this.pr.main.u, e = this.pr.ed;
    gl.useProgram(this.pr.main.p); this.common(this.pr.main, c); gl.uniform1f(u.uExp, this.op.exp || 1); gl.uniform1f(u.uFine, 70 / this.rad); gl.uniform3fv(u.uPaint, this.op.paint || [.075, .165, .135]); gl.uniform3fv(u.uCapA, [.66, .80, .735]); gl.uniform3fv(u.uCapB, [.035, .17, .13]); gl.uniform1i(u.uFace, 2); gl.activeTexture(gl.TEXTURE2);
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOpSeparate(gl.FRONT, gl.KEEP, gl.KEEP, gl.REPLACE); gl.stencilOpSeparate(gl.BACK, gl.KEEP, gl.KEEP, gl.ZERO); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
    for (const o of this.objs) if (o.show) { const M = o.metal || this.metal; this.place(u, o); gl.uniform1f(u.uCap, o.clip || this.cut ? o.cap : 0); gl.uniform3fv(u.uF0, M.f); gl.uniform1f(u.uRough, M.r); gl.bindTexture(gl.TEXTURE_2D, o.f); gl.bindVertexArray(o.vao); gl.drawElements(gl.TRIANGLES, o.h.idx.length, o.type, 0) }
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (this.ink[3] > 0) { gl.useProgram(e.p); gl.uniformMatrix4fv(e.u.uVP, false, c.VP); gl.uniform4fv(e.u.uInk, this.ink); for (const o of this.objs) if (o.show && o.h.edg.length) { this.place(e.u, o); gl.bindVertexArray(o.ev); gl.drawElements(gl.LINES, o.h.edg.length, o.type, 0) } } gl.disable(gl.STENCIL_TEST);
    if (!this.op.noGround && this.pitch > -.02) { const g = this.pr.gr; gl.useProgram(g.p); gl.uniformMatrix4fv(g.u.uVP, false, c.VP); gl.uniform1f(g.u.uRad, this.rad); gl.uniform1f(g.u.uGround, this.ground); gl.uniform1i(g.u.uT, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.gt[0].t); gl.uniform1f(g.u.uStr, this.op.shade || .78); gl.bindVertexArray(this.quad); gl.blendFuncSeparate(gl.ONE_MINUS_DST_ALPHA, gl.ONE, gl.ONE_MINUS_DST_ALPHA, gl.ONE); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST) }
    gl.depthMask(true); gl.bindVertexArray(null); this.list.forEach(f => f(c, this)) }
  go() { if (this.raf) return; this.raf = requestAnimationFrame(t => { this.raf = 0; this.tick(t) }) }
  tick(t) { const d = Math.min(50, t - (this.t0 || t - 16)); this.t0 = t; let more = false; if (this.anim) { more = this.anim(t) !== false; if (!more) this.anim = null; this.dirty = true }
    if (!this.hold && (Math.abs(this.vy) > 1e-4 || Math.abs(this.vp) > 1e-4)) { this.yaw += this.vy * d / 16; this.tilt(this.vp * d / 16); const k = Math.pow(.92, d / 16); this.vy *= k; this.vp *= k; more = this.dirty = true }
    if (this.dirty) { this.dirty = false; const a = performance.now(); this.draw(); const ms = performance.now() - a; if (more && ms > 40 && (this.q || 1) > .55) this.q = (this.q || 1) * .85 } if (more) this.go(); else this.t0 = 0 }
  tilt(d) { this.pitch = Math.max(this.op.low ?? -.35, Math.min(1.45, this.pitch + d)) }
  touch(el = this.cv) { // one finger sideways turns the part, two fingers zoom, the page still scrolls
    const P = new Map(); let pd = 0; el.style.touchAction = 'pan-y'; el.addEventListener('pointerdown', e => { if (e.button) return; P.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); this.hold = true; this.vy = this.vp = 0; this.anim = null; if (P.size === 2) { const [a, b] = [...P.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]) } el.dispatchEvent(new CustomEvent('grab')) });
    el.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); this.size(this.zoom * d / (pd || d)); pd = d; return } const k = .0075; this.yaw += dx * k; this.vy = dx * k * .6; if (e.pointerType !== 'touch' || el.style.touchAction === 'none') { this.tilt(dy * k * .8); this.vp = dy * k * .4 } this.dirty = true; this.go() });
    const up = e => { P.delete(e.pointerId); if (!P.size) { this.hold = false; this.go() } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', e => { const k = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (k) { e.preventDefault(); this.yaw += k[0]; this.tilt(k[1]) } else if (e.key === '+' || e.key === '=') this.size(this.zoom * 1.15); else if (e.key === '-') this.size(this.zoom / 1.15); else return; this.dirty = true; this.go() }) }
  size(z) { this.zoom = Math.max(.7, Math.min(3.2, z)); this.dirty = true; this.go() }
  swing(from, ms = 1400) { const a = this.yaw, t0 = performance.now(); this.anim = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); this.yaw = a + from * (1 - e); return k < 1 }; this.go() }
  set(k, v) { this[k] = v; if (k === 'cut') this.shadows(); this.dirty = true; this.go() }
}
window.A3 = { Viewer, part, METAL, norm, cross, dot, mul };
})();
