'use client';

import { useEffect } from 'react';

/**
 * Las páginas anteriores traen sus propios scripts (calculadoras, preguntas, hoja de apuntes).
 * Se ejecutan cuando el contenido ya está en la página, también al llegar navegando dentro del sitio.
 */
export default function LegacyScripts({ scripts, course }: { scripts: string[]; course: boolean }) {
  useEffect(() => {
    const added: HTMLScriptElement[] = [];
    for (const code of scripts) {
      const s = document.createElement('script');
      // En su propio ámbito: así se puede volver a entrar a la página sin que choquen las variables.
      s.text = `;(function(){\n${code}\n})();`;
      document.body.appendChild(s);
      added.push(s);
    }
    if (course) {
      if (window.DEL?.run) window.DEL.run();
      else if (!document.querySelector('script[data-del-acceso]')) {
        const s = document.createElement('script');
        s.src = '/cursos/acceso.js?v=10';
        s.async = true;
        s.dataset.delAcceso = '1';
        document.head.appendChild(s);
      }
    }
    return () => added.forEach(s => s.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
