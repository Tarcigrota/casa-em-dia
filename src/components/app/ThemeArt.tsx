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

function Urso({ x, cor, barriga, simbolo }: { x: number; cor: string; barriga: string; simbolo: React.ReactNode }) {
  return (
    <g transform={`translate(${x} 18)`}>
      <circle cx="-18" cy="8" r="9" fill={cor} /><circle cx="18" cy="8" r="9" fill={cor} />
      <circle cx="-18" cy="8" r="4.5" fill={barriga} /><circle cx="18" cy="8" r="4.5" fill={barriga} />
      <ellipse cx="0" cy="68" rx="24" ry="28" fill={cor} />
      <ellipse cx="0" cy="70" rx="15" ry="17" fill={barriga} />
      <circle cx="0" cy="26" r="22" fill={cor} />
      <ellipse cx="0" cy="33" rx="10" ry="7.5" fill={barriga} />
      <circle cx="-8" cy="22" r="2.6" fill="#2B1B3A" /><circle cx="8" cy="22" r="2.6" fill="#2B1B3A" />
      <path d="M-3 30 h6 l-3 3.5 z" fill="#2B1B3A" />
      <path d="M-4 36 q4 3 8 0" stroke="#2B1B3A" strokeWidth="1.5" fill="none" />
      <g transform="translate(0 70)">{simbolo}</g>
    </g>
  );
}

function Ursinhos() {
  const arco = (
    <g fill="none" strokeWidth="2.4">
      <path d="M-9 4 a9 9 0 0 1 18 0" stroke="#E5484D" /><path d="M-6.5 4 a6.5 6.5 0 0 1 13 0" stroke="#F5B731" />
      <path d="M-4 4 a4 4 0 0 1 8 0" stroke="#3FA7D6" />
    </g>
  );
  const sol = <g><circle r="5" fill="#F59E0B" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="-1" y="-10" width="2" height="4" fill="#F59E0B" transform={`rotate(${a})`} />)}</g>;
  const coracao = <path d="M0 7 C -12 -2 -6 -10 0 -4 C 6 -10 12 -2 0 7 z" fill="#E5484D" />;
  const nuvem = <g fill="#5B8BD9"><circle cx="-4" cy="0" r="4" /><circle cx="3" cy="-1" r="5" /><circle cx="7" cy="2" r="3" /><rect x="-8" y="0" width="17" height="4" rx="2" /><path d="M-2 5 v4 M2 5 v5 M6 5 v3" stroke="#5B8BD9" strokeWidth="1.3" /></g>;
  return (
    <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden>
      <path d="M10 118 a100 70 0 0 1 200 0" fill="none" stroke="#F9C6D9" strokeWidth="8" opacity=".6" />
      <path d="M22 118 a88 60 0 0 1 176 0" fill="none" stroke="#FCE7A6" strokeWidth="8" opacity=".6" />
      <Urso x={40} cor="#F5A3C7" barriga="#FDE2EE" simbolo={arco} />
      <Urso x={92} cor="#B07A4E" barriga="#E9C9A6" simbolo={coracao} />
      <Urso x={144} cor="#F7C948" barriga="#FFF1BE" simbolo={sol} />
      <Urso x={192} cor="#7FA7E0" barriga="#D6E4F7" simbolo={nuvem} />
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

function Ferro() {
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="reator"><stop offset="0" stopColor="#E6FBFF" /><stop offset=".5" stopColor="#7FE3F5" /><stop offset="1" stopColor="#1E8BA8" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="160" cy="70" r="30" fill="url(#reator)" />
      <circle cx="160" cy="70" r="14" fill="none" stroke="#BFF3FB" strokeWidth="3" />
      <g transform="translate(70 8)">
        <path d="M0 10 Q30 -8 60 10 L64 60 Q60 92 30 104 Q0 92 -4 60 Z" fill="#B3171D" />
        <path d="M10 26 Q30 18 50 26 L52 58 Q48 80 30 88 Q12 80 8 58 Z" fill="#E8B54A" />
        <path d="M14 42 L27 46 L27 50 L13 48 Z M46 42 L33 46 L33 50 L47 48 Z" fill="#E6FBFF" />
        <path d="M22 70 H38 M24 76 H36" stroke="#8A5A12" strokeWidth="2" />
        <path d="M30 26 V40" stroke="#B88520" strokeWidth="1.5" />
      </g>
      <path d="M10 110 L40 80 M20 116 L60 76" stroke="#E8B54A" strokeWidth="2" opacity=".5" />
    </svg>
  );
}

export function ArteTema({ tema, className }: { tema: Tema; className?: string }) {
  const A = { pomar: Pomar, ursinhos: Ursinhos, abstrato: Abstrato, ferro: Ferro }[tema];
  return <div className={className}><A /></div>;
}
