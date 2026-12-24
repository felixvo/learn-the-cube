// Interface text. The English lessons live in lessons.js; other languages carry theirs in their own file.
globalThis.I18N = { en: { label: "English", ui: {
  brand: "Learn the cube", navMoves: "Moves", navLessons: "Lessons", navAlgs: "Algorithms", language: "Language",
  h1: "Learn to solve the cube", intro: "Pick your level and follow the pictures, from your first solve to the full expert method.",
  heroAlt: "A cube being solved step by step", jumpStage: "Jump to a stage", example: "Example solve: {x}", solved: "Solved",
  play: "Play", pause: "Pause", again: "Play again", replay: "Replay", restart: "Restart",
  movesH: "Read the moves", moves1: "A letter means turn that side a quarter turn clockwise, as if you were looking straight at it. An apostrophe means anticlockwise. A 2 means a half turn. Press any move to see it.",
  moves2: "A lower-case letter turns two layers together: r is the right side plus the middle slice, and f is the front plus the slice behind it.",
  method: "Method: {x}.", progress: "{n} of {m} algorithms learned at this level", next: "Continue to {x}",
  libH: "Algorithm library", libP: "Hold the cube with yellow on top. Tap a picture to watch it solved, and tick the ones you know.",
  set_need: "My level", set_basic: "Beginner", find: "Search name or moves", hide: "Hide learned", quiz: "Quiz me", learned: "Learned",
  note_need: "Everything to learn at your current level.", note_basic: "The nine sequences for a first solve.",
  note_f2l: "First two layers. In 1 to 24 both pieces are in the top layer, in 25 to 30 the corner is already in its slot, in 31 to 36 the edge is, and in 37 to 41 both are.",
  note_oll: "Orient the last layer: all 57 ways to finish the yellow face. Yellow marks at the side show where the hidden stickers point.",
  note_pll: "Permute the last layer: all 21 ways to put the final pieces in place. Arrows show where each piece goes. You may need one last turn of the top.",
  none: "No cases match. Clear the search or show learned cases.",
  foot: "Every picture is drawn by a simulated cube, so it always matches its moves. The cases you tick are remembered in this browser only.", top: "Back to top",
  close: "Close", drag: "Drag the cube to look around.", back: "Back", forward: "Forward", speed: "Speed", nextQ: "Next question", ask: "Which algorithm solves this?", show: "Show the answer", goMove: "Go to move {n}: {x}", watch: "Play: {x}", picture: "{x}, starting position"
}, stages: {}, basics: {},
  turns: { U: "Up", D: "Down", R: "Right", L: "Left", F: "Front", B: "Back", M: "Middle slice", r: "Right two layers", x: "Whole cube, like R", y: "Whole cube, like U" } } };
