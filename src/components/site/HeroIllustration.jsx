import { motion as Motion, useReducedMotion } from "framer-motion";

/*
 * "BabyHugs boutique": a little shop front with an arched signboard, bunting,
 * a display window full of clothes and baby essentials, and an open door.
 * Pure SVG. One colour family (pink) plus the yellow sun as the only accent.
 */

const INK = "#2d2a4a";
const C = {
  pink: "#ff6b9a",
  pinkMid: "#ff8fb3",
  pinkLight: "#ffc2d6",
  pinkSoft: "#ffdbe8",
  pinkPale: "#fff4f8",
  backdrop: "#ffeef4",
  sun: "#ffc23d",
  white: "#ffffff",
  deep: "#c9306a",
};
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };

/* ---------- items (drawn upward from 0,0 = bottom centre) ---------- */
function Heart({ x = 0, y = 0, s = 1, fill = C.white }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 6 c-6 -8 -16 -2 -10 6 l10 9 l10 -9 c6 -8 -4 -14 -10 -6z" fill={fill} />;
}

function FoldedClothes() {
  return (
    <g>
      <rect x={-36} y={-24} width={72} height={22} rx={7} fill={C.pinkSoft} {...S} />
      <rect x={-38} y={-46} width={76} height={22} rx={7} fill={C.white} {...S} />
      <rect x={-34} y={-68} width={68} height={22} rx={7} fill={C.pink} {...S} />
      <Heart y={-66} s={0.7} />
    </g>
  );
}

function Bottle() {
  return (
    <g>
      <path d="M-9 -70 Q-9 -90 0 -92 Q9 -90 9 -70 Z" fill={C.pinkSoft} {...S} />
      <rect x={-21} y={-72} width={42} height={12} rx={4} fill={C.pink} {...S} />
      <rect x={-18} y={-60} width={36} height={58} rx={11} fill={C.white} {...S} />
      {[-18, -30, -42].map((y) => (
        <path key={y} d={`M-18 ${y} L-8 ${y}`} stroke={C.pinkMid} strokeWidth={3} strokeLinecap="round" />
      ))}
      <Heart x={6} y={-34} s={0.6} fill={C.pink} />
    </g>
  );
}

function Teddy() {
  return (
    <g>
      <circle cx={-17} cy={-80} r={9} fill={C.pinkMid} {...S} />
      <circle cx={17} cy={-80} r={9} fill={C.pinkMid} {...S} />
      <ellipse cx={0} cy={-24} rx={27} ry={23} fill={C.pinkMid} {...S} />
      <ellipse cx={-26} cy={-28} rx={8} ry={12} fill={C.pinkMid} {...S} transform="rotate(25 -26 -28)" />
      <ellipse cx={26} cy={-28} rx={8} ry={12} fill={C.pinkMid} {...S} transform="rotate(-25 26 -28)" />
      <ellipse cx={0} cy={-18} rx={14} ry={11} fill={C.pinkSoft} />
      <circle cx={0} cy={-62} r={23} fill={C.pinkMid} {...S} />
      <ellipse cx={0} cy={-55} rx={10} ry={8} fill={C.white} />
      <circle cx={0} cy={-58} r={3} fill={INK} />
      <circle cx={-8} cy={-67} r={2.8} fill={INK} />
      <circle cx={8} cy={-67} r={2.8} fill={INK} />
      <path d="M-4 -52 Q0 -49 4 -52" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M-10 -40 L0 -36 L10 -40 L10 -32 L0 -36 L-10 -32 Z" fill={C.deep} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

function Sipper() {
  const handle = (d) => (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d={d} fill="none" stroke={C.pinkSoft} strokeWidth={2} strokeLinecap="round" />
    </>
  );
  return (
    <g>
      {handle("M-20 -46 Q-36 -46 -36 -32 Q-36 -18 -20 -18")}
      {handle("M20 -46 Q36 -46 36 -32 Q36 -18 20 -18")}
      <path d="M-6 -68 L-4 -84 Q0 -88 4 -84 L6 -68 Z" fill={C.sun} {...S} />
      <rect x={-23} y={-70} width={46} height={11} rx={4} fill={C.white} {...S} />
      <path d="M-20 -59 L20 -59 L17 -6 Q16 -2 12 -2 L-12 -2 Q-16 -2 -17 -6 Z" fill={C.pink} {...S} />
      <circle cx={-6} cy={-38} r={3} fill={C.white} />
      <circle cx={6} cy={-26} r={3} fill={C.white} />
      <circle cx={4} cy={-46} r={2.5} fill={C.white} />
    </g>
  );
}

function GiftBox() {
  return (
    <g>
      <rect x={-31} y={-50} width={62} height={48} rx={6} fill={C.pink} {...S} />
      <rect x={-6} y={-48} width={12} height={45} fill={C.white} />
      <rect x={-36} y={-62} width={72} height={16} rx={5} fill={C.pinkMid} {...S} />
      <rect x={-6} y={-60} width={12} height={13} fill={C.white} />
      <ellipse cx={-12} cy={-70} rx={12} ry={8} fill={C.white} {...S} transform="rotate(-20 -12 -70)" />
      <ellipse cx={12} cy={-70} rx={12} ry={8} fill={C.white} {...S} transform="rotate(20 12 -70)" />
      <circle cx={0} cy={-66} r={5} fill={C.deep} stroke={INK} strokeWidth={2} />
    </g>
  );
}

/* ---------- hanging clothes (drawn downward from 0,0 = hanger hook) ---------- */
function Hanger({ w = 34 }) {
  return (
    <g>
      <path d="M0 0 Q-6 0 -6 6 Q-6 10 0 12 L0 16" fill="none" {...S} />
      <path d={`M${-w} 30 L0 16 L${w} 30`} fill="none" {...S} />
    </g>
  );
}

function Onesie() {
  return (
    <g>
      <Hanger w={34} />
      <g transform="translate(0 18)">
        <path
          d="M-34 10 L-14 4 Q0 18 14 4 L34 10 L48 36 L30 44 L28 41 L28 92 Q28 106 14 110 L8 112 Q0 100 -8 112 L-14 110 Q-28 106 -28 92 L-28 41 L-30 44 L-48 36 Z"
          fill={C.pink}
          {...S}
        />
        <Heart y={50} s={1} />
        <circle cx={-6} cy={104} r={2.5} fill={C.white} />
        <circle cx={6} cy={104} r={2.5} fill={C.white} />
      </g>
    </g>
  );
}

function Tee() {
  return (
    <g>
      <Hanger w={36} />
      <g transform="translate(0 18)">
        <path
          d="M-36 8 L-14 2 Q0 16 14 2 L36 8 L54 34 L36 46 L32 40 L32 100 L-32 100 L-32 40 L-36 46 L-54 34 Z"
          fill={C.white}
          {...S}
        />
        <path d="M-32 62 L32 62 M-32 76 L32 76" stroke={C.pinkMid} strokeWidth={6} />
        <path d="M0 22 l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1z" fill={C.sun} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      </g>
    </g>
  );
}

function Dress() {
  return (
    <g>
      <Hanger w={24} />
      <g transform="translate(0 20)">
        <path d="M-16 4 Q0 16 16 4 L22 10 L20 42 L46 112 Q0 124 -46 112 L-20 42 L-22 10 Z" fill={C.pinkLight} {...S} />
        <path d="M-20 42 Q0 48 20 42" stroke={C.deep} strokeWidth={6} fill="none" strokeLinecap="round" />
        {[
          [-18, 70],
          [8, 64],
          [-4, 90],
          [22, 92],
          [-28, 100],
          [12, 108],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={4} fill={C.white} />
        ))}
      </g>
    </g>
  );
}

/* ---------- shop front ---------- */
const WALL = { x: 90, y: 156, w: 380, h: 308 };
const WIN = { x: 112, y: 232, w: 196, h: 160 };
const DOOR = { x: 334, y: 236, w: 112, bottom: 464 };

function Signboard() {
  return (
    <g>
      <path d="M196 136 L196 98 Q196 64 232 64 L328 64 Q364 64 364 98 L364 136 Z" fill={C.white} {...S} />
      <text x={280} y={112} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={32} fill={C.deep}>
        BabyHugs
      </text>
      <text x={280} y={128} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={9} letterSpacing={2} fill={INK} opacity={0.6}>
        BABY &amp; KIDS STORE
      </text>
      <Heart x={280} y={40} s={1.1} fill={C.pink} />
    </g>
  );
}

function Bunting({ reduce }) {
  const flags = 11;
  return (
    <g>
      <path d="M96 164 Q280 184 464 164" stroke={INK} strokeWidth={2} fill="none" />
      {Array.from({ length: flags }, (_, i) => {
        const t = (i + 0.5) / flags;
        const x = 96 + 368 * t;
        const y = 164 + 2 * 20 * t * (1 - t) - 1;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <Motion.path
              d="M-9 0 L9 0 L0 17 Z"
              fill={i % 2 ? C.white : C.pinkMid}
              stroke={INK}
              strokeWidth={2}
              strokeLinejoin="round"
              {...(reduce ? {} : { animate: { rotate: [-6, 6, -6] }, transition: { duration: 3, repeat: Infinity, ease: "easeInOut", delay: i * 0.15 } })}
              style={{ originX: 0.5, originY: 0 }}
            />
          </g>
        );
      })}
    </g>
  );
}

function WindowAwning() {
  const n = 6;
  const x0 = WIN.x - 12;
  const w = (WIN.w + 24) / n;
  return (
    <g>
      <rect x={x0 - 4} y={194} width={WIN.w + 32} height={12} rx={5} fill={C.pink} {...S} />
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * w;
        return <path key={i} d={`M${x} 206 L${x + w} 206 L${x + w} 222 A${w / 2} 10 0 0 1 ${x} 222 Z`} fill={i % 2 ? C.white : C.pinkMid} {...S} />;
      })}
    </g>
  );
}

function DisplayWindow({ loop }) {
  const rail = WIN.y + 12;
  const floor = WIN.y + WIN.h - 4;
  const hang = (x, el, i, sc = 0.52) => (
    <g key={`h${i}`} transform={`translate(${x} ${rail})`}>
      <Motion.g {...loop({ rotate: [-3, 3, -3] }, 3.6, i * 0.4)} style={{ originX: 0.5, originY: 0 }}>
        <g transform={`scale(${sc})`}>{el}</g>
      </Motion.g>
    </g>
  );
  const stand = (x, el, i, sc = 0.46) => (
    <g key={`s${i}`} transform={`translate(${x} ${floor}) scale(${sc})`}>
      <Motion.g {...loop({ y: [0, -4, 0] }, 3, i * 0.3)}>{el}</Motion.g>
    </g>
  );
  return (
    <g>
      <rect x={WIN.x - 8} y={WIN.y - 8} width={WIN.w + 16} height={WIN.h + 16} rx={12} fill={C.pinkLight} {...S} />
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={6} fill="#fffafc" {...S} />
      {/* clothing rail */}
      <rect x={WIN.x + 8} y={rail - 2} width={WIN.w - 16} height={5} rx={2.5} fill={C.deep} stroke={INK} strokeWidth={1.5} />
      {/* clothes are the star */}
      {hang(WIN.x + 36, <Onesie />, 0, 0.66)}
      {hang(WIN.x + 99, <Dress />, 1, 0.7)}
      {hang(WIN.x + 162, <Tee />, 2, 0.6)}
      {/* essentials on the ledge */}
      <rect x={WIN.x + 4} y={floor - 1} width={WIN.w - 8} height={5} rx={2.5} fill={C.pinkLight} stroke={INK} strokeWidth={1.5} />
      {stand(WIN.x + 26, <Bottle />, 0, 0.42)}
      {stand(WIN.x + 66, <Teddy />, 1, 0.44)}
      {stand(WIN.x + 130, <Sipper />, 2, 0.42)}
      {stand(WIN.x + 172, <GiftBox />, 3, 0.42)}
      {/* glass shine */}
      <path d={`M${WIN.x + WIN.w - 40} ${WIN.y + 60} L${WIN.x + WIN.w - 12} ${WIN.y + 32}`} stroke={C.white} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
    </g>
  );
}

function FlowerBox() {
  const y = WIN.y + WIN.h + 24;
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = WIN.x + 14 + i * 34;
        return (
          <g key={i}>
            <path d={`M${x} ${y + 4} L${x} ${y - 10}`} stroke="#3c8c6a" strokeWidth={3} strokeLinecap="round" />
            <circle cx={x} cy={y - 14} r={8} fill={i % 2 ? C.white : C.pink} stroke={INK} strokeWidth={2} />
            <circle cx={x} cy={y - 14} r={3} fill={C.sun} />
          </g>
        );
      })}
      <rect x={WIN.x - 6} y={y} width={WIN.w + 12} height={26} rx={6} fill={C.pinkLight} {...S} />
      <path d={`M${WIN.x + 10} ${y + 13} L${WIN.x + WIN.w - 10} ${y + 13}`} stroke={C.white} strokeWidth={3} strokeLinecap="round" strokeDasharray="2 10" />
    </g>
  );
}

function Door({ loop }) {
  const { x, y, w, bottom } = DOOR;
  const mid = x + w / 2;
  return (
    <g>
      {/* frame */}
      <path d={`M${x - 8} ${bottom} L${x - 8} ${y + 36} Q${x - 8} ${y - 8} ${mid} ${y - 8} Q${x + w + 8} ${y - 8} ${x + w + 8} ${y + 36} L${x + w + 8} ${bottom} Z`} fill={C.pinkLight} {...S} />
      <path d={`M${x} ${bottom} L${x} ${y + 36} Q${x} ${y} ${mid} ${y} Q${x + w} ${y} ${x + w} ${y + 36} L${x + w} ${bottom} Z`} fill={C.pink} {...S} />
      {/* glass */}
      <path d={`M${x + 14} ${y + 104} L${x + 14} ${y + 42} Q${x + 14} ${y + 16} ${mid} ${y + 16} Q${x + w - 14} ${y + 16} ${x + w - 14} ${y + 42} L${x + w - 14} ${y + 104} Z`} fill="#fffafc" {...S} />
      <path d={`M${x + 24} ${y + 60} L${x + 44} ${y + 34}`} stroke={C.white} strokeWidth={5} strokeLinecap="round" />
      {/* OPEN sign */}
      <Motion.g {...loop({ rotate: [-4, 4, -4] }, 3.2)} style={{ originX: 0.5, originY: 0 }}>
        <path d={`M${mid - 16} ${y + 30} L${mid} ${y + 22} L${mid + 16} ${y + 30}`} stroke={INK} strokeWidth={2} fill="none" />
        <rect x={mid - 30} y={y + 30} width={60} height={26} rx={7} fill={C.white} stroke={INK} strokeWidth={2.5} />
        <text x={mid} y={y + 48} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={15} fill={C.deep}>
          OPEN
        </text>
      </Motion.g>
      {/* lower panel + handle */}
      <rect x={x + 14} y={y + 118} width={w - 28} height={bottom - y - 132} rx={8} fill={C.pinkMid} stroke={INK} strokeWidth={2} />
      <Heart x={mid} y={y + 150} s={1} fill={C.white} />
      <circle cx={x + w - 12} cy={y + 112} r={5} fill={C.sun} stroke={INK} strokeWidth={2} />
      {/* lamp */}
      <path d={`M${x + w + 22} ${y + 10} L${x + w + 22} ${y + 26}`} stroke={INK} strokeWidth={3} />
      <path d={`M${x + w + 12} ${y + 26} L${x + w + 32} ${y + 26} L${x + w + 28} ${y + 44} L${x + w + 16} ${y + 44} Z`} fill={C.sun} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {/* mat */}
      <rect x={x - 4} y={bottom} width={w + 8} height={8} rx={3} fill={C.pinkMid} stroke={INK} strokeWidth={2} />
    </g>
  );
}

function Cloud({ x, y, scale = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 30 Q0 12 18 12 Q24 -4 44 0 Q60 -6 68 12 Q86 12 86 30 Z"
      fill={C.white}
      stroke={INK}
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
  );
}

function Sparkle({ x, y, color, size = 10 }) {
  const s = size;
  return (
    <path
      transform={`translate(${x} ${y})`}
      d={`M0 ${-s} Q${s * 0.15} ${-s * 0.15} ${s} 0 Q${s * 0.15} ${s * 0.15} 0 ${s} Q${-s * 0.15} ${s * 0.15} ${-s} 0 Q${-s * 0.15} ${-s * 0.15} 0 ${-s}Z`}
      fill={color}
    />
  );
}

export default function HeroIllustration({ className = "" }) {
  const reduce = useReducedMotion();
  const loop = (animate, duration, delay = 0, ease = "easeInOut") =>
    reduce ? {} : { animate, transition: { duration, repeat: Infinity, ease, delay } };

  return (
    <svg
      viewBox="0 0 560 510"
      className={className}
      role="img"
      aria-label="The BabyHugs boutique: a shop front whose window shows a onesie, a dress and a t-shirt on a clothing rail, with a feeding bottle, teddy, sipper and gift below, next to an open door"
    >
      {/* backdrop */}
      <circle cx={280} cy={286} r={224} fill={C.backdrop} />
      <ellipse cx={280} cy={484} rx={240} ry={10} fill={C.pinkSoft} />

      {/* sun */}
      <Motion.g {...loop({ y: [0, -4, 0] }, 5)}>
        <g transform="translate(486 66)">
          <Motion.g {...loop({ rotate: 360 }, 40, 0, "linear")} style={{ originX: 0.5, originY: 0.5 }}>
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={-4} y={-54} width={8} height={14} rx={4} fill={C.sun} transform={`rotate(${i * 36})`} />
            ))}
          </Motion.g>
          <circle r={33} fill={C.sun} stroke={INK} strokeWidth={3} />
          <circle cx={-10} cy={-4} r={3.5} fill={INK} />
          <circle cx={10} cy={-4} r={3.5} fill={INK} />
          <path d="M-9 8 Q0 17 9 8" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          <circle cx={-20} cy={6} r={5} fill={C.pink} opacity={0.5} />
          <circle cx={20} cy={6} r={5} fill={C.pink} opacity={0.5} />
        </g>
      </Motion.g>

      {/* clouds */}
      <Motion.g {...loop({ x: [0, 12, 0] }, 9)}>
        <Cloud x={24} y={44} />
      </Motion.g>

      {/* building */}
      <rect x={WALL.x} y={WALL.y} width={WALL.w} height={WALL.h} fill={C.pinkSoft} {...S} />
      {/* wall stripes */}
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${WALL.x + 20 + i * 42} ${WALL.y + 4} L${WALL.x + 20 + i * 42} ${WALL.y + WALL.h - 4}`} stroke={C.white} strokeWidth={6} opacity={0.5} />
      ))}
      {/* cornice */}
      <rect x={76} y={134} width={408} height={24} rx={8} fill={C.pink} {...S} />
      <path d="M86 158 L474 158" stroke={INK} strokeWidth={3} />
      {Array.from({ length: 13 }, (_, i) => (
        <circle key={i} cx={98 + i * 30.5} cy={146} r={3.5} fill={C.white} />
      ))}
      <Signboard />
      <Bunting reduce={reduce} />

      <WindowAwning />
      <DisplayWindow loop={loop} />
      <FlowerBox />
      <Door loop={loop} />

      {/* base */}
      <rect x={80} y={WALL.y + WALL.h - 2} width={400} height={14} rx={5} fill={C.pinkLight} {...S} />

      {/* balloons */}
      <Motion.g {...loop({ y: [0, -10, 0] }, 5, 0.8)}>
        <path d="M470 300 Q500 260 506 214" stroke={INK} strokeWidth={2} fill="none" />
        <path
          transform="translate(508 182)"
          d="M0 34 C-40 6 -30 -28 -8 -26 C-2 -26 0 -20 0 -18 C0 -20 2 -26 8 -26 C30 -28 40 6 0 34Z"
          fill={C.pink}
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <path d="M496 168 q-6 6 -4 14" stroke={C.white} strokeWidth={4} fill="none" strokeLinecap="round" />
      </Motion.g>
      <Motion.g {...loop({ y: [0, -7, 0] }, 4.4, 0.2)}>
        <path d="M90 300 Q64 270 58 236" stroke={INK} strokeWidth={2} fill="none" />
        <ellipse cx={56} cy={214} rx={20} ry={24} fill={C.white} stroke={INK} strokeWidth={3} />
        <path d="M52 238 L56 232 L60 238 Z" fill={C.white} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <path d="M46 202 q-4 6 -2 12" stroke={C.pinkMid} strokeWidth={4} fill="none" strokeLinecap="round" />
      </Motion.g>

      {/* sparkles */}
      {[
        [160, 40, C.pinkMid, 8],
        [420, 120, C.sun, 9],
        [40, 420, C.pink, 9],
        [520, 420, C.pinkMid, 9],
      ].map(([x, y, color, sz], i) => (
        <Motion.g key={i} {...loop({ scale: [1, 0.6, 1], opacity: [1, 0.5, 1] }, 2.4, i * 0.5)} style={{ originX: 0.5, originY: 0.5 }}>
          <Sparkle x={x} y={y} color={color} size={sz} />
        </Motion.g>
      ))}
    </svg>
  );
}
