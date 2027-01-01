import type { ReactNode } from 'react';

export default function SectionHead({
  kicker,
  title,
  lead,
  action,
  center = false,
  className = '',
}: {
  kicker?: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-5 ${center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'} ${className}`}>
      <div className={center ? 'max-w-[760px]' : 'max-w-[720px]'}>
        {kicker && <p className="kicker kicker-lime mb-3.5">{kicker}</p>}
        <h2 className="h-section">{title}</h2>
        {lead && <p className="lead mt-4">{lead}</p>}
      </div>
      {action && <div className="flex-none">{action}</div>}
    </div>
  );
}
