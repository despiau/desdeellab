/* Desde El Lab · acceso a los cursos: cuentas (Supabase Auth), videos de preview protegidos y lista de avisos */
(function(){
var SB_URL='https://opavafcgbedfyxgyzwzs.supabase.co',SB_KEY='sb_publishable_o4h-EpxO6OwGrQRip6i2kQ_Oey6c7t-',BUCKET='curso';
var sb=null,ready=null;
function medir(e,p){try{if(window.gtag)window.gtag('event',e,p||{});}catch(x){}}
/* Estadísticas del video de la lección: cuándo empieza, 25, 50 y 75 %, y cuándo termina */
function medirVideo(el){var q={},n=location.pathname.split('/').filter(Boolean).pop();function d(c){return{video_title:'Lección '+n,video_provider:'curso',video_percent:c,video_duration:Math.round(el.duration||0)};}
 el.addEventListener('play',function(){if(!q.i){q.i=1;medir('video_start',d(0));}});
 el.addEventListener('timeupdate',function(){var c=el.duration?100*el.currentTime/el.duration:0;[25,50,75].forEach(function(k){if(c>=k&&!q[k]){q[k]=1;medir('video_progress',d(k));}});});
 el.addEventListener('ended',function(){if(!q.f){q.f=1;medir('video_complete',d(100));}});}
function load(){if(ready)return ready;ready=new Promise(function(ok,no){if(window.supabase){ok();return;}var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s);}).then(function(){sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});return sb;}).catch(function(e){ready=null;throw e;});return ready;}
function here(){return location.pathname+location.search;}
function cuenta(modo){return '/cursos/cuenta/?'+(modo?'m='+modo+'&':'')+'next='+encodeURIComponent(here());}
function nav(ses){window.DEL.ses=!!ses;try{window.dispatchEvent(new CustomEvent('del:session',{detail:{in:!!ses}}));}catch(e){}}
function gate(ses){var walls=document.querySelectorAll('[data-wall]'),gs=document.querySelectorAll('[data-gated]'),vs=document.querySelectorAll('[data-video]');
 walls.forEach(function(w){w.hidden=!!ses;w.querySelectorAll('a[data-go]').forEach(function(a){a.href=cuenta(a.dataset.go);});});
 gs.forEach(function(g){g.hidden=!ses;});
 vs.forEach(function(v){if(!ses){v.innerHTML='<a class="lockv" href="'+cuenta('crear')+'" style="background-image:linear-gradient(180deg,rgba(5,8,10,.62),rgba(5,8,10,.9)),url('+v.dataset.poster+')"><svg class="lkic" viewBox="0 0 12 14" aria-hidden="true"><path fill-rule="evenodd" d="M3 6V4a3 3 0 0 1 6 0v2h1v8H2V6zm1.5 0h3V4a1.5 1.5 0 0 0-3 0z"/></svg><b>Preview del curso</b><span>Crea tu cuenta para verlo</span></a>';return;}
  if(v.dataset.on)return;v.dataset.on=1;v.innerHTML='<div class="ph">CARGANDO EL VIDEO</div>';
  sb.storage.from(BUCKET).createSignedUrl(v.dataset.video,60*60*4).then(function(r){if(r.error||!r.data){v.innerHTML='<div class="ph">NO SE PUDO CARGAR EL VIDEO. RECARGA LA PÁGINA.</div>';v.dataset.on='';return;}
   var el=document.createElement('video');el.controls=true;el.playsInline=true;el.preload='metadata';el.poster=v.dataset.poster;el.src=r.data.signedUrl;el.setAttribute('controlsList','nodownload');v.innerHTML='';v.appendChild(el);medirVideo(el);});});}
function avisos(ses){document.querySelectorAll('form.aviso').forEach(function(f){if(f.dataset.on)return;f.dataset.on=1;var em=f.querySelector('input[type=email]'),er=f.parentNode.querySelector('.err'),ok=f.parentNode.querySelector('.ok');
 if(ses&&ses.user&&ses.user.email&&!em.value)em.value=ses.user.email;
 try{if(localStorage.getItem('del_aviso_'+f.dataset.curso)){f.hidden=true;ok.hidden=false;}}catch(e){}
 f.addEventListener('submit',function(ev){ev.preventDefault();var v=em.value.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){er.textContent='Escribe un email válido.';return;}er.textContent='';var b=f.querySelector('button');b.disabled=true;
  window.DEL.avisar(v,f.dataset.curso).then(function(){f.hidden=true;ok.hidden=false;}).catch(function(){er.textContent='No se pudo guardar. Intenta otra vez.';b.disabled=false;});});});}
window.DEL={load:load,
 avisar:function(email,curso,nombre){return fetch(SB_URL+'/rest/v1/avisos_curso',{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({email:email,curso:curso||'todos',nombre:nombre||null,pagina:location.pathname})}).then(function(r){if(!r.ok&&r.status!==409)throw 0;if(r.ok)medir('generate_lead',{origen:location.pathname.indexOf('/cuenta')>0?'crear-cuenta':'curso'});try{localStorage.setItem('del_aviso_'+(curso||'todos'),'1');localStorage.setItem('del_aviso','1');}catch(e){}document.cookie='del_pop=ok;max-age=31536000;path=/;SameSite=Lax';try{window.dispatchEvent(new Event('del:joined'));}catch(e){}});}};
var sub=false;
function run(){load().then(function(){sb.auth.getSession().then(function(r){var ses=r.data&&r.data.session;nav(ses);gate(ses);avisos(ses);});if(!sub){sub=true;sb.auth.onAuthStateChange(function(ev,ses){if(ev==='SIGNED_OUT'||ev==='SIGNED_IN'){nav(ses);gate(ses);}});}}).catch(function(){nav(null);gate(null);avisos(null);});}
window.DEL.run=run;
window.DEL.salir=function(){load().then(function(){return sb.auth.signOut();}).then(function(){location.reload();});};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
