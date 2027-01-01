import { medir } from './medir';
import { SB } from './site';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const validEmail = (v: string) => EMAIL.test(v.trim());

/** Guarda el email en la lista de avisos del curso. `origen` dice desde qué parte de la página se apuntó. */
export async function joinWaitlist(email: string, origen: string) {
  const res = await fetch(`${SB.url}/rest/v1/avisos_curso`, {
    method: 'POST',
    headers: {
      apikey: SB.key,
      Authorization: `Bearer ${SB.key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      curso: 'todos',
      nombre: null,
      pagina: `${location.pathname}#${origen}`.slice(0, 120),
    }),
  });
  // 409: ese email ya estaba en la lista. Para la persona es lo mismo: quedó apuntada.
  if (!res.ok && res.status !== 409) throw new Error('waitlist');
  if (res.ok) medir('generate_lead', { origen });
  markJoined();
}

export function markJoined() {
  try {
    localStorage.setItem('del_aviso', '1');
    localStorage.setItem('del_aviso_todos', '1');
  } catch {}
  setCookie('del_pop', 'ok', 365);
  window.dispatchEvent(new Event('del:joined'));
}

export function hasJoined() {
  try {
    if (localStorage.getItem('del_aviso') || localStorage.getItem('del_email')) return true;
  } catch {}
  return getCookie('del_pop') === 'ok';
}

export function hasSession() {
  try {
    return !!localStorage.getItem(SB.authKey);
  } catch {
    return false;
  }
}

export function setCookie(name: string, value: string, days: number) {
  document.cookie = `${name}=${value};max-age=${days * 86400};path=/;SameSite=Lax`;
}

export function getCookie(name: string) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return m ? m[1] : '';
}
