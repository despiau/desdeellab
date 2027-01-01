import Reveal from './Reveal';
import WaitlistForm from './WaitlistForm';

/** Cierre de página: la misma acción del inicio, otra vez a mano. */
export default function FinalCTA({
  origen,
  title = 'Sé de los primeros en entrar.',
  lead = 'Un email el día que abra el curso y otro cuando salga el libro. Mientras tanto, los videos y las explicaciones están aquí.',
}: {
  origen: string;
  title?: string;
  lead?: string;
}) {
  return (
    <section className="sec hairline relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="grid-dots absolute inset-0" />
        <div className="pool absolute left-1/2 top-[18%] h-[520px] w-[900px] -translate-x-1/2" />
      </div>
      <Reveal className="wrap flex flex-col items-center text-center">
        <p className="tag tag-lime">
          <span className="dot-live" />
          Curso básico · Pronto
        </p>
        <h2 className="h-display mt-6 max-w-[16ch] text-[clamp(38px,6vw,76px)]">{title}</h2>
        <p className="lead mt-5 max-w-[50ch]">{lead}</p>
        <WaitlistForm origen={origen} className="mt-9 w-full max-w-[540px] text-left" />
      </Reveal>
    </section>
  );
}
