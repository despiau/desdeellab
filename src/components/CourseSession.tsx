'use client';

import { useEffect } from 'react';

/**
 * Carga el script de acceso del curso (cuentas, videos del preview y avisos) y lo vuelve a pasar
 * cada vez que se entra a una página del curso, para que cierre o abra lo que corresponda.
 */
export default function CourseSession() {
  useEffect(() => {
    const run = () => window.DEL?.run?.();
    if (window.DEL?.run) {
      run();
      return;
    }
    let s = document.querySelector<HTMLScriptElement>('script[data-del-acceso]');
    if (!s) {
      s = document.createElement('script');
      s.src = '/cursos/acceso.js?v=10';
      s.async = true;
      s.dataset.delAcceso = '1';
      document.head.appendChild(s);
    }
    // El script se ejecuta solo la primera vez que carga; si ya estaba en camino, no hace falta más.
  }, []);
  return null;
}
