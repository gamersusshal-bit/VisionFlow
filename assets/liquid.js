/* Liquid silver. Drops join and part like mercury and reflect a dark studio with white lights above and one orange light low down, drawn with WebGL.
   A canvas.liquid looks for [data-at] markers in its section: "home" is where the big drop rests, "1", "2" and "3"
   are where it splits to when the section has data-state="split". Pauses off screen and in hidden tabs, stands
   still for reduced motion, and leaves a plain silver ball if WebGL is missing. */
(function(){
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches,VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
  FS='precision highp float;uniform vec3 b[9];uniform float s,t,h;uniform vec2 m;'+
  'float band(float v,float a,float c,float e,float g){return smoothstep(a-e,a+e,v)*(1.-smoothstep(c-g,c+g,v));}'+
  /* the studio: near-black room, one wide light above, a thin one below, a window on the left */
  'float room(vec3 R){float v=R.y+.16*sin(R.x*2.3+t*.35)+.06*sin(R.x*5.1-t*.5+R.y*3.),u=R.x+.10*sin(R.y*3.2+t*.3);'+
  'float c=.10+.34*smoothstep(-.9,1.,v);c+=.92*band(v,.30,.66,.018,.16);c+=.42*band(v,.80,.94,.05,.05);c+=.55*band(v,-.62,-.30,.20,.02);c+=.16*band(v,-1.,-.8,.1,.1);'+
  'c+=.75*band(u,-.86,-.66,.03,.05)*band(R.y,-.35,.55,.12,.12);c+=.30*band(u,.62,.9,.10,.03)*smoothstep(-.8,.4,R.y);c*=1.-.80*band(v,-.12,.22,.12,.03);return c;}'+
  'void main(){vec2 q=gl_FragCoord.xy/s;float f=0.,w=0.;vec2 g=vec2(0.);'+
  'for(int i=0;i<9;i++){vec2 d=q-b[i].xy;float D=dot(d,d)+1.,k=b[i].z*b[i].z/D;k*=sqrt(k);f+=k;w+=k*b[i].z;g+=-3.*k*d/D;}'+
  'float glow=.075*smoothstep(.05,1.,f);float e=length(g)*1.1/s+.004,a=smoothstep(1.-e,1.+e,f);'+
  'if(a<.004){gl_FragColor=vec4(vec3(1.,.72,.5)*glow,glow);return;}'+
  'float r=w/f;vec2 n2=-g*r/(3.*pow(max(f,1.),1.6667));float l=length(n2);if(l>.999)n2*=.999/l;'+
  'vec2 z=q/(b[0].z*1.9);n2+=.034*vec2(sin(z.y*3.1+t*.9)+.6*sin(z.x*4.7-t*.7),sin(z.x*2.7-t*.8)+.6*sin(z.y*5.3+t*.6))*(1.-l*l);'+
  'float rd=length(q-m);n2+=(q-m)/(rd+1.)*h*.16*sin(rd*.075-t*7.)*exp(-rd*.008);'+
  'l=min(dot(n2,n2),.998);vec3 n=vec3(n2,sqrt(1.-l));vec3 R=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);'+
  'float c=room(R);c=mix(c,1.,.55*pow(1.-n.z,3.5));'+
  'float sp=pow(max(dot(R,normalize(vec3(-.42,.62,.66))),0.),90.);c+=sp*1.3;c+=.5*pow(max(dot(R,normalize(vec3(.6,-.35,.7))),0.),60.);'+
  'c=c/(1.+.22*c)*1.13;vec3 o=mix(vec3(.90,.94,1.03),vec3(1.),smoothstep(.2,1.,c))*c;float k=.40*smoothstep(.05,-.85,R.y)+.50*smoothstep(.55,1.,abs(R.x))*(1.-smoothstep(.2,.8,R.y));o=mix(o,o*vec3(1.55,.66,.27)+vec3(.16,.045,.0),clamp(k,0.,.86));gl_FragColor=vec4(min(o,1.)*a+vec3(1.,.72,.5)*glow*(1.-a),max(a,glow));}';
  document.querySelectorAll('canvas.liquid').forEach(function(cv){
    var gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false}),area=cv.parentElement;if(!gl)return;
    function sh(k,x){var o=gl.createShader(k);gl.shaderSource(o,x);gl.compileShader(o);return o}
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
    gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
    function U(n){return gl.getUniformLocation(pr,n)}
    var uB=U('b'),uS=U('s'),uT=U('t'),uH=U('h'),uM=U('m'),W=0,H=0,S=1,cap=1.75,raf=0,seen=false,last=0,slow=0,P=[],spots={},ring=0,px=0,py=0,hot=0,hx=0,hy=0,i;
    for(i=0;i<9;i++)P.push([0,0,0]);
    area.classList.add('has-liquid');
    function find(){var o=cv.getBoundingClientRect();spots={};area.querySelectorAll('[data-at]').forEach(function(e){var r=e.getBoundingClientRect();if(r.width)spots[e.dataset.at]=[r.left-o.left+r.width/2,r.top-o.top+r.height/2,Math.min(r.width,r.height)/2]})}
    function goal(i,t){
      var j=i%3,k=i/3|0,a=t*(.22+i*.03)+i*2.1;
      if(area.dataset.state==='split'&&spots[3]){var s=spots[j+1];if(!k)return[s[0]+Math.cos(a)*s[2]*.05,s[1]+Math.sin(a*1.2)*s[2]*.07,s[2]*.74];
        return[s[0]+Math.cos(a*2.2)*s[2]*(.80+.16*k),s[1]+Math.sin(a*2.2)*s[2]*(.72+.12*k),s[2]*(k===1?.17:.10)]}
      var c=spots.home||[W/2,H/2,Math.min(W,H)*.2],R=c[2];
      if(!k)return[c[0]+Math.cos(a+j*2.09)*R*.27,c[1]+Math.sin(a*1.1+j*2.09)*R*.25,R*[.56,.50,.46][j]];
      var d=R*(1.07+.17*Math.sin(t*.31+i*1.7));return[c[0]+Math.cos(a*1.25)*d,c[1]+Math.sin(a*1.25)*d*.94,R*[.13,.085,.165,.06,.105,.05][i-3]]}
    function draw(now){
      var t=still?9:now/1000,dt=Math.min(.05,(now-last)/1000||.016);last=now;ring*=Math.exp(-dt*1.9);hx+=(px-hx)*.08;hy+=(py-hy)*.08;var o=[];
      P.forEach(function(p,i){var g=goal(i,t),k=still||!p[2]?1:1-Math.exp(-dt*(3.4-i*.16));
        if(hot&&!still){var x=hx-g[0],y=hy-g[1],q=Math.max(0,1-Math.hypot(x,y)/(g[2]*2.4+150));g[0]+=x*q*.24;g[1]+=y*q*.24}
        p[0]+=(g[0]-p[0])*k;p[1]+=(g[1]-p[1])*k;p[2]+=(g[2]-p[2])*k;o.push(p[0],H-p[1],p[2]*(1+ring*.10*Math.sin(t*9+i)))});
      gl.uniform3fv(uB,o);gl.uniform1f(uS,S);gl.uniform1f(uT,t);gl.uniform1f(uH,still?0:ring);gl.uniform2f(uM,o[0],o[1]);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}
    function size(){W=cv.clientWidth;H=cv.clientHeight;S=Math.min(devicePixelRatio||1,cap);cv.width=Math.max(1,Math.round(W*S));cv.height=Math.max(1,Math.round(H*S));gl.viewport(0,0,cv.width,cv.height);find();draw(performance.now())}
    /* slow device: draw fewer pixels rather than fewer frames */
    function loop(n){var d=n-last;if(d>30&&d<400){if(++slow>40&&cap>.6){cap=Math.max(.6,Math.min(cap,S)*.72);slow=0;size()}}else if(slow)slow--;draw(n);raf=requestAnimationFrame(loop)}
    function run(){cancelAnimationFrame(raf);raf=0;if(seen&&!still&&!document.hidden)raf=requestAnimationFrame(loop)}
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(function(e){seen=e[0].isIntersecting;run()}).observe(cv);
    document.addEventListener('visibilitychange',run);
    if(document.fonts)document.fonts.ready.then(find);addEventListener('load',find);
    if(!still)area.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;if(!hot){hx=px;hy=py;hot=1}},{passive:true});
    cv.ripple=function(){ring=1};
    cv.settle=function(){find();if(still)draw(performance.now())};
    cv.centre=function(){var r=cv.getBoundingClientRect(),c=spots.home||[W/2,H/2];return[r.left+c[0],r.top+c[1]]};
  });
})();
