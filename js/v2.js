(function(){var p=location.pathname;if(/\/index\.html$/.test(p)&&history.replaceState)history.replaceState(null,'',p.slice(0,-10)+location.search+location.hash)})();
(function(){
var d=document,r=d.documentElement,h=d.querySelector('header.top');
function onS(){h.classList.toggle('stuck',scrollY>20)}addEventListener('scroll',onS,{passive:true});onS();
d.querySelector('.theme').addEventListener('click',function(){
 var dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
 r.dataset.theme=dark?'light':'dark';try{localStorage.setItem('aromario_theme',r.dataset.theme)}catch(e){}sync()});
function sync(){var t=d.querySelector('.theme'),k=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;t.setAttribute('aria-checked',k?'true':'false')}sync();
var b=d.querySelector('.burger'),bOpen=b.getAttribute('aria-label'),bClose={es:'Cerrar menú',en:'Close menu',pt:'Fechar menu',fr:'Fermer le menu',de:'Menü schließen',it:'Chiudi menu',ar:'إغلاق القائمة',tr:'Menüyü kapat',pl:'Zamknij menu',ro:'Închide meniul',el:'Κλείσιμο μενού',hu:'Menü bezárása',cs:'Zavřít nabídku',nl:'Menu sluiten'}[(r.lang||'es').slice(0,2)]||bOpen;
function setB(o){b.setAttribute('aria-expanded',o?'true':'false');b.setAttribute('aria-label',o?bClose:bOpen)}
var nv=h.querySelector('nav'),dl=h.querySelector('.btn.sm');if(nv&&dl){var na=d.createElement('a');na.className='nav-dl';na.href=dl.getAttribute('href');na.textContent=dl.textContent;nv.appendChild(na)}
b.addEventListener('click',function(){setB(h.classList.toggle('open'))});
h.querySelectorAll('nav a').forEach(function(a){a.addEventListener('click',function(){h.classList.remove('open');setB(false)})});
/* Escape o tocar fuera cierra el menú y la lista de idiomas */
var lg=h.querySelector('details.lang');
d.addEventListener('click',function(e){if(lg&&lg.open&&!lg.contains(e.target))lg.open=false});
d.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(lg&&lg.open){lg.open=false;lg.querySelector('summary').focus()}else if(h.classList.contains('open')){h.classList.remove('open');setB(false);b.focus()}});
/* Fotos de fondo: se piden una pantalla antes de verse */
var bg=d.querySelectorAll('.ft-card .vis.ph,.mix .r.scene');if('IntersectionObserver' in window){var bo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');bo.unobserve(e.target)}})},{rootMargin:'900px 0px'});bg.forEach(function(e){bo.observe(e)})}else bg.forEach(function(e){e.classList.add('on')});
var v=d.querySelector('[data-moment]');if('IntersectionObserver' in window&&v){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){v.classList.add('lit');io.disconnect()}},{threshold:.45});io.observe(v)}
})();
/* Logo del cierre: intro una vez por carga de página, cuando entra en pantalla */
(function(){
var el=document.querySelector('[data-logo]');if(!el)return;var img=el.querySelector('img');
function done(){el.classList.remove('pre');el.classList.add('done')}
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){done();return}
var c=document.createElement('canvas');c.width=520;c.height=640;var gl=c.getContext('webgl',{premultipliedAlpha:true,alpha:true});if(!gl){done();return}
el.classList.add('pre');el.insertBefore(c,img.nextSibling);
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;varying vec2 v;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=texture2D(t,vec2(v.x,.5+v.y*.5)).r;gl_FragColor=vec4(min(c,vec3(a)),a);}'));
gl.linkProgram(p);gl.useProgram(p);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
var l=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)});gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
var v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';var run=false,fin=false;
function draw(){if(fin)return;if(v.readyState>=2){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}requestAnimationFrame(draw)}
function end(){if(fin)return;fin=true;done();setTimeout(function(){c.remove()},700)}
v.addEventListener('ended',end);v.addEventListener('error',end);
function start(){if(run)return;run=true;
 v.src=img.getAttribute('src').replace('aromario-logo.webp','logo-intro.mp4');
 var pr=v.play();if(pr&&pr.catch)pr.catch(end);requestAnimationFrame(draw);setTimeout(function(){if(v.currentTime<.1)end()},5000)}
var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();start()}},{threshold:.6});io.observe(el);
})();
