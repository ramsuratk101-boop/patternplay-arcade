# Contributing to PatternPlay Arcade

PatternPlay is an educational project for exploring behavioral prediction, uncertainty, and evaluation through Rock-Paper-Scissors. Contributions are welcome, including from students and first-time contributors.

## Get started

1. Fork the repository and clone your fork.
2. Use Node.js 22 and Bun. Run `bun install --frozen-lockfile`.
3. Run `bun run test` and `bun run dev`.
4. Create a descriptive branch for a focused change.
5. Run `bun run test` and `bun run build` before opening a pull request.

## Useful areas for contributions

- Prediction: test strategies against independent uniform players and reproducible scripted patterns; report sample sizes and limitations.
- Analytics: add accessible visualization or CSV quality checks.
- Usability: improve keyboard navigation, reduced-motion behavior, and responsive layouts.
- Documentation: explain the statistical models and reproduce an experiment using exported session data.

Before a substantial change, open a GitHub issue to discuss the approach. For a bug, include steps to reproduce, expected versus actual behavior, and browser details. Do not post personal session data, credentials, or private information.

## Pull requests

Explain the problem, what changed, and how you tested it. Add regression tests when changing game logic. Predictions must use only information available before the current round; never claim model accuracy from a tiny sample or present simulated results as measured user behavior.

Submit only contributions you have permission to share. Original code contributions are made under the project's MIT license; retain required third-party notices. Do not add copyrighted music, images, or other assets without clear redistribution rights.

Please be respectful, constructive, and welcoming. The maintainer reviews contributions before merging them. Opening an issue or pull request does not grant write access to the repository.
