import Icon from './Icon';
import LessonRow from './LessonRow';
import * as I from '@/lib/icons';
import { ABIERTAS, INTRO, MODULOS, VIDEOS } from '@/lib/curso';

/** Todos los módulos y todos los videos del curso, al lado (o debajo) del video que se está viendo. */
export default function CourseTree({ current }: { current: string }) {
  return (
    <nav aria-label="Todos los videos del curso" className="rounded-[22px] border border-line bg-panel/80 p-2">
      <div className="flex items-baseline justify-between gap-3 px-2 pb-1.5 pt-1.5">
        <h2 className="font-display text-[18px] font-bold leading-tight tracking-[-0.02em]">Todos los videos</h2>
        <span className="font-mono text-[11.5px] text-mute">
          {ABIERTAS.length} de {VIDEOS} abiertos
        </span>
      </div>
      <LessonRow l={INTRO} current={current === 'intro'} />
      {MODULOS.map(m => (
        <details key={m.n} className="tree" open={m.abierto}>
          <summary>
            <span className={`font-mono text-[12px] font-medium ${m.abierto ? 'text-lime' : 'text-mute'}`}>M{m.n}</span>
            <span className="min-w-0 flex-1 text-[14.5px] font-semibold leading-tight text-ink">{m.title}</span>
            {!m.abierto && <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-mute">Pronto</span>}
            <span className="tree-x">
              <Icon icon={I.chevronDown} size={16} />
            </span>
          </summary>
          <ol className="pb-1">
            {m.lessons.map(l => (
              <li key={l.n}>
                <LessonRow l={l} current={l.slug === current} />
              </li>
            ))}
          </ol>
        </details>
      ))}
    </nav>
  );
}
