// Levels, lessons and example solves.
// Picture fields: a = algorithm the picture is the start of (tap to play), s = setup moves for a still picture,
// m = which stickers are coloured, c = caption, plan = draw from above, pitch/yaw = camera.
globalThis.LEVELS = [
  {
    id: 'beginner', name: 'Beginner', method: 'Layer by layer',
    sum: 'Never solved a cube? Start here. You build it one layer at a time with nine short sequences.',
    need: ['basic'],
    lessons: [
      { h: 'Know the pieces', p: ['A cube has three kinds of piece. The six centres never move relative to each other, so a centre tells you the colour of its whole side. Twelve edges have two colours. Eight corners have three.', 'You are always moving pieces, never single stickers. White is opposite yellow, green is opposite blue, and orange is opposite red.'],
        im: [{ s: '', m: 'centres', c: 'Centres: fixed' }, { s: '', m: 'edges', c: 'Edges: two colours' }, { s: '', m: 'corners', c: 'Corners: three colours' }], tip: 'Hold the cube with yellow on top and white underneath for every lesson here.' },
      { h: 'White cross', p: ['First make a daisy: bring the four white edges up around the yellow centre. Take them one at a time. If a finished petal is in the way, turn the top to move it before you bring the next one up.', 'Then look at the side colour of one petal. Turn the top until that colour meets its matching centre, and turn that side twice (F2 if it is in front). Do this for all four.'],
        im: [{ s: 'F2 R2 B2 L2', m: 'petals', c: 'Daisy: white edges around yellow' }, { a: 'F2', m: 'cross', c: 'Side colour matches, so turn F2' }, { s: '', m: 'cross', pitch: -.5, c: 'Finished cross, seen from below' }], tip: 'The side colours must match their centres. A white plus sign with the wrong sides is not finished.' },
      { h: 'White corners', p: ['Find a corner in the top layer that has white on it. Turn the top until the corner sits directly above the gap where it belongs, between the two centres of its other colours. Hold that gap at the front right.', 'Now look at where its white sticker points and use the matching sequence. If a white corner is stuck in the bottom layer the wrong way round, do the first sequence once to lift it out.'],
        ids: ['b-c1', 'b-c2', 'b-c3'], m: 'corner', tip: 'If you want just one sequence to remember, repeat R U R\' U\' until the corner drops in correctly.' },
      { h: 'Middle layer', p: ['Find a top-layer edge with no yellow on it. Turn the top until its side colour matches the centre in front of you: the edge and centre make a vertical line.', 'The colour on top of that edge says whether it belongs on the right or on the left. Use the matching sequence.'],
        ids: ['b-mr', 'b-ml'], m: 'middle', tip: 'If an edge is in the middle layer but flipped, insert any other edge there to push it out, then put it back properly.' },
      { h: 'Yellow cross', p: ['Look only at the yellow edges on top. You will see a dot, a corner shape, a line, or a finished cross. The same sequence moves you along: dot, corner shape, line, cross.', 'Hold the corner shape at the back and left. Hold the line running left to right.'],
        im: [{ a: "F R U R' U' F' U2 F R U R' U' F' F R U R' U' F'", m: 'yedges', c: 'Dot: once, turn the top twice, then two more' }, { a: "F R U R' U' F' F R U R' U' F'", m: 'yedges', c: 'Corner shape: twice' }, { a: "F R U R' U' F'", m: 'yedges', c: 'Line: once' }], tip: 'Ignore the yellow corners for now, even if some already face up.' },
      { h: 'Match the yellow edges', p: ['Turn the top and count how many side colours match their centres. You can always get at least two.', 'If the two matching edges are next to each other, hold them at the back and the right, then do the sequence. If they are opposite each other, do the sequence once from anywhere and look again.'],
        im: [{ a: "R U R' U R U2 R' U", m: 'ledges', c: 'Front and left need to swap' }, { s: '', m: 'ledges', c: 'All four edges match' }] },
      { h: 'Put the yellow corners in place', p: ['Find a corner that is already between its three correct centres, even if it is twisted. Hold it at the front right and do the sequence. The other three corners move round in a circle.', 'Check again and repeat once if needed. If no corner is in place, do the sequence once and one will be.'],
        im: [{ a: "U R U' L' U R' U' L", m: 'all', c: 'Front-right corner stays put' }] },
      { h: 'Twist the last corners', p: ['Hold a twisted corner at the top front right. Repeat R\' D\' R D until its yellow sticker faces up: two times or four times. The lower layers will look broken, and that is expected.', 'Without turning the whole cube, turn only the top to bring the next twisted corner to the same place, and repeat. When all are done, turn the top to finish.'],
        im: [{ a: "R' D' R D R' D' R D", m: 'all', c: 'Yellow faces right: two times' }, { a: "R' D' R D R' D' R D R' D' R D R' D' R D", m: 'all', c: 'Yellow faces you: four times' }], tip: 'Always finish the full R\' D\' R D before you turn the top. Stopping halfway is the most common way to lose a solve.' }
    ]
  },
  {
    id: 'intermediate', name: 'Intermediate', method: 'CFOP with a two-step last layer',
    sum: 'You can solve it without help. Now use fewer turns: put corners and edges in together, then finish the top in short steps.',
    need: ['f2l-1', 'f2l-2', 'f2l-3', 'f2l-4', 'oll-2', 'oll-45', 'oll-44', 'oll-21', 'oll-22', 'oll-23', 'oll-24', 'oll-25', 'oll-26', 'oll-27', 'pll-T', 'pll-Y', 'pll-Ua', 'pll-Ub', 'pll-H', 'pll-Z'],
    lessons: [
      { h: 'Turn with your fingers', p: ['Keep both thumbs at the front and your fingers at the back. The right wrist does R and R\'. The right index finger pulls U. The left index finger pulls U\'. For U2, flick with index and then middle finger.', 'Practise the four moves R U R\' U\' until they are one motion. Six repeats bring a solved cube back to solved, so you can drill without scrambling.'],
        im: [{ a: "R U R' U'", m: 'all', c: "R U R' U', the most useful four moves" }], tip: 'Do not regrip for every turn. If your hands leave the cube, look for a finger that could have done it.' },
      { h: 'Cross on the bottom', p: ['Skip the daisy and build the cross directly on the bottom. Any cross can be solved in eight turns or fewer, and most need six or seven.', 'Edges only need to be right relative to each other: white-green opposite white-blue, with orange and red in order between them. Turn the bottom at the end to line everything up.'],
        im: [{ a: "D R' F R", m: 'cross', c: 'A four-turn cross finish' }, { s: '', m: 'cross', pitch: -.5, c: 'The goal, seen from below' }], tip: 'Look at the cube before your first turn and plan as much of the cross as you can.' },
      { h: 'Pair a corner with its edge', p: ['Instead of corners and then the middle layer, find a white corner and the edge that shares its two other colours. Join them in the top layer and insert both at once. This is called F2L, and it saves about 20 turns.', 'Learn these four endings first. Every other case is about reaching one of them: if the pieces are awkward, lift them out, separate them, then join them.'],
        ids: ['f2l-4', 'f2l-3', 'f2l-1', 'f2l-2'], m: 'pair', tip: 'Work out why each one works instead of memorising it. Play it one turn at a time and watch only the two coloured pieces.' },
      { h: 'First two layers without rotations', p: ['Solve pairs into the back slots too, instead of turning the cube to bring every slot to the front. Each rotation breaks your flow and hides pieces from view.', 'These cases cover the usual trouble: pieces joined wrongly, white facing up, and a piece stuck in its slot. The full set of 41 is in the algorithm library.'],
        ids: ['f2l-5', 'f2l-7', 'f2l-10', 'f2l-17', 'f2l-19', 'f2l-27', 'f2l-31', 'f2l-33'], m: 'pair' },
      { h: 'Orient step one: yellow cross', p: ['Look only at the edges. The three patterns are a dot, a line and a corner shape.'], ids: ['oll-2', 'oll-45', 'oll-44'] },
      { h: 'Orient step two: yellow corners', p: ['The cross is done, so there are only seven patterns. Count the corners facing up: none gives two cases, one gives two, two gives three. Then use the side stickers to tell them apart.'],
        ids: ['oll-21', 'oll-22', 'oll-23', 'oll-24', 'oll-25', 'oll-26', 'oll-27'] },
      { h: 'Permute step one: corners', p: ['Look for a side where both corners show the same colour. If there is one, hold it on the left and use the T perm. If there is none, use the Y perm.'], ids: ['pll-T', 'pll-Y'] },
      { h: 'Permute step two: edges', p: ['The corners now match. If one side is completely finished, it is a U perm: hold that side at the back. If no side is finished, opposite edges swap in the H perm and neighbouring edges swap in the Z perm.'], ids: ['pll-Ua', 'pll-Ub', 'pll-H', 'pll-Z'] }
    ]
  },
  {
    id: 'advanced', name: 'Advanced', method: 'Full CFOP',
    sum: 'You know CFOP. Learn every last-layer case, and train your eyes to find the next pieces while your hands are still turning.',
    need: ['f2l', 'oll', 'pll'],
    lessons: [
      { h: 'Look ahead', p: ['Once your fingers know a pair, stop watching it. Move your eyes to the next corner and edge while your hands finish. Count your pauses and try to remove one at a time.', 'Drill it by solving at half speed with one rule: the cube never stops moving. If you stop, go slower.'],
        im: [{ a: "U R U' R' y' U' R U R' U R U R'", m: 'f2l', c: 'Two pairs with no pause between them' }], tip: 'Steady turning with no pauses beats fast bursts with a stop after every pair.' },
      { h: 'Replace your slow pair cases', p: ['You solve most pairs by instinct, but a few probably take ten or more turns. Compare each with the library and replace only the ones where yours is clearly longer.', 'These are the cases that people most often solve badly.'],
        ids: ['f2l-23', 'f2l-32', 'f2l-37', 'f2l-38', 'f2l-39', 'f2l-40', 'f2l-41'], m: 'pair' },
      { h: 'Full PLL', p: ['Twenty-one cases replace the two-step finish. Learn them in this order: edges only, then corners only, then neighbouring swaps, and the G perms last.', 'Arrows show where each piece travels.'],
        ids: ['pll-Aa', 'pll-Ab', 'pll-E', 'pll-F', 'pll-Ja', 'pll-Jb', 'pll-Ra', 'pll-Rb', 'pll-V', 'pll-Na', 'pll-Nb', 'pll-Ga', 'pll-Gb', 'pll-Gc', 'pll-Gd'], tip: 'One new case a day is plenty. Do it 20 times, then use it in real solves the same day.' },
      { h: 'Recognise PLL from two sides', p: ['Do not turn the cube to inspect it. The front and right sides are enough. Look first for headlights, which are two matching corners on one side, then for blocks, which are a corner and edge that match.', 'Use the quiz button in the library to test yourself.'],
        im: [{ a: "R U R' U' R' F R2 U' R' U' R U R' F'", m: 'all', yaw: .6, c: 'T perm: headlights on the left side' }, { a: "R U R' F' R U R' U' R' F R2 U' R'", m: 'all', c: 'J perm: a finished block to spot' }] },
      { h: 'Full OLL', p: ['Fifty-seven cases finish the yellow face in one look. You already know ten of them. Learn the rest by shape, and start with the ones built from moves you know.', 'These are good first additions. The complete set is in the library.'],
        ids: ['oll-33', 'oll-37', 'oll-46', 'oll-51', 'oll-48', 'oll-5', 'oll-6', 'oll-7', 'oll-8', 'oll-28', 'oll-57', 'oll-31', 'oll-32', 'oll-43'] },
      { h: 'Cross plus one', p: ['Plan the cross and follow one pair through it before your first turn, so you start the first pair with no pause. Begin with crosses of four turns or fewer, then build up.', 'When you see two good crosses, choose the one that leaves a pair already joined.'],
        im: [{ a: "R' D' F D2 L U R U' R'", m: 'pair', c: 'Cross and first pair in one flow' }], tip: 'Take as long as you need to plan. Being right matters more than being quick.' },
      { h: 'Control the last pair', p: ['The last pair decides what the top looks like. Often two inserts are equally fast and one avoids a dot, which is the slowest group of OLL cases.', 'Later sets go further: COLL orients the top and places the corners together, and Winter Variation orients all corners while inserting a joined last pair. Learn them only after full OLL is automatic.'],
        im: [{ a: "R U' R'", m: 'pair', c: 'A joined pair, ready to insert' }, { a: "R U2 R2 F R F' U2 R' F R F'", plan: 'oll', c: 'A dot case, worth avoiding' }] },
      { h: 'Finish without checking', p: ['While your hands do the PLL, work out the final top turn. You can see it from the case and its colours before you start, so the last move becomes part of the sequence.', 'Turn at the speed you can control. A lock-up costs more than turning slightly slower.'],
        im: [{ a: "R U R' U' R' F R2 U' R' U' R U R' F' U'", m: 'all', c: 'T perm with its final turn included' }] }
    ]
  }
];

const layers = [
  ['White cross', "R' D F U' L B' R2 F2 U R2 U L2 U' B2"],
  ['White corners', "U R U R' y U' F' U' F y U2 R U2 R' U' R U R' y U R U R'"],
  ['Middle layer', "U2 R U' R' U' F' U F y U R U' R' U' F' U F y U' R U' R' U' F' U F y2 U' L' U L U F U' F'"],
  ['Yellow cross', "F R U R' U' F' F R U R' U' F'"],
  ['Yellow edges', "U R U R' U R U2 R' U"],
  ['Yellow corners', "U R U' L' U R' U' L R' D' R D R' D' R D U R' D' R D R' D' R D R' D' R D R' D' R D U'"]
];
const start = [
  ['Cross', "F R' D L' D2 B' R2"],
  ['First two layers', "U' R U R' U R U R' y' U F' U2 F U2 F' U F y' R U2 R' U' R U R' y' U' R U' R' U R U R'"]
];
globalThis.DEMOS = {
  beginner: layers,
  intermediate: [...start, ['Yellow face', "F R U R' U' F' U R U R' U R U2 R'"], ['Last pieces', "U R U R' U' R' F R2 U' R' U' R U R' F' U2 M2 U M U2 M' U M2"]],
  advanced: [...start, ['Yellow face', "U R U R' U' R' F R F'"], ['Last pieces', "U R U R' F' R U R' U' R' F R2 U' R' U'"]]
};
