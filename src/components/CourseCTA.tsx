'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Icon from './Icon';
import { arrowRight } from '@/lib/icons';
import { crearCuenta } from '@/lib/curso';
import { hasSession } from '@/lib/waitlist';

/** El botón principal del curso: crear la cuenta o, si ya hay sesión, seguir directo al curso. */
export default function CourseCTA({
  next = '/cursos/basico/',
  children = 'Crear mi cuenta y ver el preview',
  dentro = 'Entrar al curso',
  className = 'btn btn-lime',
}: {
  next?: string;
  children?: ReactNode;
  dentro?: ReactNode;
  className?: string;
}) {
  const [ses, setSes] = useState(false);
  useEffect(() => {
    setSes(hasSession());
    const on = (e: Event) => setSes(!!(e as CustomEvent).detail?.in);
    window.addEventListener('del:session', on);
    return () => window.removeEventListener('del:session', on);
  }, []);
  return (
    <a href={ses ? next : crearCuenta(next)} className={className} data-course-cta>
      {ses ? dentro : children}
      <Icon icon={arrowRight} size={18} />
    </a>
  );
}
