/* Aviso del curso. Sale una sola vez y recuerda la respuesta en una cookie para no molestar. */
(function(){
var d=document,K='del_pop',U='https://opavafcgbedfyxgyzwzs.supabase.co/rest/v1/avisos_curso',A='sb_publishable_o4h-EpxO6OwGrQRip6i2kQ_Oey6c7t-',el,prev,on=false,t0=Date.now(),armed=true;
function ck(){var m=d.cookie.match(/(?:^|; )del_pop=([^;]*)/);return m?m[1]:''}
function setck(v,days){d.cookie=K+'='+v+';path=/;max-age='+(days*86400)+';SameSite=Lax'+(location.protocol==='https:'?';Secure':'')}
function known(){try{if(localStorage.getItem('del_aviso')||localStorage.getItem('del_email'))return true;for(var i=0;i<localStorage.length;i++){if(/^sb-.+-auth-token$/.test(localStorage.key(i)))return true}}catch(e){}return false}
function build(){
el=d.createElement('div');el.className='pop';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','pop-h2');
el.innerHTML='<div class="pop-b" data-x></div><div class="pop-c" tabindex="-1"><button class="pop-x" type="button" data-x aria-label="Cerrar"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6" fill="none"/></svg></button>'
+'<div class="pop-i"><img src="/img/lab/luis-s.webp" alt="" width="393" height="420"><span class="kick">Pronto</span></div>'
+'<div class="pop-t"><div class="pop-q"><span class="mono">Curso de péptidos · Desde El Lab</span><h2 id="pop-h2">El curso llega pronto</h2>'
+'<p class="pop-p">Qué son los péptidos, cómo actúan y cómo leer la evidencia, explicado en video desde el lab. Deja tu email y te aviso el día que abra.</p>'
+'<form novalidate><label for="pop-e" class="pop-l">Tu email</label><input id="pop-e" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" required><input type="text" name="web" tabindex="-1" autocomplete="off" class="pop-hp" aria-hidden="true"><button class="btn k" type="submit">Avísame</button></form>'
+'<p class="pop-err" role="alert"></p><p class="pop-f">Solo avisos del curso. Te das de baja cuando quieras.</p><button class="pop-no" type="button" data-x>Ahora no</button></div>'
+'<div class="pop-ok" hidden><h2>Listo. Te aviso el día que abra.</h2><p class="pop-p">Mientras tanto, la introducción y el módulo 1 se pueden ver como preview con tu cuenta.</p><a class="btn k" href="/cursos/basico/">Ver el preview</a></div></div></div>';
d.body.appendChild(el);
el.addEventListener('click',function(e){if(e.target.closest('[data-x]'))hide(true)});
el.addEventListener('keydown',function(e){if(e.key==='Escape'){hide(true);return}
 if(e.key!=='Tab')return;var f=[].filter.call(el.querySelectorAll('button,a[href],input:not(.pop-hp)'),function(n){return n.offsetParent!==null});if(!f.length)return;
 var a=f[0],z=f[f.length-1];if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}});
var f=el.querySelector('form'),er=el.querySelector('.pop-err');
f.addEventListener('submit',function(e){e.preventDefault();var em=f.querySelector('input[type=email]').value.trim(),b=f.querySelector('button');
 if(f.querySelector('.pop-hp').value){done();return}
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){er.textContent='Escribe un email válido.';return}
 er.textContent='';b.disabled=true;
 fetch(U,{method:'POST',headers:{apikey:A,Authorization:'Bearer '+A,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({email:em,curso:'todos',nombre:null,pagina:location.pathname})})
 .then(function(r){if(!r.ok&&r.status!==409)throw 0;done()}).catch(function(){er.textContent='No se pudo guardar. Intenta otra vez.';b.disabled=false})});
}
function done(){setck('ok',365);try{localStorage.setItem('del_aviso','1')}catch(e){}el.querySelector('.pop-q').hidden=true;var ok=el.querySelector('.pop-ok');ok.hidden=false;ok.querySelector('a').focus()}
function show(){if(on)return;if(!el)build();on=true;prev=d.activeElement;el.classList.add('on');d.documentElement.classList.add('pop-on');
 var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;(fine?el.querySelector('#pop-e'):el.querySelector('.pop-c')).focus()}
function hide(mark){if(!on)return;on=false;el.classList.remove('on');d.documentElement.classList.remove('pop-on');if(mark&&!ck())setck('x',14);if(prev&&prev.focus)try{prev.focus()}catch(e){}}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pop]');if(b){e.preventDefault();show()}});
if(ck())return;
if(known()){setck('ok',365);return}
if(/^\/cursos\/(cuenta|basico\/[^\/]+)\//.test(location.pathname))return;
function fire(){if(!armed)return;armed=false;removeEventListener('scroll',sc);d.removeEventListener('mouseout',mo);if(!on&&!ck())show()}
function sc(){if(Date.now()-t0>4000&&(scrollY+innerHeight)/d.documentElement.scrollHeight>.5)fire()}
function mo(e){if(Date.now()-t0>5000&&!e.relatedTarget&&e.clientY<=0)fire()}
setTimeout(fire,14000);addEventListener('scroll',sc,{passive:true});d.addEventListener('mouseout',mo);
})();
