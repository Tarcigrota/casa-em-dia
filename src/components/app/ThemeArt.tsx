import { Citrus, Heart, Shapes, Shield } from "lucide-react";
import type { Tema } from "@/lib/temas";

export const IconeTema = ({ tema, className }: { tema: Tema; className?: string }) => {
  const I = { pomar: Citrus, ursinhos: Heart, abstrato: Shapes, ferro: Shield }[tema];
  return <I className={className} />;
};

/* Ilustrações desenhadas no próprio app */
function Laranja({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#F59E0B" />
      <circle cx={x} cy={y} r={r} fill="url(#brilho)" />
      <path d={`M${x} ${y - r} q ${r * 0.6} ${-r * 0.7} ${r * 1.1} ${-r * 0.3} q ${-r * 0.5} ${r * 0.6} ${-r * 1.1} ${r * 0.3}`} fill="#4D9A3A" />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.15} fill="#FFF7E0" opacity={0.7} />
    </g>
  );
}

function Pomar() {
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="brilho" cx="35%" cy="35%"><stop offset="0" stopColor="#FFD58A" stopOpacity=".8" /><stop offset="1" stopColor="#EA7A12" stopOpacity=".3" /></radialGradient>
      </defs>
      <path d="M10 100 q 40 -60 90 -50 q 50 10 90 -30" stroke="#6B4423" strokeWidth="4" fill="none" />
      {[[40, 70], [80, 52], [130, 48], [165, 30]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={(y ?? 0) - 10} rx="16" ry="7" fill={i % 2 ? "#5FAE45" : "#3E8A33"} transform={`rotate(${i % 2 ? -30 : 25} ${x} ${(y ?? 0) - 10})`} />
      ))}
      <Laranja x={60} y={82} r={18} />
      <Laranja x={115} y={70} r={14} />
      <Laranja x={158} y={55} r={16} />
      <circle cx="185" cy="95" r="7" fill="#E5484D" /><path d="M185 88 l2 -6" stroke="#4D9A3A" strokeWidth="2" />
      <circle cx="20" cy="40" r="5" fill="#FFE08A" />
    </svg>
  );
}

/* Ursinho original (pelúcia genérica com laço) */
function Ursinho({ x, y, cor, focinho, laco }: { x: number; y: number; cor: string; focinho: string; laco: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="-15" cy="-14" r="8" fill={cor} /><circle cx="15" cy="-14" r="8" fill={cor} />
      <circle cx="-15" cy="-14" r="4" fill={focinho} /><circle cx="15" cy="-14" r="4" fill={focinho} />
      <ellipse cx="0" cy="30" rx="20" ry="18" fill={cor} />
      <circle cx="0" cy="0" r="20" fill={cor} />
      <ellipse cx="0" cy="6" rx="9" ry="7" fill={focinho} />
      <circle cx="-7" cy="-4" r="2.3" fill="#3A2A44" /><circle cx="7" cy="-4" r="2.3" fill="#3A2A44" />
      <ellipse cx="0" cy="3.5" rx="3" ry="2.2" fill="#3A2A44" />
      <path d="M-3 8 q3 3 6 0" stroke="#3A2A44" strokeWidth="1.4" fill="none" />
      <circle cx="-12" cy="5" r="3" fill="#F9A8C9" opacity=".7" /><circle cx="12" cy="5" r="3" fill="#F9A8C9" opacity=".7" />
      <path d="M0 18 l-9 -5 v10 z M0 18 l9 -5 v10 z" fill={laco} /><circle cx="0" cy="18" r="2.5" fill={laco} />
    </g>
  );
}

function Nuvem({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFFFFF">
      <circle cx="-10" cy="2" r="8" /><circle cx="2" cy="-3" r="11" /><circle cx="14" cy="3" r="7" />
      <rect x="-18" y="2" width="38" height="9" rx="4.5" />
    </g>
  );
}

function Ursinhos() {
  const cores = ["#F47C9B", "#F9B54C", "#F7DC6F", "#7ED6A5", "#79B8F3", "#B49BF0"];
  return (
    <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden>
      {cores.map((c, i) => (
        <path key={c} d={`M${30 + i * 7} 118 a${80 - i * 7} ${78 - i * 7} 0 0 1 ${160 - i * 14} 0`} fill="none" stroke={c} strokeWidth="7" />
      ))}
      <Nuvem x={34} y={104} /><Nuvem x={186} y={104} />
      <Nuvem x={186} y={28} s={0.6} />
      <Ursinho x={110} y={70} cor="#C99A6E" focinho="#F2DDC4" laco="#F47C9B" />
      <path d="M40 30 C 30 20 34 12 40 18 C 46 12 50 20 40 30 z" fill="#F47C9B" />
      <path d="M70 18 C 64 12 66 7 70 11 C 74 7 76 12 70 18 z" fill="#F9B54C" />
      {[[150, 14], [24, 60], [200, 62]].map(([x, y]) => (
        <path key={`${x}`} d={`M${x} ${(y ?? 0) - 5} l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5 z`} fill="#F7DC6F" />
      ))}
    </svg>
  );
}

function Abstrato() {
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      <circle cx="150" cy="50" r="42" fill="#1F8A57" opacity=".85" />
      <circle cx="120" cy="80" r="26" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      <rect x="30" y="30" width="46" height="46" rx="4" fill="#111" transform="rotate(18 53 53)" />
      <path d="M10 100 q 40 -30 80 0 t 80 0" stroke="#A7E3C3" strokeWidth="3" fill="none" />
      <circle cx="88" cy="28" r="6" fill="#FFFFFF" />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={175 + (i % 2) * 8} cy={95 + Math.floor(i / 2) * 8} r="2" fill="#FFFFFF" />)}
    </svg>
  );
}

/* Armadura: placas metálicas vermelho e dourado com núcleo de energia (formas abstratas) */
function Ferro() {
  const hex = (x: number, y: number, r: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="nucleo"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".45" stopColor="#8EE9F8" /><stop offset="1" stopColor="#1E8BA8" stopOpacity="0" /></radialGradient>
        <linearGradient id="ouro" x1="0" x2="1"><stop offset="0" stopColor="#F3CF6B" /><stop offset="1" stopColor="#B8862A" /></linearGradient>
      </defs>
      {[[40, 40, 22], [78, 62, 22], [40, 84, 22], [116, 40, 22], [116, 84, 22]].map(([x, y, r], i) => (
        <polygon key={i} points={hex(x!, y!, r!)} fill={i % 2 ? "url(#ouro)" : "#B3171D"} stroke="#1A1A1A" strokeWidth="2" />
      ))}
      <circle cx="160" cy="62" r="34" fill="url(#nucleo)" />
      <circle cx="160" cy="62" r="16" fill="none" stroke="#DFF9FD" strokeWidth="3" />
      <circle cx="160" cy="62" r="24" fill="none" stroke="url(#ouro)" strokeWidth="3" strokeDasharray="6 4" />
      <path d="M6 112 H70 L82 100 H130" stroke="#E8B54A" strokeWidth="2" fill="none" opacity=".7" />
      {[30, 50, 70].map((x) => <circle key={x} cx={x} cy="112" r="2" fill="#E8B54A" />)}
    </svg>
  );
}

export function ArteTema({ tema, className }: { tema: Tema; className?: string }) {
  const A = { pomar: Pomar, ursinhos: Ursinhos, abstrato: Abstrato, ferro: Ferro }[tema];
  return <div className={className}><A /></div>;
}
