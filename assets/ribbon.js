/* The silver ribbon, modelled and lit in code (WebGL, no video, no library).
   Drag to spin it, move near it and it leans and bends, tap and a wave runs around it. site.js calls
   canvas.pulse() when a message lands and canvas.away(true) while the three objects are out.
   --cx, --cy and --size on .scene place it; --glow colours the light it catches. Pauses off screen and in hidden
   tabs, holds still for reduced motion, and leaves the still picture if WebGL is missing. */
(function(){
  var calm=!!(window.VF?VF.still():matchMedia('(prefers-reduced-motion: reduce)').matches),TAU=Math.PI*2,NU=960;
  var VS='precision highp float;attribute float u;attribute vec4 s;uniform mat3 R;uniform vec4 P;uniform vec2 A;uniform float t,fl,sc,gr;uniform vec3 m;uniform vec4 w;varying vec3 n,p,o3;varying float e;'+
  'vec3 C(float a){float b=a+.10*sin(a*2.+t*.35);return vec3(1.16*cos(b)+.09*cos(2.*b+.5),.88*sin(b)-.10*sin(2.*b+.2),.15*sin(3.*b+.4+t*.12)+.32*sin(2.*b-.6)+.12*cos(b-t*.3));}'+
  'void F(float a,out vec3 c,out vec3 d,out vec3 k){c=C(a);vec3 T=normalize(C(a+.02)-C(a-.02));vec3 N=vec3(cos(a),sin(a),0.);N=normalize(N-T*dot(N,T));vec3 B=cross(T,N);float f=2.*a+.44*sin(a*2.+.6+t*.28)+.16*sin(3.*a-t*.36)+.9+fl;d=cos(f)*N+sin(f)*B;k=cross(T,d);}'+
  'float W(float a,vec3 d){float i=dot(d,vec3(cos(a),sin(a),0.));return (1.-.30*i*i)*(.385+.050*sin(2.*a+1.1+t*.25)+.018*sin(5.*a-t*.6));}'+
  /* a wave from a tap: w.x where it began, w.y how far it has run, w.z how strong */
  'float H(float a){float g=abs(mod(a-w.x+3.14159,6.28318)-3.14159);return w.z*sin((g-w.y)*7.)*exp(-pow((g-w.y)*2.1,2.));}'+
  'vec3 S(float a,vec2 z){vec3 c,d,k;F(a,c,d,k);return c+d*z.x*W(a,d)*(1.+.4*abs(H(a)))+k*(z.y+H(a)*.16);}'+
  'void main(){vec3 c,d,k;F(u,c,d,k);float q=smoothstep(0.,.9,gr*7.3-mod(u-3.7,6.28318));vec3 a=S(u-.012,s.xy*q),b=S(u+.012,s.xy*q),o=(a+b)*.5,sv=d*s.z*W(u,d)+k*s.w;vec3 N=normalize(cross(b-a,sv));'+
  'vec3 g=R*o;vec2 dl=g.xy-m.xy;float near=m.z*exp(-dot(dl,dl)*2.2);g.z+=near*.30;g.xy+=dl*near*.16;N=normalize(R*N+vec3(dl*near*.9,0.));'+
  'n=N;p=g;o3=o;e=abs(s.x);float x=1.-g.z*.17;gl_Position=vec4(P.xy*x+g.xy*sc*A,-g.z*.25*x,x);}';
  var FS='#extension GL_OES_standard_derivatives : enable\nprecision highp float;varying vec3 n,p,o3;varying float e;uniform float t;uniform vec3 L;'+
  'float B(float v,float a,float c,float f,float g){return smoothstep(a-f,a+f,v)*(1.-smoothstep(c-g,c+g,v));}'+
  /* the studio: a wide soft light above, a tall window on the left, a strip on the right, a dark floor */
  'float room(vec3 r){float v=r.y+.10*sin(r.x*2.6+t*.2),x=r.x+.10*sin(r.y*2.8-t*.15);float c=.24+.30*smoothstep(-.8,1.,v)+.20*smoothstep(.55,1.,r.z)*smoothstep(-.35,.5,r.y+r.x*.35);'+
  'c+=(.62+.34*smoothstep(.75,.42,v)+.14*sin(x*3.+v*2.))*B(v,.34,.86,.15,.14);c+=.80*B(x,-.92,-.56,.10,.14)*B(r.y,-.55,.60,.25,.2);c+=.48*B(x,.60,.93,.09,.08)*B(r.y,-.75,.45,.2,.2);c+=.30*B(v,-.72,-.44,.14,.08);c*=1.-.66*B(v,-.24,.10,.12,.09);return c;}'+
  'void main(){vec3 N=normalize(n);vec3 V=normalize(vec3(-p.xy*.17,1.));if(dot(N,V)<0.)N=-N;'+
  /* slow ripples in the metal, then a slightly blurred reflection */
  'vec3 k=o3*1.75;N=normalize(N+.15*vec3(sin(k.y*2.1+k.z*1.7+t*.55),sin(k.x*1.9-k.z*2.2-t*.45),sin(k.x*2.4+k.y*1.5+t*.4)));'+
  'vec3 r=reflect(-V,N);vec3 dv=fwidth(N);float fz=clamp(length(dv)*5.,0.,3.5);vec3 h=vec3(.075,.055,-.065)*(1.+fz);float c=room(r)*.40+room(normalize(r+h))*.20+room(normalize(r-h))*.20+room(normalize(r+h.yzx))*.10+room(normalize(r-h.yzx))*.10;'+
  'float in_=dot(N,normalize(o3+vec3(0.,0.,.001)));float ao=mix(.60,1.,smoothstep(-.9,.45,in_));ao*=mix(.66,1.,smoothstep(-1.,.35,p.z));c*=ao;'+
  'float f=pow(1.-max(dot(N,V),0.),4.);c+=f*.42*ao;c+=.85*pow(max(dot(r,normalize(vec3(-.40,.66,.62))),0.),46.)*ao/(1.+2.*fz);c+=smoothstep(.80,1.,e)*.05;'+
  'c=c/(1.+.30*c)*1.04;vec3 o=vec3(c)*mix(vec3(.95,.97,1.02),vec3(1.),smoothstep(.2,.9,c));'+
  /* the lit wall behind shows up in the edges and undersides */
  'float g=.62*f+.34*smoothstep(-.05,-.95,r.z)+.12*smoothstep(-.3,-.95,r.y);o=mix(o,L*(.35+.75*c),clamp(g,0.,.72)*ao);'+
  'gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(.94)),1.);}';
  /* cross-section: a thin band that swells gently into a soft round rim, with no crease anywhere. Points and their direction */
  function band(){var a=[],i,k,n=20,E=.030,rim=.062,X=.875;function th(x){var q=Math.min(1,Math.max(0,(Math.abs(x)-.30)/(X-.30)));return E+(rim-E)*q*q*(3-2*q)}
    function side(g){for(var i=0;i<=n;i++){var x=-Math.cos(Math.PI*i/n)*X*g;a.push([x,th(x)*g])}for(var k=1;k<12;k++){var r=Math.PI/2-Math.PI*k/12;a.push([g*(X+.125*Math.cos(r)),g*rim*Math.sin(r)])}}
    side(1);side(-1);
    return a.map(function(p,i){var b=a[(i+1)%a.length],c=a[(i+a.length-1)%a.length],l=Math.hypot(b[0]-c[0],b[1]-c[1])||1;return[p[0],p[1],(b[0]-c[0])/l,(b[1]-c[1])/l]})}
  function hex(v){var c=document.createElement('canvas').getContext('2d');c.fillStyle='#ecca8e';c.fillStyle=v.trim();var h=c.fillStyle;return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)/255})}
  document.querySelectorAll('.scene canvas').forEach(function(cv){
    var box=cv.parentElement,area=box.parentElement,gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
    function plain(){box.classList.add('flat')}
    if(!gl||!gl.getExtension('OES_standard_derivatives'))return plain();
    function sh(k,x){var o=gl.createShader(k);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(o));return o}
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return plain();gl.useProgram(pr);
    var sec=band(),M=sec.length,V=[],I=[],i,j;
    for(i=0;i<=NU;i++)for(j=0;j<=M;j++){var z=sec[j%M];V.push(i/NU*TAU,z[0],z[1],z[2],z[3])}
    for(i=0;i<NU;i++)for(j=0;j<M;j++){var a=i*(M+1)+j,b=a+M+1;I.push(a,b,a+1,a+1,b,b+1)}
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
    [['u',1,0],['s',4,4]].forEach(function(x){var l=gl.getAttribLocation(pr,x[0]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,x[1],gl.FLOAT,false,20,x[2])});gl.enable(gl.DEPTH_TEST);
    var U={};['R','P','A','t','fl','sc','gr','m','w','L'].forEach(function(k){U[k]=gl.getUniformLocation(pr,k)});
    var wd=1,ht=1,S=1,cap=9,floor=1.25,cx=.5,cy=.5,size=1,raf=0,seen=false,last=0,slow=0,T=calm?3:0,yaw=0,pit=0,vy=0,vp=0,lean=[0,0],to=[0,0],mx=9,my=9,mz=0,mt=0,drag=null,wv=[0,9,0],gone=0,want=0,spin=0,born=0,life=0,gr=area.id==='stage'&&document.documentElement.classList.contains('opens')&&!calm?0:1,col=[1,1,1];
    function size_(){wd=cv.clientWidth;ht=cv.clientHeight;if(!wd)return;var px=devicePixelRatio||1;floor=Math.min(1.5,Math.max(1.25,px));S=Math.max(floor,Math.min(cap,3.5,Math.max(2,px*1.5),Math.sqrt(5.6e6/(wd*ht))));cv.width=Math.round(wd*S);cv.height=Math.round(ht*S);gl.viewport(0,0,cv.width,cv.height);
      var c=getComputedStyle(box);cx=parseFloat(c.getPropertyValue('--cx'))||.5;cy=parseFloat(c.getPropertyValue('--cy'))||.5;size=(parseFloat(c.getPropertyValue('--size'))||.4)*Math.min(ht,wd*.72);col=hex(c.getPropertyValue('--glow'));draw(performance.now())}
    function draw(now){
      var rt=Math.max(0,(now-last)/1000),dt=Math.min(.05,rt);last=now;if(!calm)T+=dt;
      if(!drag){yaw+=vy*dt;pit+=vp*dt;var d=Math.exp(-dt*1.7);vy*=d;vp*=d;pit*=Math.exp(-dt*.9);yaw-=Math.sin(yaw)*dt*.35*(Math.abs(vy)<.6?1:0)}
      lean[0]+=(to[0]-lean[0])*.06;lean[1]+=(to[1]-lean[1])*.06;mz+=(mt-mz)*.09;gone+=(want-gone)*Math.min(1,Math.min(.3,rt)*(want?4.6:3.2));spin*=Math.exp(-dt*1.4);yaw+=spin*dt;
      wv[1]+=dt*2.3;wv[2]*=Math.exp(-dt*.95);
      var y=yaw+lean[0]*.30+.16*Math.sin(T*.23)+gone*2.6,x=pit+lean[1]*.22+.07*Math.sin(T*.31),z=.10*Math.sin(T*.19),a=Math.cos(y),b=Math.sin(y),c=Math.cos(x),e=Math.sin(x),f=Math.cos(z),g=Math.sin(z);
      gl.uniformMatrix3fv(U.R,false,[f*a+g*e*b,g*c,-f*b+g*e*a,-g*a+f*e*b,f*c,g*b+f*e*a,c*b,-e,c*a]);
      gl.uniform4f(U.P,cx*2-1,1-cy*2,0,0);gl.uniform2f(U.A,2*size/wd,2*size/ht);gl.uniform1f(U.t,T);if(life){var bq=Math.min(1,(now-born)/life);gr=Math.max(gr,1-Math.pow(1-bq,2.2));if(bq>=1)life=0}gl.uniform1f(U.gr,gr);gl.uniform1f(U.fl,gone*3);gl.uniform1f(U.sc,1-gone*.86);
      gl.uniform3f(U.m,mx,my,mz);gl.uniform4f(U.w,wv[0],wv[1],wv[2],0);gl.uniform3fv(U.L,col);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0);cv.style.opacity=Math.max(0,Math.min(1,(.9-gone)*3))}
    function loop(n){var d=n-last;if(d>30&&d<400){if(++slow>60&&S>floor){cap=Math.max(floor,S*.82);slow=0;size_()}}else if(slow)slow--;draw(n);raf=requestAnimationFrame(loop)}
    function run(){cancelAnimationFrame(raf);raf=0;if(seen&&!calm&&!document.hidden)raf=requestAnimationFrame(loop)}
    new ResizeObserver(size_).observe(cv);new IntersectionObserver(function(e){seen=e[0].isIntersecting;run()}).observe(cv);document.addEventListener('visibilitychange',run);document.addEventListener('vfstill',function(){calm=window.VF&&VF.still();run()});
    new MutationObserver(size_).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();cancelAnimationFrame(raf);plain()});
    function at(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left-cx*wd)/size,-(e.clientY-r.top-cy*ht)/size]}
    function on(p){return Math.hypot(p[0]/1.75,p[1]/1.35)<1&&!want}
    function busy(e){return e.target.closest&&e.target.closest('a,button,input,label,select,textarea,summary,.glass,.lightc')}
    function wave(p){wv=[Math.atan2(p[1]/.8,p[0]/1.22),0,1]}
    area.addEventListener('pointermove',function(e){var p=at(e);
      if(drag){var dx=e.clientX-drag[0],dy=e.clientY-drag[1],tm=Math.max(8,e.timeStamp-drag[2])/1000,k=1/size*1.05;yaw+=dx*k;pit=Math.max(-1.1,Math.min(1.1,pit+dy*k));vy=vy*.6+dx*k/tm*.4;vp=vp*.6+dy*k/tm*.4;drag=[e.clientX,e.clientY,e.timeStamp,drag[3]+Math.abs(dx)+Math.abs(dy)];mx=p[0];my=p[1];if(calm)draw(performance.now());if(drag[3]>24)box.classList.add('tried');return}
      if(e.pointerType==='touch')return;mx=p[0];my=p[1];mt=on(p)?1:0;to=[Math.max(-1,Math.min(1,p[0]/2)),Math.max(-1,Math.min(1,-p[1]/2))];area.style.cursor=on(p)&&!busy(e)?'grab':''},{passive:true});
    area.addEventListener('pointerleave',function(){if(!drag){mt=0;to=[0,0]}});
    area.addEventListener('pointerdown',function(e){if(e.button||busy(e))return;var p=at(e);if(!on(p))return;drag=[e.clientX,e.clientY,e.timeStamp,0];vy=vp=0;mx=p[0];my=p[1];mt=1;area.style.cursor='grabbing';area.classList.add('spinning');try{area.setPointerCapture(e.pointerId)}catch(_){}} );
    ['pointerup','pointercancel'].forEach(function(n){area.addEventListener(n,function(e){if(!drag)return;if(n==='pointerup'&&drag[3]<8)wave(at(e));if(e.timeStamp-drag[2]>90)vy=vp=0;vy=Math.max(-7,Math.min(7,vy));vp=Math.max(-4,Math.min(4,vp));drag=null;if(e.pointerType==='touch')mt=0;area.style.cursor='';area.classList.remove('spinning')})});
    cv.birth=function(ms){if(gr>=1)return;born=performance.now();life=ms;spin=1.5;yaw-=.9};cv.tip=function(){var r=cv.getBoundingClientRect();return[r.left+cx*wd-size*1.02,r.top+cy*ht+size*.5]};
    cv.pulse=function(){wave([1,0]);spin=2.4};cv.away=function(v){want=v?1:0;if(calm){gone=want;draw(performance.now())}};
    box.classList.add('live');
  });
})();
