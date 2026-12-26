/* The liquid behind the glass: blobs of the logo's lime and blue that join and part like drops, drawn with WebGL.
   Pauses off screen and in hidden tabs, stands still for reduced motion, and leaves plain circles if WebGL is missing. */
(function(){
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches,VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
  FS='precision highp float;uniform vec2 r;uniform vec3 b[9];uniform float s;const int N=9;'+
  'void main(){vec2 q=gl_FragCoord.xy/s;float f=0.,l=0.;vec2 g=vec2(0.);for(int i=0;i<N;i++){vec2 d=q-b[i].xy;float k=b[i].z*b[i].z/(dot(d,d)+1.);f+=k;if(i<3)l+=k;g+=-2.*k*d/(dot(d,d)+1.);}'+
  'float w=length(g)*1.2/s+.004;float a=smoothstep(1.-w,1.+w,f);if(a<.004){gl_FragColor=vec4(0.);return;}'+
  'float t=smoothstep(.4,.6,l/f);vec3 c=mix(vec3(.184,.337,1.),vec3(.827,.961,.231),t);'+
  'float h=clamp((f-1.)*1.1,0.,1.);vec2 n=normalize(g+vec2(1e-5))*(1.-h);float up=dot(n,normalize(vec2(-.5,-.86)));'+
  'c+=.20*max(up,0.)*(1.-h);c-=.16*max(-up,0.)*(1.-h);float sp=smoothstep(.80,1.,up)*smoothstep(.02,.16,h)*smoothstep(.62,.28,h);c=mix(c,vec3(1.),sp*.55);gl_FragColor=vec4(c*a,a);}';
  /* x and y as shares of the area, size as a share of its shorter side; the first three are lime */
  var SETS={hero:{wide:[[.66,.75,.17],[.80,.88,.07],[.55,.50,.05],[.92,.52,.22],[.78,.33,.16],[.60,.30,.08],[1.02,.81,.13],[.44,.20,.055],[.70,.54,.06]],
      tall:[[.90,.46,.19],[.62,.50,.05],[.06,.31,.09],[.10,.17,.20],[.84,.20,.22],[.50,.13,.11],[1.0,.34,.14],[.0,.42,.07],[.5,.27,.06]]},
    reach:{wide:[[.08,.34,.15],[.24,.22,.06],[.90,.84,.07],[.62,.28,.13],[.84,.32,.13],[.98,.55,.12],[.47,.86,.05],[.01,.66,.09],[.44,.42,.05]],
      tall:[[.06,.16,.20],[.40,.12,.08],[.95,.86,.10],[.92,.18,.20],[.70,.12,.10],[1.0,.46,.18],[.0,.72,.12],[.02,.42,.10],[.5,.52,.06]]}};
  document.querySelectorAll('canvas.liquid').forEach(function(cv){
    var gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false});if(!gl)return;
    function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
    gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
    var uB=gl.getUniformLocation(pr,'b'),uS=gl.getUniformLocation(pr,'s'),W=0,H=0,S=1,raf=0,seen=false,mx=0,my=0,tx=0,ty=0,hot=false,area=cv.parentElement;
    cv.parentElement.classList.add('has-liquid');
    function size(){W=cv.clientWidth;H=cv.clientHeight;S=Math.min(devicePixelRatio||1,W>1400?1:1.5);cv.width=Math.round(W*S);cv.height=Math.round(H*S);gl.viewport(0,0,cv.width,cv.height);draw(performance.now())}
    function draw(now){
      var t=still?6:now/1000,set=SETS[cv.dataset.set][W>940?'wide':'tall'],m=Math.min(W,H,900),o=[];
      mx+=(tx-mx)*.05;my+=(ty-my)*.05;
      set.forEach(function(d,i){var a=t*(.16+i*.021)+i*2.1,x=d[0]*W+Math.cos(a)*m*.055,y=d[1]*H+Math.sin(a*1.13)*m*.06;
        if(hot){var dx=mx-x,dy=my-y,k=Math.max(0,1-Math.hypot(dx,dy)/(m*.5));x+=dx*k*.22;y+=dy*k*.22}
        o.push(x,y,d[2]*m*.86)});
      gl.uniform3fv(uB,o);gl.uniform1f(uS,S);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
    }
    function loop(n){draw(n);raf=requestAnimationFrame(loop)}
    function run(){cancelAnimationFrame(raf);raf=0;if(seen&&!still&&!document.hidden)raf=requestAnimationFrame(loop)}
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(function(e){seen=e[0].isIntersecting;run()}).observe(cv);
    document.addEventListener('visibilitychange',run);
    if(matchMedia('(pointer: fine)').matches&&!still)area.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();tx=e.clientX-r.left;ty=H-(e.clientY-r.top);if(!hot){mx=tx;my=ty;hot=true}},{passive:true});
  });
})();
