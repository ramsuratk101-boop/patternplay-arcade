# PatternPlay Arcade

**Behavioral analytics and next-move prediction through an interactive Rock–Paper–Scissors game.**

**[Live demo](https://patternplay-arcade.vercel.app/)**

PatternPlay is a data science and applied machine learning portfolio project that turns a simple game into an experiment in human behavior. An adaptive opponent observes a player's previous moves and outcomes, estimates the probability of their next move, and selects a counter-move. The analytics dashboard makes that process interpretable.

## Problem statement

A uniform random opponent does not learn from its opponent. PatternPlay explores whether patterns such as repeated choices, move transitions, and behavior following a win or loss can inform a prediction. It provides a controlled, interactive environment to compare different modeling approaches and understand their limitations.

## Prediction strategies

| Strategy | Method | Inputs |
| --- | --- | --- |
| Random Bot | Uniform random choice; non-learning baseline | None |
| Frequency Counter | Smoothed empirical move frequencies | All previous player moves |
| Win-Stay/Lose-Shift | Rule-based behavioral prediction | Most recent move and outcome |
| 1st-Order Markov | Smoothed conditional transition probabilities | Previous move and observed move transitions |
| Classifier | Online categorical Naive Bayes with Laplace smoothing | Previous move and outcome |

The classifier uses the frequency approach during its first six-round warm-up. Once enough rounds are available, it estimates class probabilities from observed transitions. The model uses only prior rounds to predict the player's current move. It chooses the move that beats the highest-probability prediction; Random Bot instead samples uniformly.

## Data pipeline

1. **Data collection:** Capture each round's player move, AI move, outcome, active strategy, predicted move and probability distribution.
2. **Feature engineering:** Derive previous-move/outcome pairs, frequency counts, a 3 x 3 transition matrix, and stay/switch behavior.
3. **Prediction:** Compare statistical, heuristic and online learning strategies using the current match history.
4. **Decision:** Select the counter to the predicted move, then reveal the result and update history.
5. **Analysis:** Visualize the cumulative AI win rate against a 33.3% random reference, recent patterns, transitions, post-win/post-loss behavior and a round-by-round log.
6. **Export:** Download the actual session data as CSV for further analysis in Python, pandas or another tool.

## Features

- Free play and Best-of-3, Best-of-5 and Best-of-7 matches, with accurate scoring and tie handling.
- Interactive predictions displaying P(Rock), P(Paper), P(Scissors), the predicted move, counter-move and explanation.
- Behavioral Analytics view with transition heatmap, AI win-rate chart, sample-size-aware insights and downloadable CSV.
- Select any of the five strategies without losing the current match history.
- Responsive interface with local art assets, keyboard controls, reduced-motion support and optional audio/haptics.

## Data and evaluation

Every observation comes from a real round played in the current browser session; no dataset is fabricated. The CSV contains actual moves, results, strategy and the forecast captured before the round is recorded. A match reset or format change clears the history. No account, database, external prediction API or pretrained model is required.

The 33.3% line is the expected AI win rate against an independent uniform random player, not a measured benchmark. Small samples and changing player behavior can produce unreliable predictions. This project demonstrates modeling and interpretability; it does not claim superior predictive accuracy or guaranteed wins without a controlled evaluation across many independent matches.

**Verification:** All 54 automated tests passed on Node.js 22. A fresh production build completed successfully; local gameplay and the analytics route were smoke-tested.

## Tech stack

- TypeScript, React, TanStack Start and Vite
- Tailwind CSS, Recharts, accessible UI components
- Vitest and Testing Library
- Browser-based statistical models, no server-side data service

## Run locally

Requires Node.js 22 and Bun (recommended for the committed dependency lockfile).

```bash
git clone https://github.com/ramsuratkumar-s/patternplay-arcade.git
cd patternplay-arcade
bun install --frozen-lockfile
bun run test
bun run dev
```

Open the local URL printed by Vite. Build the production version with `bun run build`.

## Project structure

```text
src/lib/game.ts              Prediction, game rules and CSV export
src/lib/insight.ts           History-based interpretable insights
src/components/              Game, opponent and analytics UI
src/routes/                  Live Match and Behavioral Analytics
src/test/                    Automated gameplay and UI tests
public/images/               Bundled game illustrations
public/audio/                Bundled optional audio
```

## Contributing and license

PatternPlay's original source code is available under the [MIT license](LICENSE). Third-party components and bundled media retain their own terms; see [license scope and third-party notices](THIRD_PARTY_NOTICES.md). Students and developers interested in reproducible behavioral modeling, analytics, or accessibility are welcome to contribute. See the [contributing guide](CONTRIBUTING.md) for setup, tests and pull request expectations.

## Author and credits

Portfolio project by Ramsuratkumar S (GitHub: ramsuratkumar-s), built with AI-assisted development.

- **Background music:** `public/audio/patternplay-match-music.ogg` is "menumusicloop-tiggo.ogg" by qubodup, released under CC0 (public domain) on [OpenGameArt](https://opengameart.org/) (search "menumusicloop tiggo"). Bundled locally. 
- **Sound effects:** synthesized in the browser with Web Audio. Music, sound effects and haptics are disabled by default and their settings are stored locally.
