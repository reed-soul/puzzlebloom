import type { BloomCreature } from '@puzzlebloom/ui';
import type { ReactNode } from 'react';

function Scene({ children }: { children: ReactNode }) {
  return (
    <svg
      className="pb-cover__scene"
      viewBox="0 0 360 200"
      aria-hidden="true"
      fontFamily="var(--pb-font-display)"
    >
      {children}
    </svg>
  );
}

function Friend({ name, left, top, size }: { name: BloomCreature; left: number; top: number; size: number }) {
  return <image href={`/art/bloom/creature-${name}.png`} x={left} y={top} width={size} height={size} />;
}

function FrogRoadCover() {
  return (
    <Scene>
      <path d="M0 146 Q90 127 177 145 T360 141 V200 H0Z" fill="#849d65" opacity=".31" />
      <rect x="44" y="127" width="272" height="51" rx="22" fill="#57695b" />
      <rect x="44" y="120" width="272" height="51" rx="22" fill="#79867a" />
      <path d="M61 146 H299" stroke="#dbdfc3" strokeWidth="3" strokeDasharray="9 7" />
      {[105, 180, 255].map((stop) => (
        <g key={stop} transform={`translate(${stop} 148)`}>
          <rect x="-22" y="-16" width="44" height="34" rx="9" fill="#4c6254" />
          <rect x="-22" y="-19" width="44" height="34" rx="9" fill={stop === 180 ? '#e9f3b2' : '#fff2d6'} />
          <path
            d={stop === 255 ? 'M-8,-2 H8' : 'M-8,-2 H8 M0,-10 V6'}
            fill="none"
            stroke={stop === 255 ? '#945648' : '#426044'}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path
        d="M98 86 Q125 48 166 78"
        stroke="#56774e"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="5 5"
        fill="none"
      />
      <Friend name="frog" left={50} top={79} size={48} />
      <path
        d="M144 104 L156 82 Q162 68 176 68 H205 Q215 68 222 80 L236 100 L248 103 Q259 107 259 121 V127 H133 V117 Q133 106 144 104Z"
        fill="#ab5144"
      />
      <path
        d="M144 101 L157 80 Q163 68 176 68 H205 Q216 68 222 80 L235 99 L248 103 Q257 106 257 118 H134 Q134 106 144 101Z"
        fill="#ed8a6b"
      />
      <path d="M156 100 L167 80 H185 V100Z M191 80 H204 Q210 81 217 92 L224 100 H191Z" fill="#dff2de" />
      <path
        d="M154 75 L166 78 L161 67"
        fill="none"
        stroke="#56774e"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Friend name="frog" left={193} top={80} size={23} />
      <path d="M227 107 H239" stroke="#ffdd91" strokeWidth="6" strokeLinecap="round" />
      <circle cx="157" cy="124" r="13" fill="#42534f" />
      <circle cx="233" cy="124" r="13" fill="#42534f" />
      <circle cx="157" cy="124" r="5.5" fill="#f4e4bb" />
      <circle cx="233" cy="124" r="5.5" fill="#f4e4bb" />
      <path
        d="M270 63 H304 M293 52 L304 63 L293 74"
        stroke="#53704a"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Scene>
  );
}

const ECHO_PADS = [
  { name: 'ant', left: 74, top: 25, fill: '#ee9a84', step: 1 },
  { name: 'bunny', left: 189, top: 25, fill: '#ffdf91', step: 2 },
  { name: 'bird', left: 74, top: 106, fill: '#9ad0e1', step: null },
  { name: 'frog', left: 189, top: 106, fill: '#b8d894', step: 3 },
] as const;

function EchoCover() {
  return (
    <Scene>
      <ellipse cx="180" cy="178" rx="121" ry="11" fill="#626652" opacity=".15" />
      {ECHO_PADS.map(({ name, left, top, fill, step }) => (
        <g key={name}>
          <rect x={left} y={top + 6} width="97" height="67" rx="21" fill="#575849" opacity=".30" />
          <rect
            x={left}
            y={top}
            width="97"
            height="67"
            rx="21"
            fill={fill}
            stroke={step === 3 ? '#fffbdb' : 'none'}
            strokeWidth="4"
          />
          <path
            d={`M${left + 19} ${top + 15} Q${left + 13} ${top + 20} ${left + 13} ${top + 29}`}
            stroke="#fff"
            strokeOpacity=".65"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <Friend name={name} left={left + 25} top={top + 7} size={52} />
          {step !== null ? (
            <g transform={`translate(${left + 86} ${top + 4})`}>
              <circle r="13" fill="#394940" stroke="#fff4cf" strokeWidth="1.5" />
              <text y="6" fill="#fff9e8" textAnchor="middle" fontWeight="800" fontSize="19">
                {step}
              </text>
            </g>
          ) : null}
        </g>
      ))}
      <path
        d="M299 134 L305 127 M303 144 L313 143 M297 152 L303 158"
        stroke="#fcf7c8"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </Scene>
  );
}

const FLOWER_SLOTS = ['.......', '.......', '.......', '.......', '.....B.', 'BSSS.B.'] as const;

function boardCells(rows: readonly string[], left: number, top: number, width: number, height: number) {
  return rows.flatMap((slots, row) =>
    [...slots].map((slot, column) => {
      const centerX = left + column * width;
      const centerY = top + row * height;
      return { slot, row, column, centerX, centerY, key: `${centerX}-${centerY}` };
    }),
  );
}

const FLOWER_CELLS = boardCells(FLOWER_SLOTS, 96, 57, 28, 21);

function FlowersCover() {
  return (
    <Scene>
      <rect x="76" y="46" width="208" height="143" rx="18" fill="#587a4d" />
      <rect x="76" y="39" width="208" height="143" rx="18" fill="#86a665" />
      <path d="M94 48 H266" stroke="#d8e8ad" strokeWidth="3" opacity=".65" strokeLinecap="round" />
      {FLOWER_CELLS.map(({ slot, centerX, centerY, key }) => (
        <g key={key}>
          <circle
            cx={centerX}
            cy={centerY}
            r="9.5"
            fill={slot === 'S' ? '#ffe394' : slot === 'B' ? '#b9ddea' : '#52744b'}
          />
          {slot === 'S' || slot === 'B' ? (
            <Friend name={slot === 'S' ? 'sprout' : 'bird'} left={centerX - 9} top={centerY - 10} size={18} />
          ) : null}
        </g>
      ))}
      <Friend name="sprout" left={190} top={7} size={37} />
      <path
        d="M208 46 V139 L202 132 M208 139 L214 132"
        fill="none"
        stroke="#fff4bf"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="6 5"
      />
      <rect x="111" y="149" width="110" height="27" rx="13.5" fill="none" stroke="#fff3bb" strokeWidth="3" />
      <circle cx="208" cy="162" r="8" fill="none" stroke="#fff3bb" strokeWidth="2.5" strokeDasharray="3 3" />
    </Scene>
  );
}

const WORD_CELLS = boardCells(['FPONS', 'MEAPD', 'QPRIO', 'DUSNL', 'BLOOM'], 104, 42, 30, 27);

function WordsCover() {
  return (
    <Scene>
      <rect x="81" y="28" width="167" height="153" rx="17" fill="#6a876e" opacity=".5" />
      <rect x="81" y="21" width="167" height="153" rx="17" fill="#f9f5dd" />
      <g fill="#dee8cd">
        {WORD_CELLS.map(({ centerX, centerY, key }) => (
          <rect key={key} x={centerX - 14} y={centerY - 12} width="28" height="24" rx="6" />
        ))}
      </g>
      <path d="M104 42 L194 123" fill="none" stroke="#759c51" strokeWidth="24" strokeLinecap="round" />
      <g fontSize="20" fontWeight="800" textAnchor="middle">
        {WORD_CELLS.map(({ slot, row, column, centerX, centerY, key }) => (
          <text
            key={key}
            x={centerX}
            y={centerY + 7}
            fill={row === column && row < 4 ? '#152c24' : '#4b6957'}
          >
            {slot}
          </text>
        ))}
      </g>
      <g transform="rotate(8 267 134)">
        <rect x="222" y="116" width="81" height="49" rx="9" fill="#6a876e" opacity=".30" />
        <rect x="222" y="112" width="81" height="49" rx="9" fill="#fff0ab" />
        <text x="257" y="142" fill="#355646" textAnchor="middle" fontWeight="800" fontSize="21">
          FERN
        </text>
        <path
          d="M283 136 L288 140 L295 131"
          stroke="#5e8f4c"
          strokeWidth="2.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </Scene>
  );
}

const FLY_CELLS = Array.from({ length: 16 }, (_, index) => index);
const LIT_CROSS = new Set([1, 4, 5, 6, 9]);

function FireflyCover() {
  return (
    <Scene>
      {[44, 204].map((left) => (
        <g key={left} transform={`translate(${left} 42)`}>
          <rect y="6" width="112" height="112" rx="17" fill="#162839" opacity=".35" />
          <rect width="112" height="112" rx="17" fill="#263f4e" />
          {FLY_CELLS.map((index) => {
            const centerX = 19 + (index % 4) * 25;
            const centerY = 19 + Math.floor(index / 4) * 25;
            const lit = left === 44 && LIT_CROSS.has(index);
            return (
              <g key={index}>
                <circle cx={centerX} cy={centerY} r="9" fill={lit ? '#ffda77' : '#526674'} />
                {lit ? <Friend name="sprout" left={centerX - 8} top={centerY - 9} size={16} /> : null}
              </g>
            );
          })}
          {left === 44 ? (
            <circle cx="44" cy="44" r="16" fill="none" stroke="#fff7ca" strokeWidth="2.5" />
          ) : null}
        </g>
      ))}
      <path
        d="M163 100 H194 M183 89 L194 100 L183 111"
        fill="none"
        stroke="#fff1b6"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M68 30 L71 22 L74 30 L82 33 L74 36 L71 44 L68 36 L60 33Z" fill="#f6d67e" />
      <circle cx="128" cy="24" r="3" fill="#f6d67e" />
    </Scene>
  );
}

const MARK_CELLS = boardCells(['S.B', 'BS.'], 129, 51, 50, 47).filter(({ slot }) => slot !== '.');

function MarksCover() {
  return (
    <Scene>
      <rect x="99" y="28" width="161" height="153" rx="22" fill="#a57162" opacity=".4" />
      <rect x="99" y="21" width="161" height="153" rx="22" fill="#fff3da" />
      <path
        d="M155 35 V160 M205 35 V160 M114 74 H245 M114 121 H245"
        stroke="#d8ab8d"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M129 51 L230 144"
        stroke="#e9b55d"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="4 7"
      />
      {MARK_CELLS.map(({ slot, centerX, centerY, key }) => (
        <g key={key}>
          <circle cx={centerX} cy={centerY} r="18" fill={slot === 'S' ? '#f2cd83' : '#c9e5e7'} />
          <Friend name={slot === 'S' ? 'sprout' : 'bird'} left={centerX - 17} top={centerY - 19} size={34} />
        </g>
      ))}
      <circle cx="230" cy="145" r="18" fill="none" stroke="#ac7747" strokeWidth="2.5" strokeDasharray="4 4" />
      <Friend name="sprout" left={266} top={65} size={40} />
      <path
        d="M290 107 Q282 146 254 149 M264 140 L254 149 L266 155"
        fill="none"
        stroke="#965f3e"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Scene>
  );
}

function GuessCover() {
  return (
    <Scene>
      <path
        d="M97 94 Q100 134 86 171 M93 147 Q110 120 132 134 Q122 154 93 147 M95 154 Q81 137 64 148 Q74 165 95 154"
        fill="#729c68"
        stroke="#578455"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[0, 60, 120, 240, 300].map((angle) => (
        <ellipse
          key={angle}
          cx="98"
          cy="52"
          rx="15"
          ry="24"
          transform={`rotate(${angle} 98 81)`}
          fill="#e999a4"
          stroke="#c77989"
          strokeWidth="2"
        />
      ))}
      <ellipse cx="61" cy="119" rx="10" ry="18" transform="rotate(38 61 119)" fill="#df879e" />
      <circle cx="98" cy="81" r="26" fill="#ffe5a4" />
      <Friend name="sprout" left={76} top={58} size={44} />
      <g fontWeight="800" textAnchor="middle">
        {['R', '', 'S', 'E'].map((letter, column) => {
          const left = 157 + column * 37;
          return (
            <g key={letter}>
              <rect
                x={left}
                y="52"
                width="32"
                height="41"
                rx="7"
                fill={letter ? '#fff1d3' : 'none'}
                stroke={letter ? 'none' : '#9c566b'}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <text x={left + 16} y="81" fill="#693a50" fontSize="26">
                {letter}
              </text>
            </g>
          );
        })}
        {['A', 'O', 'M', 'T'].map((letter, column) => {
          const left = 157 + column * 37;
          return (
            <g key={letter}>
              <rect
                x={left}
                y={letter === 'O' ? 127 : 132}
                width="32"
                height="32"
                rx="7"
                fill={letter === 'O' ? '#9e536e' : '#fae6d7'}
              />
              <text
                x={left + 16}
                y={letter === 'O' ? 150 : 155}
                fill={letter === 'O' ? '#fff3e5' : '#693a50'}
                fontSize="21"
              >
                {letter}
              </text>
            </g>
          );
        })}
      </g>
      <path
        d="M210 119 V101 M203 108 L210 101 L217 108"
        fill="none"
        stroke="#9e536e"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M237 151 L257 139" stroke="#a35570" strokeWidth="3" strokeLinecap="round" />
    </Scene>
  );
}

function LilyStone({ sun }: { sun: boolean }) {
  return (
    <>
      <circle cy="2" r="13.5" fill={sun ? '#a97843' : '#263d56'} />
      <circle r="13.5" fill={sun ? '#ffdd80' : '#6287a0'} />
      {sun ? (
        <path
          d="M-6 2 H6 M0 -4 V8 M-4 -2 L4 6 M4 -2 L-4 6"
          transform="translate(0 -2)"
          fill="none"
          stroke="#a3733d"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ) : (
        <path d="M4 -6 A7 7 0 1 0 5 5 Q-3 6 0 0 Q1 -4 4 -6Z" fill="#d6e9e9" />
      )}
    </>
  );
}

function LilyPadsCover() {
  return (
    <Scene>
      <path
        d="M39 60 Q75 53 109 60 M248 155 Q280 149 318 155 M42 131 Q63 126 82 131 M280 78 H310"
        fill="none"
        stroke="#e2f6ea"
        strokeWidth="3"
        opacity=".6"
        strokeLinecap="round"
      />
      {[64, 142].map((top) => (
        <g key={top}>
          {[104, 155, 206, 257].map((left, index) => (
            <g key={left} transform={`translate(${left} ${top})`}>
              <path d="M17 -9 A20 17 0 1 1 7 -16 L0 0Z" fill="#478c73" />
              <path d="M17 -12 A20 17 0 1 1 7 -19 L0 -3Z" fill="#87b795" />
              {top === 64 && index === 3 ? (
                <circle
                  cy="-2"
                  r="12"
                  fill="none"
                  stroke="#fff0a6"
                  strokeWidth="2.5"
                  strokeDasharray="3.5 3"
                />
              ) : (
                <LilyStone sun={top === 142 || index === 0} />
              )}
            </g>
          ))}
        </g>
      ))}
      <g transform="translate(283 24) rotate(15)">
        <LilyStone sun />
      </g>
      <path
        d="M266 35 L255 44 M255 37 V44 H262"
        fill="none"
        stroke="#31685c"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M180 89 V118 M171 109 L180 118 L189 109"
        fill="none"
        stroke="#376d65"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="82" y="122" width="196" height="42" rx="20" fill="none" stroke="#fff1a9" strokeWidth="2.5" />
    </Scene>
  );
}

export const PLAY_COVERS = {
  road: FrogRoadCover,
  echo: EchoCover,
  flowers: FlowersCover,
  words: WordsCover,
  fireflies: FireflyCover,
  marks: MarksCover,
  guess: GuessCover,
  lilies: LilyPadsCover,
} as const;
