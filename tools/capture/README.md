# Captures

One recipe (JSON) gives one labelled contact sheet, with the same pixels on every run. Use it for every screenshot shown for review.

    node tools/capture/capture.js tools/capture/recipes/sword-upgrades.json [out.png]

- The game runs with seeded randomness, a frozen clock and stepped frames, so no frame is caught half-drawn and the camera has stopped moving.
- Each cell resets the scene first: no bugs, effects, floating text or shake, full health, and the camera on the anchor. Then it runs the row's code, then the column's, steps `settle` frames, and crops a fixed window of tiles at the game's own size.
- The sheet has a title, an optional note, column labels across the top and row labels down the side, all on a plain dark background.

Recipe keys are listed at the top of `capture.js`. A new review means a new file in `recipes/`, for example a creature at 4 facings × lit/dark, or a prop near a flame / far from it / behind it. `out/` is scratch output.
