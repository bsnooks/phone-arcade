# Adriana’s Arcade

A standalone web app with four games designed for sharing a phone. It uses plain JavaScript modules, HTML, CSS, and a canvas for Pinball. All graphics and fonts ship with the app. The cartoon is the only portrait included.

## Install on iPhone

Open the HTTPS address in Safari, sign in if prompted, choose Share → Add to Home Screen, and leave Open as Web App enabled when offered. Open the icon once while online. The gear menu reports when the app is ready for offline play. Browser storage can be cleared by iOS, so reopen online if needed.

## Run and test

Use Node.js 22 or newer and Python 3. No package installation is needed.

- Run `npm test` to build and run the tests.
- Run `npm start` after building and visit http://localhost:3000/.
- Run `npm run build` after edits. The generated `dist/` directory contains the entire app for any static HTTPS host. Deploy its contents together. The service worker activates the new cached version once the previous windows close.

Sound settings and the two Pinball high scores use device storage. No game server, sign-up within the game, analytics, or external assets are required. Multiplayer is local. Hangman keeps a typed secret in the current round only.

## Add another game

1. Add a module to `public/games/` exporting a default object like the one in `tic.js`. Give it a unique `id`, `name`, CSS color variable name, `intro`, `help`, `fields`, and `mount`.
2. Add a transparent square WebP illustration to `public/art/<id>.webp`. Import the module in `public/app.js` and add it to the `games` array. The gallery and setup dialog come from that registry.
3. Each field has an ID, label, value labels, an optional default index and optional visibility function. The configuration stores zero-based indexes. Use the shared mode and difficulty fields in `platform.js` for games with opponents. See Hangman for custom setup controls and validation.
4. In `mount(root, options, finish, signal)`, render inside root. Pass the abort signal to global event listeners and guard deferred actions with it. Return optional pause and dispose methods for live simulations. Call `finish(title, message, won)` at the end of the round. Use trusted text for markup and validate any player input before display.
5. Add tests and run `npm test`. The build automatically adds all public assets to the versioned offline cache.

The Lilita One, Titan One and Nunito font licenses are in `public/fonts/`.

## Deploy to GitHub Pages

Every push to `main`, including a merged pull request, triggers the [Pages workflow](https://github.com/bsnooks/phone-arcade/actions/workflows/pages.yml). It builds the app and runs the tests with `npm test`. Only a successful build and test run can deploy `dist/` to [Adriana’s Arcade](https://bsnooks.github.io/phone-arcade/).

To redeploy without a new commit, open **Actions → Publish arcade to GitHub Pages → Run workflow** and select `main`. Keep **Settings → Pages → Build and deployment → Source** set to **GitHub Actions**.

The site is public. Anyone can download its JavaScript and cartoon. The original photo is absent from this project.
