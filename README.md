# Adriana’s Arcade

A standalone web app with five games designed for sharing a phone. It uses plain JavaScript modules, HTML, CSS, and a canvas for Pinball. All graphics and fonts ship with the app. The cartoon is the only portrait included.

## Install on iPhone

Open the HTTPS address in Safari, sign in if prompted, choose Share → Add to Home Screen, and leave Open as Web App enabled when offered. Open the icon once while online. The gear menu reports when the app is ready for offline play. Browser storage can be cleared by iOS, so reopen online if needed.

## Run and test

Use Node.js 22 or newer and Python 3. No package installation is needed.

- Run `npm test` to build and run the tests.
- Run `npm start` after building and visit http://localhost:3000/.
- Run `npm run build` after edits. The generated `dist/` directory contains the entire app for any static HTTPS host. Deploy its contents together. The service worker activates the new cached version once the previous windows close.

Sound settings and the two Pinball high scores use device storage. No game server, sign-up within the game, analytics, or external assets are required. Multiplayer is local. Hangman keeps a typed secret in the current round only.

The home screen shows the release number from `package.json` and the first six characters of the offline cache ID. Compare this label with the build log to identify the installed copy. The ID changes automatically when the app files, service worker or release number change. When **Update ready** appears, close all open copies of the arcade and reopen it.

## Add another game

1. Add a module to `public/games/` exporting a default object like the one in `tic.js`. Give it a unique `id`, `name`, CSS color variable name, `intro`, `help`, `fields`, and `mount`.
2. Add a transparent square WebP illustration to `public/art/<id>.webp`. Import the module in `public/app.js` and append it to the end of the `games` array. New games go at the bottom of the gallery unless a different position is explicitly requested.
3. Each field has an ID, label, value labels, an optional default index and optional visibility function. The configuration stores zero-based indexes. Use the shared mode and difficulty fields in `platform.js` for games with opponents. See Hangman for custom setup controls and validation.
4. In `mount(root, options, finish, signal)`, render inside root. Pass the abort signal to global event listeners and guard deferred actions with it. Return optional pause and dispose methods for live simulations. Call `finish(title, message, won)` at the end of the round. Use trusted text for markup and validate any player input before display.
5. Add tests and run `npm test`. The build automatically adds all public assets to the versioned offline cache.

The Lilita One, Titan One and Nunito font licenses are in `public/fonts/`.

## Deploy to GitHub Pages

Every push to `main`, including a merged pull request, triggers the [Pages workflow](https://github.com/bsnooks/phone-arcade/actions/workflows/pages.yml). It builds the app and runs the tests with `npm test`. Only a successful build and test run can deploy `dist/` to [Adriana’s Arcade](https://bsnooks.github.io/phone-arcade/).

To redeploy without a new commit, open **Actions → Publish arcade to GitHub Pages → Run workflow** and select `main`. Keep **Settings → Pages → Build and deployment → Source** set to **GitHub Actions**.

The site is public. Anyone can download its JavaScript and cartoon. The original photo is absent from this project.

## Math Escape

Choose Grade 3, 4 or 5. Each run draws one puzzle for each of four rooms. Hints, retries and taking extra time never cost points. The fourth key saves the escape before the optional bonus. Each key is worth 100 points. Stopping a star or matching a rune can add up to 30 more. Reduced-motion mode always uses rune matching.

The escape count and best score are shared across grades on the same device and origin, in `arcade.mathEscape` in local storage. A preview and a GitHub Pages installation have separate records. Clearing site data resets them.

### Teaching references

The [Calgary Board of Education](https://www.cbe.ab.ca/curriculum-assessment-and-reporting) explains that Alberta sets the curriculum and teachers choose how to teach it. The numeracy practice sheets linked by CBE for [Grade 3](https://www.cbe.ab.ca/documents/ce86f915-1582-4cd8-8276-7ed68661c1e6/Grade-Three-Numeracy-Screener-Parent-Resource.pdf), [Grade 4](https://www.cbe.ab.ca/documents/c998a49c-0ae2-4ee3-80b0-2f46fb42fd03/Grade-Four-Numeracy-Screener-Parent-Resource.pdf) and [Grade 5](https://www.cbe.ab.ca/documents/5e399f6b-bc05-42a3-b8ab-1fa1569a7fbf/Grade-Five-Numeracy-Screener-Parent-Resource.pdf) suggest playful activities with number lines, comparing and ordering numbers, visual models, related facts and true or false equations. Math Escape adapts those ideas for a touchscreen. It gives a strategy hint on request or after a mistake and shows a worked solution after two misses or a successful attempt.

The game samples skills from [Alberta’s mathematics curriculum by grade](https://www.alberta.ca/curriculum-mathematics). It is independent practice material and does not assess a child’s grade level.

| Grade | Examples |
| --- | --- |
| 3 | Order two-digit numbers, read quarter hours, count small groups of crystals, add or subtract within 100 and judge one number sentence within 20. This introductory level does not require multiplication or division facts. |
| 4 | Place tenths on a line, model decimals, measure rectangular area, calculate with hundredths, multiply or divide a three-digit number by a one-digit number. |
| 5 | Work with hundredths, shade sums or differences of fractions with like denominators, find perimeter, multiply three-digit by two-digit numbers, evaluate expressions. |
