// Copia solo los iconos que usa el sitio (Hugeicons, set gratuito) a src/lib/icons.ts como datos planos.
import * as all from '@hugeicons/core-free-icons';
import { writeFileSync } from 'node:fs';
const map = {
  search: 'Search01Icon', menu: 'Menu01Icon', close: 'Cancel01Icon', arrowRight: 'ArrowRight02Icon', arrowUpRight: 'ArrowUpRight01Icon',
  arrowLeft: 'ArrowLeft01Icon', chevronDown: 'ArrowDown01Icon', chevronRight: 'ArrowRight01Icon', play: 'PlayIcon', instagram: 'InstagramIcon',
  check: 'Tick02Icon', checkCircle: 'CheckmarkCircle02Icon', clock: 'Clock01Icon', lock: 'LockIcon', mail: 'Mail01Icon',
  certificate: 'Certificate01Icon', video: 'Video01Icon', calculator: 'Calculator01Icon', hourglass: 'HourglassIcon', chart: 'ChartLineData01Icon',
  brain: 'Brain02Icon', dumbbell: 'Dumbbell01Icon', weight: 'WeightScaleIcon', shield: 'SecurityCheckIcon', news: 'News01Icon',
  injection: 'InjectionIcon', molecules: 'MoleculesIcon', dna: 'Dna01Icon', megaphone: 'Megaphone01Icon', microscope: 'MicroscopeIcon',
  moon: 'Moon02Icon', testTube: 'TestTube01Icon', book: 'Book02Icon', user: 'UserIcon', login: 'Login01Icon', logout: 'Logout01Icon',
  carousel: 'CarouselHorizontalIcon', image: 'Image01Icon', link: 'LinkSquare02Icon', question: 'HelpCircleIcon', sparkles: 'SparklesIcon',
  student: 'StudentIcon', stethoscope: 'Stethoscope02Icon', filter: 'FilterIcon', infinity: 'Infinity01Icon', heart: 'FavouriteIcon',
  plus: 'Add01Icon', bell: 'Notification03Icon', fire: 'Fire02Icon', grid: 'GridViewIcon', calendar: 'Calendar03Icon', quote: 'QuoteDownIcon',
  pill: 'PillIcon', syringe: 'SyringeIcon', labs: 'LabsIcon', award: 'Award01Icon', timer: 'Timer01Icon', layers: 'Layers01Icon',
};
let out = '// Generado por scripts/build_icons.mjs. Iconos de Hugeicons (set gratuito).\nexport type IconData = readonly (readonly [string, Record<string, string>])[];\n';
const missing = [];
for (const [k, name] of Object.entries(map)) {
  const d = all[name];
  if (!d) { missing.push(name); continue; }
  const clean = d.map(([tag, attrs]) => { const { key, ...rest } = attrs; return [tag, rest]; });
  out += `export const ${k}: IconData = ${JSON.stringify(clean)};\n`;
}
writeFileSync(new URL('../src/lib/icons.ts', import.meta.url), out);
console.log('iconos:', Object.keys(map).length - missing.length, 'faltan:', missing.join(' ') || 'ninguno', 'bytes:', out.length);
