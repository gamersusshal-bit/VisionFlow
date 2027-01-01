/* The opening. Liquid silver flows across the dark and gathers into one line. The line opens into the eye of our logo, a
   drop jumps up from the wave to be its iris, and the name flows in. Then the iris opens and you go through it into the
   page. About four seconds, once per tab, drawn live. Any scroll, tap or key skips it. Without WebGL there is no opening. */
(function(){
  var root=document.documentElement;if(!root.classList.contains('opens'))return;
  var stage=document.getElementById('stage'),scene=stage.querySelector('.scene'),ribbon=scene.querySelector('canvas'),box=document.getElementById('opening'),cv=box.querySelector('canvas'),word=box.querySelector('.word'),
    gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'}),raf=0,over=0,on=['wheel','touchmove','keydown','pointerdown'];
  function end(){if(over===2)return;over=2;cancelAnimationFrame(raf);root.classList.remove('opens','go','fast');on.forEach(function(n){removeEventListener(n,skip)});box.remove();var x=gl&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();dispatchEvent(new Event('resize'))}
  function page(fast){root.classList.add('go');if(ribbon.birth)ribbon.birth(fast?800:2000);setTimeout(end,fast?1500:2700)}
  function skip(e){if(over||gone)return;if(e.type==='keydown'&&/^(Shift|Control|Alt|Meta|Tab)$/.test(e.key))return;over=1;root.classList.add('fast');box.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out',fill:'forwards'});page(true)}
  /* units: one unit is a fortieth of the logo's square; the iris is at 0,0 and y points down.
     A: poured in, gathered, shortened, eye open. B: the drop's climb, its size, its dimple, the hole. D: how liquid, light through the
     hole, the glint, half the screen. E: where the iris is, pixels to a unit, and light filling the hole where the page behind it is dark */
  var FS='precision highp float;uniform vec4 A,B,D,E;uniform vec3 L;uniform float T;'+
  'vec2 fl(float x,float i){float K=6.28318/(D.w*1.2+15.),a=x*K+i*2.2-T*2.5,b=x*K*2.1-i*1.4-T*3.9,m=8.6-i*.7;return vec2(sin(a)*m+sin(b)*2.6,(cos(a)*m+cos(b)*5.46)*K);}'+
  /* one strand: it pours in from the left, and its ends are drawn in to half-length e */
  'vec2 way(float x,float i){vec2 f=fl(x,i>1.5?i:i*(1.-A.y))*(1.-A.y);if(i>1.5)f+=A.y*vec2(10.8+sin(x*.3927-T*3.4),.393*cos(x*.3927-T*3.4));return f;}'+
  'vec3 strand(vec2 p,float i,float e){float H=mix(D.w*1.35,e,A.z),R=max(min(H,D.w*(2.7*A.x-1.25-i*.16)),-H),x=clamp(p.x,-H,R);vec2 f=way(x,i);for(int n=0;n<2;n++){x=clamp(x+((p.x-x)+(p.y-f.x)*f.y)/(1.+f.y*f.y),-H,R);f=way(x,i);}'+
  'float w=mix(.95+.35*sin(x*.19-T*2.+i*1.7),1.2,A.y)+1.1*(1.-A.x)*exp(-(x-R)*(x-R)*.10);return vec3(length(p-vec2(x,f.x))-w,w,1.);}'+
  /* an eyelid of the logo, the exact curve, opened by A.w */
  'float lid(vec2 p,float g){float u=clamp(p.x/31.5,-.5,.5);vec2 q,d;for(int i=0;i<4;i++){q=vec2(31.5*u-22.*u*u*u,g*A.w*(6.75-27.*u*u));d=vec2(31.5-66.*u*u,-54.*g*A.w*u);u=clamp(u+dot(p-q,d)/dot(d,d),-.5,.5);}return length(p-vec2(31.5*u-22.*u*u*u,g*A.w*(6.75-27.*u*u)))-1.2;}'+
  'vec3 un(vec3 a,vec3 b,float k){float q=clamp(.5+.5*(b.x-a.x)/k,0.,1.);return vec3(mix(b.x,a.x,q)-k*q*(1.-q),mix(b.yz,a.yz,q));}'+
  'vec3 map(vec2 p){vec3 m=strand(p,2.,14.);m.z=mix(1.,.72,A.y);if(A.w>0.){vec2 e=p;e.y-=fl(p.x,.5*(1.-A.y)).x*(1.-A.y);m=un(m,un(vec3(lid(e,-1.),1.2,1.),vec3(lid(e,1.),1.2,1.),max(D.x,.85)),D.x);}else m=un(m,un(strand(p,0.,13.),strand(p,1.,13.),D.x),D.x);'+
  'if(B.y>0.){float s=sin(3.14159*clamp(B.x,0.,1.));vec2 q=(p-vec2(0.,10.8*(1.-B.x)))*vec2(1.+.24*s,1.-.2*s);float l=length(q),R=4.6*B.y;m=un(m,vec3(max(l-R,mix(-R,B.w-l,B.z)),mix(R,(R-B.w)*.5,B.z),1.),D.x);}return m;}'+
  /* the same studio light as the ribbon */
  'float S(float v,float a,float c,float f,float g){return smoothstep(a-f,a+f,v)*(1.-smoothstep(c-g,c+g,v));}'+
  'float room(vec3 r){float v=r.y+.10*sin(r.x*2.6+T*.2),x=r.x+.10*sin(r.y*2.8-T*.15),c=.24+.30*smoothstep(-.8,1.,v)+.20*smoothstep(.55,1.,r.z)*smoothstep(-.35,.5,r.y+r.x*.35);'+
  'c+=(.62+.34*smoothstep(.75,.42,v)+.14*sin(x*3.+v*2.))*S(v,.34,.86,.15,.14);c+=.80*S(x,-.92,-.56,.10,.14)*S(r.y,-.55,.60,.25,.2);c+=.48*S(x,.60,.93,.09,.08)*S(r.y,-.75,.45,.2,.2);c+=.30*S(v,-.72,-.44,.14,.08);return c*(1.-.66*S(v,-.24,.10,.12,.09));}'+
  'void main(){vec2 p=vec2(gl_FragCoord.x-E.x,E.y-gl_FragCoord.y)/E.z;float px=.8/E.z,l=length(p);vec3 m=p.y<-21.||p.y>24.?vec3(9.,1.,1.):map(p);float cover=smoothstep(px,-px,m.x);'+
  'vec3 c=vec3(.039,.035,.031)+L*(.075*A.y*exp(-l*l*.0022)+D.y*.9*exp(-max(l-B.w,0.)*.2))+vec3(.62,.65,.72)*.07*exp(-max(m.x,0.)*.5);'+
  'if(cover>0.){vec2 e=vec2(max(.05,px),0.),G=vec2(map(p+e.xy).x-map(p-e.xy).x,map(p+e.yx).x-map(p-e.yx).x);G/=2.*e.x;G/=max(length(G),1.);float q=1.-clamp(-m.x/m.y,0.,1.);'+
  'vec3 N=normalize(vec3(G.x*q,-G.y*q,sqrt(max(0.,1.-q*q*dot(G,G)))+.03));N=normalize(N+.13*vec3(sin(p.y*.42+p.x*.15+T*1.6),sin(p.x*.26-T*2.3+p.y*.2),0.));vec3 r=vec3(2.*N.z*N.xy,2.*N.z*N.z-1.),h=vec3(.07,.05,-.06);'+
  'float v=room(r)*.5+room(normalize(r+h))*.25+room(normalize(r-h))*.25,f=(1.-N.z)*(1.-N.z)*(1.-N.z),z=(p.x+p.y*.45-D.z)*.26;v+=.45*f+.85*pow(max(dot(r,normalize(vec3(-.40,.66,.62))),0.),46.)+.9*exp(-z*z)*(.35+.65*N.z);v=v/(1.+.30*v)*1.04;'+
  'vec3 o=vec3(v)*mix(vec3(.95,.97,1.02),vec3(1.),smoothstep(.2,.9,v))*m.z;o=mix(o,L*(.35+.75*v),clamp(.62*f+.3*smoothstep(0.,-.9,r.y),0.,.7)*(.22+.78*min(1.,D.y*1.5)));c=mix(c,pow(clamp(o,0.,1.),vec3(.94)),cover);}'+
  'c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;float hole=B.z>.99&&B.w>0.?smoothstep(px,-px,l-(4.6+B.w)*.5):0.,a=max(cover,1.-hole*(1.-E.w));c=mix(c,mix(L,vec3(1.,.97,.9),.4),hole*(1.-cover));gl_FragColor=vec4(c*a,a);}';
  function sh(k,x){var o=gl.createShader(k);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(o));return o}
  if(!gl)return end();
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return end();gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
  var U={};['A','B','D','E','L','T'].forEach(function(k){U[k]=gl.getUniformLocation(pr,k)});
  var w=1,h=1,S=1,cap=1,s0=1,s1=1,from=[0,0],to=[0,0],dark=0,T=0,last=0,slow=0,gone=false,named=false,glow=[.93,.79,.56],
    hex=/^\s*#(..)(..)(..)/.exec(getComputedStyle(scene).getPropertyValue('--glow'));if(hex)glow=hex.slice(1).map(function(v){return parseInt(v,16)/255});
  function size(){
    w=innerWidth;h=innerHeight;S=Math.max(Math.min(1,devicePixelRatio||1),Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h)))*cap);cv.width=Math.round(w*S);cv.height=Math.round(h*S);gl.viewport(0,0,cv.width,cv.height);
    s0=Math.min(w*.58,h*.40,390)/28;from=[w/2,h/2-6.5*s0];
    /* it opens where the ribbon is, so the first thing through the iris is its light */
    var c=getComputedStyle(scene),x=stage.offsetLeft+scene.offsetLeft+(parseFloat(c.getPropertyValue('--cx'))||.5)*scene.offsetWidth,y=stage.offsetTop+scene.offsetTop+(parseFloat(c.getPropertyValue('--cy'))||.5)*scene.offsetHeight;
    dark=y>h*.86?1:0;to=dark?from.slice():[Math.max(w*.2,Math.min(w*.8,x)),Math.max(h*.2,Math.min(h*.8,y))];s1=Math.hypot(Math.max(to[0],w-to[0]),Math.max(to[1],h-to[1]))/2.95;word.style.top=from[1]+15.2*s0+'px'}
  function k(a,b){return Math.max(0,Math.min(1,(T-a)/(b-a)))}
  function soft(a,b){var x=k(a,b);return x*x*x*(x*(x*6-15)+10)}
  function out(a,b){return 1-Math.pow(1-k(a,b),3)}
  function back(a,b,n){var x=k(a,b)-1;return 1+(n+1)*x*x*x+n*x*x}
  function draw(){
    var z=Math.pow(k(3.18,4.26),2.1),s=s0*Math.pow(s1/s0,z),m=soft(3.18,4.1);
    gl.uniform4f(U.A,Math.sin(k(0,1.05)*Math.PI/2),soft(.78,1.68),soft(.72,1.42),T<1.42?0:Math.max(.001,back(1.42,2.1,1.5)));
    gl.uniform4f(U.B,back(1.62,2.14,1.2),.46*out(1.3,1.62)+.54*out(1.66,2.2),k(2.92,3.1),3.3*out(3.1,3.6));
    gl.uniform4f(U.D,3.1-1.3*soft(1.05,1.5)-1.45*soft(1.66,2.2),.8*soft(3.,3.4),-34+68*k(2.15,2.85),w/2/s0);
    gl.uniform4f(U.E,(from[0]+(to[0]-from[0])*m)*S,cv.height-(from[1]+(to[1]-from[1])*m)*S,s*S,dark*(1-soft(3.75,4.25)));gl.uniform3fv(U.L,glow);gl.uniform1f(U.T,T);gl.drawArrays(gl.TRIANGLES,0,3)}
  function letters(){named=true;word.style.opacity=1;[].forEach.call(word.children,function(b,i){b.animate([{transform:'translateY(125%)'},{transform:'translateY(-12%)',offset:.6,easing:'ease-in-out'},{transform:'none'}],{duration:920,delay:i*34,easing:'cubic-bezier(.2,.75,.25,1)',fill:'both'})})}
  function frame(now){
    var d=(now-last)/1000;last=now;T+=Math.min(.1,d);
    if(d>.03&&d<.4&&T<2.7&&++slow>7&&S>1){cap*=.7;slow=0;size()}   /* a slow phone gets fewer pixels, not fewer frames */
    draw();if(!named&&T>1.72)letters();
    if(!gone&&!over&&T>3.1){gone=true;word.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.35)'}],{duration:380,easing:'ease-in',fill:'forwards'});page()}
    if(T>4.3){box.style.display='none';return}
    raf=requestAnimationFrame(frame)}
  on.forEach(function(n){addEventListener(n,skip,{passive:true})});addEventListener('resize',function(){if(over<2)size()});
  word.innerHTML=word.textContent.split('').map(function(c){return'<b>'+(c===' '?'&nbsp;':c)+'</b>'}).join('');
  scrollTo(0,0);size();draw();box.classList.add('on');requestAnimationFrame(function(n){last=n;raf=requestAnimationFrame(frame)});
})();
