import { Icon } from '@puzzlebloom/ui';
import { useTheme } from '@puzzlebloom/ui/theme';
import { Link } from '../app/router';
import { DIFFICULTY_LABEL, GAMES, type GameManifest } from '../games/registry';
import { LinkButton } from '../shell/LinkButton';
import { GameCover } from './GameCover';
import '../styles/garden.css';

const FIRST = ['bloom', 'memory-garden', 'balance'];
const STARTERS = FIRST.map((id) => GAMES.find((game) => game.id === id)).filter(
  (game): game is GameManifest => game !== undefined,
);
const LIBRARY = GAMES.filter((game) => !FIRST.includes(game.id));

const INVITATIONS: Record<string, string> = {
  bloom: 'Drop two ants together to make a bunny.',
  'memory-garden': 'Flip two cards and find a matching pair.',
  balance: 'Count frogs to make both sides weigh the same.',
  sudoku: 'Fill the grid with numbers or garden creatures.',
  tangram: 'Fit seven shapes into one picture.',
  'frog-road': 'Roll, drive and count the frogs that hop aboard.',
  shadows: 'Stack stones to match their shadows.',
  sliding: 'Slide a tile into the gap to put the creatures in order.',
  maze: 'Guide the sprout through the hedges to the gate.',
  simon: 'Watch the lights, then tap them in the same order.',
  'word-search': 'Find hidden words in a grid of letters.',
  'lights-out': 'Tap a firefly to switch it and its neighbours on or off.',
  'bloom-guess': 'Guess the hidden word before the petals fall.',
  'tic-tac': 'Line up three of your creatures to win.',
};

function GameCard({
  game,
  starter = false,
  lead = false,
}: {
  game: GameManifest;
  starter?: boolean;
  lead?: boolean;
}) {
  const titleId = `card-${game.id}`;
  const actionId = `${titleId}-action`;
  return (
    <Link
      to={game.route}
      className={`pb-door pb-game-card ${starter ? 'pb-start' : 'pb-game-card--library'}${lead ? ' pb-start--lead' : ''}`}
      aria-labelledby={`${titleId} ${actionId}`}
      aria-describedby={`${titleId}-description ${titleId}-meta`}
    >
      <article className="pb-game-card__inside">
        <GameCover game={game} />
        <div className="pb-game-card__body">
          <h3 id={titleId}>{game.title}</h3>
          <p id={`${titleId}-description`}>{INVITATIONS[game.id] ?? game.tagline}</p>
          <div className="pb-game-card__foot">
            <span id={`${titleId}-meta`} className="pb-game-card__meta">
              Ages {game.ageRange} · {DIFFICULTY_LABEL[game.difficulty]}
            </span>
            <span className="pb-game-card__play" id={actionId}>
              {lead ? 'Play now' : 'Play'}
              <Icon name="arrowRight" size={16} />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function Home() {
  const { builtIns, apply, theme } = useTheme();

  return (
    <div className="pb-garden">
      <div className="pb-garden__inner">
        <header className="pb-garden-intro">
          <div>
            <h1>Pick a puzzle.</h1>
            <p>A garden of {GAMES.length} free games for curious kids.</p>
          </div>
          <span className="pb-garden-intro__promise">
            <Icon name="shield" size={16} />
            No ads · No sign-up
          </span>
        </header>

        <section className="pb-launch" aria-labelledby="launch-title">
          <div className="pb-garden-heading">
            <h2 id="launch-title">Start here</h2>
            <a className="pb-garden-jump" href="#more-puzzles">
              More puzzles <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="pb-start-grid">
            {STARTERS.map((game, index) => (
              <GameCard key={game.id} game={game} starter lead={index === 0} />
            ))}
          </div>
        </section>

        <section className="pb-others" aria-labelledby="more-puzzles">
          <div className="pb-garden-heading">
            <h2 id="more-puzzles" tabIndex={-1}>
              {LIBRARY.length} more puzzles
            </h2>
            <p>Find a maze, make a picture, or try a brain-teaser.</p>
          </div>
          <div className="pb-others__grid">
            {LIBRARY.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </section>

        <aside className="pb-garden-parents" aria-labelledby="grownup-title">
          <div>
            <h2 id="grownup-title">For parents</h2>
            <p>No ads, chat, accounts or tracking. Your child can pick any game and start playing.</p>
          </div>
          <LinkButton to="/parents" variant="secondary" size="md" iconRight="arrowRight">
            About PuzzleBloom
          </LinkButton>
        </aside>

        <section className="pb-garden-moods" aria-labelledby="mood-title">
          <div className="pb-garden-heading">
            <h2 id="mood-title">Change the garden’s colours</h2>
          </div>
          <div className="pb-moods">
            {builtIns.map((mood) => (
              <button
                key={mood.id}
                type="button"
                className={`pb-mood${theme.id === mood.id ? ' is-active' : ''}`}
                onClick={() => apply(mood.id)}
                aria-pressed={theme.id === mood.id}
              >
                <span className="pb-mood__swatch" aria-hidden="true">
                  <span style={{ background: mood.colors.sky }} />
                  <span style={{ background: mood.colors.bg }} />
                  <span style={{ background: mood.colors.brand }} />
                  <span style={{ background: mood.colors.accent }} />
                </span>
                <span>{mood.name}</span>
              </button>
            ))}
            <Link to="/themes" className="pb-mood">
              <span className="pb-mood__swatch pb-mood__swatch--more">
                <Icon name="palette" size={20} />
              </span>
              <span>Theme studio</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
