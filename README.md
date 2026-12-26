# Learn the cube

An illustrated website that teaches you to solve the 3x3 Rubik's Cube, from your first solve to full CFOP.

**Live site: [learn-the-cube.felixx.workers.dev](https://learn-the-cube.felixx.workers.dev)**

## Features

- **Three levels, eight lessons each**
  - Beginner: layer by layer, with nine short sequences
  - Intermediate: CFOP with a two-step last layer
  - Advanced: full CFOP, look-ahead and case recognition
- **Animated cube:** play any sequence one move at a time, and drag the cube to look around it
- **Move guide:** what R, U', F2 and the other symbols mean, with arrows
- **Finger guide:** how to hold the cube, and which finger or wrist makes each basic move
- **Algorithm library:** all 41 F2L, 57 OLL and 21 PLL cases, with search, a quiz and learned marks
- **Five languages:** English, Spanish, French, Vietnamese and Simplified Chinese

Your level, language and learned cases are saved in your browser.

## Run it locally

There is nothing to install or build. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then go to <http://localhost:8000>.

## Project layout

| Path | Contents |
| --- | --- |
| `index.html`, `style.css` | Page structure and styles |
| `app.js` | Lessons, player, library, quiz and language switching |
| `engine.js` | Cube simulation and SVG drawing |
| `hands.js` | Hands, grip and finger positions |
| `algs.js` | Algorithm library |
| `lessons.js` | Levels, English lesson text and example solves |
| `lang/` | English interface text and the full translations |
| `tools/` | Check scripts |

Every cube picture is drawn from the simulation, so it always matches its moves.

## Checks

Run these with Node.js after changing algorithms, lessons or translations:

```bash
node tools/check.js
node tools/check-lang.js
```

The first confirms that each algorithm solves its case, that no F2L, OLL or PLL case is missing, and that the example solves work. The second confirms that each translation has the same structure and moves as the English lessons.

## Add a language

1. Copy `lang/es.js` to a new file named with the two-letter language code, such as `lang/de.js`.
2. Change `I18N.es` and `label` at the top, then translate the text. Leave the keys, `{x}` placeholders and move letters as they are.
3. Add a `<script>` tag for the file in `index.html`, next to the other languages.
4. Add the code to the list in `tools/check-lang.js` and run it.

The current translations have not been reviewed by native speakers, so corrections are welcome.
