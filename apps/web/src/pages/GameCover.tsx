import { Icon } from '@puzzlebloom/ui';
import type { GameManifest } from '../games/registry';
import { BOARD_COVERS } from './BoardCovers';
import { PLAY_COVERS } from './PlayCovers';

const ANT = '/art/bloom/creature-ant.png';
const BUNNY = '/art/bloom/creature-bunny.png';
const RABBIT = '/art/memory/creature-rabbit.png';

function BloomCover() {
  return (
    <div className="pb-cover__scene pb-merge-cover">
      <div className="pb-merge-cover__jar">
        <img className="pb-merge-cover__painting" src="/art/bloom/jar-scene.webp" alt="" draggable={false} />
        <img className="pb-merge-cover__drop" src={ANT} alt="" draggable={false} />
        <svg className="pb-merge-cover__trail" viewBox="0 0 14 36" aria-hidden="true">
          <path d="M7 2v31m-5-5 5 5 5-5" />
        </svg>
        <img className="pb-merge-cover__waiting" src={ANT} alt="" draggable={false} />
      </div>
      <div className="pb-merge-cover__recipe">
        <div className="pb-merge-cover__pair">
          <img src={ANT} alt="" draggable={false} />
          <span aria-hidden="true">+</span>
          <img src={ANT} alt="" draggable={false} />
        </div>
        <span className="pb-merge-cover__outcome" aria-hidden="true">
          <Icon name="arrowRight" size={20} />
        </span>
        <div className="pb-merge-cover__result">
          <Icon name="sparkle" size={24} />
          <img className="pb-cover__bunny" src={BUNNY} alt="" draggable={false} />
          <Icon name="sparkle" size={16} />
        </div>
      </div>
    </div>
  );
}

function MemoryCover() {
  return (
    <div className="pb-cover__scene pb-match-cover">
      <svg
        className="pb-match-cover__link"
        viewBox="0 0 360 200"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M83 139c0 51 194 51 194 0" />
      </svg>
      <span className="pb-match-cover__card pb-match-cover__card--first">
        <img src={RABBIT} alt="" draggable={false} />
      </span>
      <span className="pb-match-cover__card pb-match-cover__card--down" />
      <span className="pb-match-cover__card pb-match-cover__card--last">
        <img src={RABBIT} alt="" draggable={false} />
      </span>
      <span className="pb-match-cover__check">
        <Icon name="check" size={16} />
      </span>
    </div>
  );
}

function BalanceCover() {
  return (
    <svg className="pb-cover__scene pb-scale-cover" viewBox="0 0 360 200" aria-hidden="true">
      <ellipse cx="181" cy="178" rx="130" ry="8" fill="#275d4e" opacity=".14" />
      <path d="M180 76l-30 99h60z" fill="#bb784c" />
      <path d="M180 83l-20 86h17z" fill="#eab281" />
      <rect x="133" y="167" width="94" height="11" rx="5.5" fill="#8d543b" />
      <path d="M83 82l-30 57m30-57 30 57m164-57-38 57m38-57 38 57" stroke="#537a70" strokeWidth="3" />
      <rect x="73" y="73" width="214" height="13" rx="6.5" fill="#8d543b" />
      <path d="M88 77h184" stroke="#d89969" strokeWidth="3" strokeLinecap="round" />
      <circle cx="180" cy="80" r="9" fill="#fcce77" stroke="#8d543b" strokeWidth="3" />
      <rect x="64" y="99" width="39" height="41" rx="8" fill="#ffe9ae" stroke="#985e36" strokeWidth="2" />
      <text x="83.5" y="120" textAnchor="middle" dominantBaseline="central" fill="#62371f" fontSize="31">
        3
      </text>
      {[223, 259, 295].map((left) => (
        <image key={left} href="/art/bloom/creature-frog.png" x={left} y="105" width="36" height="36" />
      ))}
      <path
        d="M46 138h74c-3 16-16 20-37 20s-34-4-37-20zm188 0h86c-3 16-19 20-43 20s-40-4-43-20z"
        fill="#de9c55"
        stroke="#8d543b"
        strokeWidth="2"
      />
      <path d="M168 39h24m-24 11h24" stroke="#286757" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

const COVERS = {
  ...BOARD_COVERS,
  ...PLAY_COVERS,
  blooms: BloomCover,
  pairs: MemoryCover,
  balance: BalanceCover,
} satisfies Record<NonNullable<GameManifest['art']>, () => React.JSX.Element>;

export function GameCover({ game }: { game: GameManifest }) {
  const art = game.art ?? 'creatures';
  const Cover = COVERS[art];

  return (
    <div className={`pb-cover pb-cover--${art}`} aria-hidden="true">
      <Cover />
    </div>
  );
}
