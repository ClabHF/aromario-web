(function(){
var d=document,r=d.documentElement,h=d.querySelector('header.top');
function onS(){h.classList.toggle('stuck',scrollY>20)}addEventListener('scroll',onS,{passive:true});onS();
d.querySelector('.theme').addEventListener('click',function(){
 var dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
 r.dataset.theme=dark?'light':'dark';try{localStorage.setItem('aromario_theme',r.dataset.theme)}catch(e){}sync()});
function sync(){var t=d.querySelector('.theme'),k=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;t.setAttribute('aria-checked',k?'true':'false')}sync();
var b=d.querySelector('.burger');b.addEventListener('click',function(){var o=h.classList.toggle('open');b.setAttribute('aria-expanded',o)});
h.querySelectorAll('nav a').forEach(function(a){a.addEventListener('click',function(){h.classList.remove('open');b.setAttribute('aria-expanded','false')})});
var v=d.querySelector('[data-moment]');if('IntersectionObserver' in window&&v){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){v.classList.add('lit');io.disconnect()}},{threshold:.45});io.observe(v)}
})();
