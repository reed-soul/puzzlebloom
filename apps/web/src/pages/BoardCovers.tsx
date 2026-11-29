import { CARD_STONES } from '@puzzlebloom/shadows-engine/card';
import { CARD_FIGURE } from '@puzzlebloom/tangram-engine/card';
import { CreatureGlyph } from '@puzzlebloom/ui';
import type { ReactNode } from 'react';

const cells = (count: number) => Array.from({ length: count }, (_, cell) => cell);

function Scene({ children }: { children: ReactNode }) {
  return (
    <svg
      className="pb-cover__scene"
      viewBox="0 0 360 200"
      aria-hidden="true"
      fontFamily="var(--pb-font-display)"
      fontWeight={800}
    >
      {children}
    </svg>
  );
}

function Tray({
  left,
  top,
  size,
  colour = '#fffae9',
}: {
  left: number;
  top: number;
  size: number;
  colour?: string;
}) {
  return (
    <>
      <rect x={left} y={top + 5} width={size} height={size} rx="13" fill="#212938" opacity=".17" />
      <rect x={left} y={top} width={size} height={size} rx="13" fill={colour} />
    </>
  );
}

const SUDOKU_ROWS = [
  '530070000',
  '600195000',
  '098000060',
  '800060003',
  '400803001',
  '700020006',
  '060000280',
  '000419005',
  '000080079',
] as const;

function SudokuCover() {
  return (
    <Scene>
      <Tray left={68} top={13} size={174} />
      <g transform="translate(74 19)">
        <path d="M0 0H162V162H0Z" fill="#fffdf5" />
        <path d="M0 72h162v18H0zM72 0h18v162H72z" fill="#e3eed6" />
        {cells(10).map((line) => (
          <path
            key={line}
            d={`M${18 * line} 0v162M0 ${18 * line}h162`}
            stroke={line % 3 === 0 ? '#4d6552' : '#9da88d'}
            strokeWidth={line % 3 === 0 ? 1.6 : 0.7}
          />
        ))}
        {cells(81).map((slot) => {
          const row = Math.floor(slot / 9);
          const column = slot % 9;
          const digit = SUDOKU_ROWS[row][column];
          return digit === '0' ? null : (
            <text
              key={slot}
              x={9 + column * 18}
              y={9 + row * 18}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="14"
              fill="#2b493b"
            >
              {digit}
            </text>
          );
        })}
        <rect x="73" y="73" width="16" height="16" rx="2.5" fill="#f4cd66" stroke="#405e41" strokeWidth="2" />
      </g>
      <path
        d="M260 81c-25-14-63-14-94 15m13-2-13 2 5-12"
        fill="none"
        stroke="#355843"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(278 104) rotate(10)">
        <rect x="-23" y="-22" width="46" height="48" rx="9" fill="#ae8137" />
        <rect
          x="-23"
          y="-26"
          width="46"
          height="48"
          rx="9"
          fill="#f5cf6b"
          stroke="#b48635"
          strokeWidth="1.5"
        />
        <text x="0" y="-1" textAnchor="middle" dominantBaseline="central" fontSize="37" fill="#4b3c22">
          5
        </text>
      </g>
    </Scene>
  );
}

const LEAF_ROWS = ['.....', '.###.', '#####', '.###.', '..#..'] as const;
const LAST_LEAF_CELL = 14;

function NonogramCover() {
  return (
    <Scene>
      <Tray left={57} top={15} size={169} />
      <g transform="translate(85 43)">
        <rect x="-24" y="52" width="156" height="24" rx="5" fill="#c7e4c8" />
        {cells(5).map((row) => (
          <text key={`row-${row}`} x="-13" y={17 + row * 26} textAnchor="middle" fontSize="15" fill="#294e4c">
            {[0, 3, 5, 3, 1][row]}
          </text>
        ))}
        {cells(5).map((column) => (
          <text
            key={`col-${column}`}
            x={12 + column * 26}
            y="-9"
            textAnchor="middle"
            fontSize="15"
            fill="#294e4c"
          >
            {[1, 3, 4, 3, 1][column]}
          </text>
        ))}
        {cells(25).map((slot) => {
          const row = Math.floor(slot / 5);
          const column = slot % 5;
          const last = slot === LAST_LEAF_CELL;
          const filled = !last && LEAF_ROWS[row][column] === '#';
          return (
            <rect
              key={slot}
              x={column * 26}
              y={row * 26}
              width="23"
              height="23"
              rx="4"
              fill={filled ? '#307558' : last ? '#e4f2d4' : '#e6ecdb'}
              stroke={last ? '#307558' : 'none'}
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          );
        })}
      </g>
      <path
        d="M257 86q-14 1-27 14m10-2-11 4 3-11"
        fill="none"
        stroke="#307558"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(279 81) rotate(12)">
        <rect x="-16" y="-14" width="32" height="32" rx="6" fill="#235743" />
        <rect x="-16" y="-17" width="32" height="32" rx="6" fill="#428669" />
        <path d="M-10-9v-2h18" fill="none" stroke="#83b096" strokeWidth="2" strokeLinecap="round" />
      </g>
    </Scene>
  );
}

const TANGRAM_COLOURS = ['#ed9b3f', '#368678', '#d46356', '#f1bf65', '#7da95b', '#6985ac', '#a479a9'];
const TANGRAM_OUTLINE = '0,0 4,0 0,4';

function TangramCover() {
  return (
    <Scene>
      <g transform="translate(80 29) scale(35)">
        <polygon points={TANGRAM_OUTLINE} transform="translate(0 .1)" fill="#965335" opacity=".22" />
        {CARD_FIGURE.polygons.map((points, index) => (
          <polygon
            key={points}
            points={points}
            fill={index === 0 ? '#fff0d8' : TANGRAM_COLOURS[index]}
            stroke={index === 0 ? '#ab744c' : '#fff0d8'}
            strokeDasharray={index === 0 ? '0.11 0.08' : undefined}
            strokeWidth="0.055"
            strokeLinejoin="round"
          />
        ))}
        <g transform="translate(1.85 1.35) rotate(12 2.7 .6)">
          <polygon points={CARD_FIGURE.polygons[0]} transform="translate(0 .13)" fill="#9b5c37" />
          <polygon
            points={CARD_FIGURE.polygons[0]}
            fill={TANGRAM_COLOURS[0]}
            stroke="#fff0d8"
            strokeWidth=".055"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <path
        d="M246 69q-12-20-44-17m9-9-11 9 12 6"
        fill="none"
        stroke="#814e40"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Scene>
  );
}

const projectStone = (file: number, rank: number, level = 0) =>
  `${127 + (file - rank) * 18},${66 + (file + rank) * 11 - level * 25}`;

const SHADOW_GROUND = [projectStone(0, 0), projectStone(4, 0), projectStone(4, 4), projectStone(0, 4)].join(
  ' ',
);
const SORTED_STONES = [...CARD_STONES].sort(
  (first, second) => first.file + first.rank - second.file - second.rank || first.level - second.level,
);

const SHADOW_PANELS = [
  { name: 'front', left: 221, top: 39 },
  { name: 'side', left: 272, top: 39 },
  { name: 'plan', left: 246, top: 90 },
] as const;

function ShadowsCover() {
  return (
    <Scene>
      <polygon points={SHADOW_GROUND} transform="translate(0 7)" fill="#8987ab" />
      <polygon points={SHADOW_GROUND} fill="#b5b7d0" stroke="#f5ecfa" strokeWidth="2" />
      {cells(3).map((line) => (
        <path
          key={line}
          d={`M${projectStone(0, line + 1)}L${projectStone(4, line + 1)}M${projectStone(line + 1, 0)}L${projectStone(line + 1, 4)}`}
          fill="none"
          stroke="#8283a7"
          strokeWidth="1"
        />
      ))}
      {SORTED_STONES.map(({ file, rank, level }) => {
        const high = level + 1;
        const right = file + 1;
        const front = rank + 1;
        return (
          <g key={`${file}-${rank}-${level}`} stroke="#343c67" strokeWidth="1" strokeLinejoin="round">
            <polygon
              points={[
                projectStone(file, front, high),
                projectStone(right, front, high),
                projectStone(right, front, level),
                projectStone(file, front, level),
              ].join(' ')}
              fill="#626d9c"
            />
            <polygon
              points={[
                projectStone(right, front, high),
                projectStone(right, rank, high),
                projectStone(right, rank, level),
                projectStone(right, front, level),
              ].join(' ')}
              fill="#454e7c"
            />
            <polygon
              points={[
                projectStone(file, rank, high),
                projectStone(right, rank, high),
                projectStone(right, front, high),
                projectStone(file, front, high),
              ].join(' ')}
              fill="#a2b2dc"
            />
          </g>
        );
      })}
      <path
        d="M193 94h22m-8-7 8 7-8 7"
        fill="none"
        stroke="#545676"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {SHADOW_PANELS.map(({ name, left, top }) => (
        <g key={name} transform={`translate(${left} ${top})`}>
          <rect x="-4" y="-4" width="46" height="46" rx="7" fill="#f7f1ff" />
          {cells(16).map((slot) => {
            const row = Math.floor(slot / 4);
            const col = slot % 4;
            const blocked = CARD_STONES.some(({ file, rank, level }) =>
              name === 'plan'
                ? file === col && rank === row
                : level === 3 - row && (name === 'front' ? file === col : rank === col),
            );
            return (
              <rect
                key={slot}
                x={col * 10}
                y={row * 10}
                width="8"
                height="8"
                rx="1.4"
                fill={blocked ? '#565683' : '#dfd8ee'}
              />
            );
          })}
        </g>
      ))}
    </Scene>
  );
}

const SLIDING_TILES = [1, 2, 3, 4, 5, 6, 7, 0, 8];

function SlidingCover() {
  return (
    <Scene>
      <Tray left={93} top={16} size={174} colour="#fff1cc" />
      {SLIDING_TILES.map((digit, slot) => {
        const left = 101 + (slot % 3) * 54;
        const top = 24 + Math.floor(slot / 3) * 54;
        return digit === 0 ? (
          <rect
            key={digit}
            x={left}
            y={top}
            width="50"
            height="50"
            rx="7"
            fill="#e5d29d"
            stroke="#9d7747"
            strokeDasharray="4 4"
            strokeWidth="2"
          />
        ) : (
          <g key={digit} transform={`translate(${left + (digit === 8 ? 6 : 0)} ${top})`}>
            <rect y="3" width="50" height="50" rx="7" fill={digit === 8 ? '#857544' : '#d3be90'} />
            <rect
              width="50"
              height="50"
              rx="7"
              fill={digit === 8 ? '#fff2aa' : '#fff9e8'}
              stroke={digit === 8 ? '#866836' : '#d3be90'}
              strokeWidth={digit === 8 ? 2.5 : 1}
            />
            <g transform="translate(5 3)">
              <CreatureGlyph digit={digit} size={40} />
            </g>
          </g>
        );
      })}
      <path
        d="M213 157h-47m9-8-9 8 9 8"
        fill="none"
        stroke="#5f4c2a"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Scene>
  );
}

const MAZE_WALLS = '1022221123102231023210211021121103111111221112310311222122322223';
const MAZE_ROUTE = [0, 8, 9, 1, 2, 3, 4, 5, 6, 14, 13, 12, 11, 19, 20, 28, 36, 44, 52, 53, 54, 55, 63];
const mazePoint = (slot: number) => `${12 + (slot % 8) * 24},${9 + Math.floor(slot / 8) * 18}`;
const HEDGES = [...MAZE_WALLS]
  .map((walls, slot) => {
    const left = (slot % 8) * 24;
    const top = Math.floor(slot / 8) * 18;
    const east = Number(walls) & 1 ? `M${left + 24} ${top}v18` : '';
    const south = Number(walls) & 2 ? `M${left} ${top + 18}h24` : '';
    return east + south;
  })
  .join('');

function MazeCover() {
  return (
    <Scene>
      <g transform="translate(84 25)">
        <rect x="-6" y="-1" width="204" height="156" rx="11" fill="#658853" />
        <rect x="-6" y="-6" width="204" height="156" rx="11" fill="#a2bd73" />
        <rect width="192" height="144" fill="#f1f1bf" />
        <polyline
          points={MAZE_ROUTE.map(mazePoint).join(' ')}
          fill="none"
          stroke="#bb6d37"
          strokeWidth="3.1"
          strokeDasharray="1 7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M0 144V0h192${HEDGES}`}
          fill="none"
          stroke="#42784e"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M0 144V0h192${HEDGES}`}
          transform="translate(0 -1.1)"
          fill="none"
          stroke="#639353"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="9" r="12" fill="#dce7a2" />
        <circle cx="180" cy="135" r="12" fill="#ffdb77" />
        <image href="/art/bloom/creature-sprout.png" x="-4" y="-8" width="32" height="32" />
        <image href="/art/bloom/creature-crown.png" x="164" y="118" width="32" height="32" />
      </g>
    </Scene>
  );
}

const FLOW_ROUTES = [
  { colour: '#37797e', path: [0, 1, 2, 3, 4] },
  { colour: '#b9732f', path: [5, 10, 15, 20, 21, 22, 23, 24] },
  { colour: '#6958a1', path: [6, 7, 8, 9, 14, 19, 18, 17, 16] },
  { colour: '#b04c68', path: [11, 12, 13], open: true },
] as const;
const FLOW_STEP = 32;
const flowPoint = (slot: number) =>
  [(slot % 5) * FLOW_STEP + 16, Math.floor(slot / 5) * FLOW_STEP + 16] as const;

function FlowCover() {
  return (
    <Scene>
      <Tray left={94} top={13} size={172} colour="#f2fcf9" />
      <g transform="translate(100 19)">
        {cells(25).map((slot) => {
          const [centerX, centerY] = flowPoint(slot);
          return (
            <rect key={slot} x={centerX - 15} y={centerY - 15} width="30" height="30" rx="5" fill="#d8efeb" />
          );
        })}
        {FLOW_ROUTES.map((route) => {
          const { colour, path } = route;
          const open = 'open' in route;
          const start = flowPoint(path[0]);
          const end = flowPoint(path[path.length - 1]);
          const line = (open ? path.slice(0, -1) : path).map((slot) => flowPoint(slot).join(',')).join(' ');
          return (
            <g key={colour}>
              <polyline
                points={line}
                fill="none"
                stroke={colour}
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {open ? (
                <path
                  d="M89 80h12m-5-5 5 5-5 5"
                  fill="none"
                  stroke={colour}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              <circle cx={start[0]} cy={start[1]} r="11" fill={colour} />
              <circle
                cx={end[0]}
                cy={end[1]}
                r="11"
                fill={open ? '#f2fcf9' : colour}
                stroke={colour}
                strokeWidth="3"
              />
              <circle cx={start[0]} cy={start[1]} r="4" fill="#fff" opacity=".82" />
              <circle cx={end[0]} cy={end[1]} r="4" fill={open ? colour : '#fff'} opacity=".82" />
            </g>
          );
        })}
      </g>
    </Scene>
  );
}

const POND_SLOTS = cells(49).filter((slot) => {
  const row = Math.floor(slot / 7);
  const column = slot % 7;
  return (row >= 2 && row <= 4) || (column >= 2 && column <= 4);
});

function PegCover() {
  return (
    <Scene>
      <ellipse cx="180" cy="106" rx="99" ry="76" fill="#82c0bd" stroke="#bce2da" strokeWidth="2" />
      <path
        d="M98 78q10-20 34-28m102 102q18-8 28-23M87 117q5 19 22 31"
        fill="none"
        stroke="#cdece1"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {POND_SLOTS.map((slot) => {
        const destination = slot === 24;
        const inMove = slot === 22 || slot === 23 || destination;
        const centerX = 111 + (slot % 7) * 23;
        const centerY = 49 + Math.floor(slot / 7) * 18;
        return (
          <g key={slot} transform={`translate(${centerX} ${centerY})`}>
            <ellipse cx="0" cy="2" rx="10" ry="7" fill="#38745a" />
            <ellipse
              cx="0"
              cy="0"
              rx="10"
              ry="7"
              fill={destination ? '#ebefaa' : '#70a468'}
              stroke={destination ? '#3e6b55' : undefined}
              strokeDasharray="2 2"
              strokeWidth="2"
            />
            {destination ? null : (
              <>
                <ellipse cx="0" cy="-2" rx="6" ry="5" fill="#826343" />
                <ellipse cx="0" cy="-4" rx="5.5" ry="4.5" fill={inMove ? '#ffc66c' : '#efd295'} />
              </>
            )}
          </g>
        );
      })}
      <path
        d="M135 96q20-46 43 0m-9-4 10 5 1-11"
        fill="none"
        stroke="#293e35"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Scene>
  );
}

const JAR_PICTURE = '/art/bloom/jar-scene.webp';
const JIGSAW_PIECES = [0, 1, 3, 2];

function PiecesCover() {
  return (
    <Scene>
      <Tray left={54} top={16} size={162} />
      {JIGSAW_PIECES.map((piece, slot) => {
        const left = 61 + (slot % 2) * 75;
        const top = 23 + Math.floor(slot / 2) * 75;
        return (
          <g key={piece}>
            <svg
              x={left}
              y={top}
              width="73"
              height="73"
              viewBox={`${(piece % 2) * 73} ${Math.floor(piece / 2) * 73} 73 73`}
              overflow="hidden"
              aria-hidden="true"
            >
              <image href={JAR_PICTURE} width="146" height="146" preserveAspectRatio="xMidYMid slice" />
            </svg>
            {slot >= 2 ? (
              <rect
                x={left + 1}
                y={top + 1}
                width="71"
                height="71"
                rx="3"
                fill="none"
                stroke="#a65943"
                strokeWidth="3"
              />
            ) : null}
          </g>
        );
      })}
      <path
        d="M104 144h58m-47-9-11 9 11 9m36-18 11 9-11 9"
        fill="none"
        stroke="#fffae9"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M104 144h58m-47-9-11 9 11 9m36-18 11 9-11 9"
        fill="none"
        stroke="#9d503d"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="rotate(8 272 100)">
        <Tray left={234} top={57} size={80} />
        <image
          href={JAR_PICTURE}
          x="239"
          y="62"
          width="70"
          height="70"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>
    </Scene>
  );
}

export const BOARD_COVERS = {
  creatures: SudokuCover,
  squares: NonogramCover,
  tangram: TangramCover,
  shadows: ShadowsCover,
  sliding: SlidingCover,
  maze: MazeCover,
  flow: FlowCover,
  pegs: PegCover,
  pieces: PiecesCover,
} as const;
