/**
 * Google Analytics 4, propiedad "Desde El Lab".
 * Todos los eventos pasan por `medir`. Fuera de desdeellab.com no se envía nada, así las pruebas y las copias locales no cuentan.
 * Nunca se manda el email ni otro dato que identifique a la persona.
 */
export const GA_ID = 'G-NJZBXVJHWH';

type Datos = Record<string, string | number | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...a: unknown[]) => void;
    /** Carga Analytics (lo llama el arranque o el botón "Sí" del aviso de Europa). */
    DEL_ga?: () => void;
    /** Cuenta una página al navegar dentro del sitio. */
    DEL_pagina?: () => void;
    /** La persona está en Europa y todavía no ha contestado. */
    DEL_preguntar?: boolean;
  }
}

export function medir(evento: string, datos: Datos = {}) {
  try {
    window.gtag?.('event', evento, datos);
  } catch {}
}

/** Permiso para contar visitas: 'si', 'no' o null si nunca ha contestado. */
export function permiso(): 'si' | 'no' | null {
  try {
    const v = localStorage.getItem('del_ga');
    return v === 'si' || v === 'no' ? v : null;
  } catch {
    return null;
  }
}

export function guardarPermiso(v: 'si' | 'no') {
  try {
    localStorage.setItem('del_ga', v);
  } catch {}
  window.DEL_preguntar = false;
  if (v === 'si') window.DEL_ga?.();
  else window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
}

/** Espacio Económico Europeo, Reino Unido y Suiza: ahí las cookies de medición necesitan un sí antes. */
const EUROPA = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ');

/**
 * Arranque de Analytics, escrito en la página para que corra antes que lo demás.
 * - Publicidad apagada siempre: ni señales de Google ni anuncios personalizados.
 * - La dirección que se manda va limpia: solo los parámetros de campaña y el tema, nunca el resto (ahí puede ir un enlace de acceso).
 * - Si la dirección trae un email o una clave, se borra de la barra antes de contar nada, y la página anterior se manda sin parámetros.
 * - Dentro de la app de Instagram, Facebook o TikTok no llega de dónde viene la visita: se anota aquí por el navegador.
 */
export const GA_INICIO = `(function(w,d,l){
if(/[?&](clave|email)=/.test(l.search)){try{history.replaceState(null,'',l.pathname+(/\\/cuenta\\/$/.test(l.pathname)?'?m=crear':''))}catch(e){}}
var ref=d.referrer||'';if(ref.indexOf(l.origin)===0)ref=ref.split('?')[0].split('#')[0];
var ls=function(k){try{return localStorage.getItem(k)}catch(e){return null}},real=l.hostname==='desdeellab.com',ult='';
if(!real&&!ls('del_ga_prueba'))return;
function dir(primera){var k=[],camp=0,u=navigator.userAgent;new URLSearchParams(l.search).forEach(function(v,n){if(/^(utm_[a-z_]+|gclid|gbraid|wbraid|dclid|cat)$/.test(n)&&v.indexOf('@')<0){k.push(n+'='+encodeURIComponent(v));if(n!=='cat')camp=1;}});
if(primera&&!camp&&(!d.referrer||d.referrer.indexOf(l.origin)!==0)){var app=/Instagram/.test(u)?'instagram':/FBA[NV]|FB_IAB/.test(u)?'facebook':/BytedanceWebview|musical_ly|TikTok/i.test(u)?'tiktok':'';if(app)k.push('utm_source='+app,'utm_medium=social','utm_campaign=app');}
return l.origin+l.pathname+(k.length?'?'+k.join('&'):'');}
w.DEL_ga=function(){if(w.gtag)return;w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer.push(arguments);};
var no=function(a,r){var c={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:a};if(r)c.region=r;return c;};
gtag('consent','default',no('granted'));if(ls('del_ga')!=='si')gtag('consent','default',no('denied',${JSON.stringify(EUROPA)}));
ult=dir(1);gtag('js',new Date());gtag('set','ads_data_redaction',true);gtag('set',{page_location:ult,page_title:d.title,page_referrer:ref});
gtag('config','${GA_ID}',{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});gtag('event','page_view');
if(real){var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';d.head.appendChild(s);}};
w.DEL_pagina=function(){if(!w.gtag)return;var n=dir(0);if(n===ult)return;gtag('set',{page_location:n,page_title:d.title,page_referrer:ult});ult=n;gtag('event','page_view');};
if(ls('del_ga')==='no')return;
var z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
if(ls('del_ga')!=='si'&&/^(Europe\\/|Atlantic\\/(Canary|Madeira|Azores|Faroe|Faeroe|Reykjavik)|Arctic\\/|Africa\\/Ceuta|Asia\\/Nicosia)/.test(z)){w.DEL_preguntar=true;return;}
w.DEL_ga();
})(window,document,location);`;
