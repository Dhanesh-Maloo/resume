/* Slow violet light behind the hero portrait. Plain WebGL, no library.
   Without WebGL the CSS gradient on .hero is what visitors see. */
(function () {
  var canvas = document.getElementById('hero-light');
  var gl = canvas && canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  var vertex = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fragment = [
    'precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    'return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}',
    'void main(){vec2 u=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;',
    'vec2 c=r.x>r.y?vec2(.24*r.x/r.y,.02):vec2(0.,-.24);',
    'vec2 q=p-c-m*.05;',
    'float w=fbm(p*1.6+vec2(t*.05,-t*.04));',
    'float f=fbm(vec2(p.x*1.1+p.y*.9,p.y*.45-p.x*.3)*2.6+w*2.4+t*.03);',
    'float silk=pow(.5+.5*sin(f*17.+w*5.),3.);',
    'float glow=exp(-dot(q,q)*(r.x>r.y?3.4:11.));',
    'vec3 col=vec3(.055,.031,.098);',
    'col+=vec3(.278,.188,.525)*glow*1.35;',
    'col+=vec3(.42,.29,.86)*silk*(glow*.75+.05);',
    'col+=vec3(.66,.62,1.)*pow(silk,4.)*glow*.38;',
    'col*=mix(.62,1.,smoothstep(0.,.4,u.y));',
    'col+=(h(gl_FragCoord.xy+t)-.5)*.022;',
    'gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  function shader(type, source) {
    var s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  }
  var program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  var uSize = gl.getUniformLocation(program, 'r');
  var uTime = gl.getUniformLocation(program, 't');
  var uMouse = gl.getUniformLocation(program, 'm');

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var onScreen = true, frame = 0, mouse = [0, 0], eased = [0, 0];

  function draw(now) {
    frame = 0;
    eased[0] += (mouse[0] - eased[0]) * 0.04;
    eased[1] += (mouse[1] - eased[1]) * 0.04;
    gl.uniform2f(uSize, canvas.width, canvas.height);
    gl.uniform1f(uTime, 20 + (still ? 0 : now / 1000));
    gl.uniform2f(uMouse, eased[0], eased[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still && onScreen) frame = requestAnimationFrame(draw);
  }
  function wake() { if (!frame) frame = requestAnimationFrame(draw); }

  // Soft light needs few pixels: render at half resolution and let CSS scale it up.
  new ResizeObserver(function () {
    canvas.width = Math.max(1, canvas.clientWidth / 2);
    canvas.height = Math.max(1, canvas.clientHeight / 2);
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  }).observe(canvas);
  new IntersectionObserver(function (entries) {
    onScreen = entries[0].isIntersecting;
    if (onScreen) wake();
  }).observe(canvas);
  if (!still) window.addEventListener('pointermove', function (e) {
    mouse = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2];
  }, { passive: true });
  canvas.classList.add('ready');
})();
