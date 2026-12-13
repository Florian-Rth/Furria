# The Club-App runs installed on phones

The Club-App launches 2026-11-11 as a web app, not a store app (no native build this year).
Florian, 2026-10-21: make it an enforced PWA — a phone that opens it in a browser tab gets a
setup page that installs it, with a secret way to keep using the tab for testing.

## The decision

**On a phone or tablet, the Club-App only runs as the installed home-screen app. A browser tab
there shows the install page (`features/app-install`) instead of the app.**

- **Gated:** iOS and Android devices (iPadOS posing as a Mac included) in a normal tab.
  **Not gated:** desktop browsers, the installed app (`display-mode` standalone/fullscreen/
  minimal-ui or `navigator.standalone`), the Capacitor shell, and the mail-link flows
  `/reset-password` and `/invitation/*` — iOS opens mail links in Safari and cannot hand them to
  the installed app, so those one-shot flows finish in the tab and the gate takes over after.
  Since 2026-11-01 also the upload-link page `/photos` (ADR-0034): it is opened from a group
  chat, mostly by people without the app, and finishes in the tab.
  Since 2026-11-04 also the beer-list **booking page** `/beer-list/book` that the **pallet code**
  opens (ADR-0035). It is a root route outside the app shell — no navigation, no way away — that
  only confirms crates onto the scanner's own tab, and it carries its own sign-in (the login form
  and passkey), so iOS, which cannot hand a scanned link to the installed app, finishes it in
  Safari with a session of its own, signed in once. A scanner who is not enrolled confirms the
  declaration there first. Android hands the link to the installed app: the manifest scope `/`
  covers the route, `launch_handler` `navigate-existing` reuses the open app window and
  `handle_links: preferred` asks browsers that support it to open in-scope links in the app.
  Since 2026-11-10 also the **claim window** `/claim-window`, and since 2026-11-14 the access
  request `/request-access` it links to while closed: the projector QR code opens them on
  phones without the app, and signing up finishes in the tab; the gate takes over after.
- **The install page picks the steps for the browser in hand** (`install-guide.ts`): one tap via
  `beforeinstallprompt` where the browser offers it (captured before React mounts by
  `public/install-boot.js`), else the menu steps of iPhone Safari (≤18 share bar, 26 "•••"
  menu, 27+ "Seitenmenü" left of the address), iPad Safari, iOS Chrome/Firefox, Android Chrome, Samsung Internet and Firefox, each step
  naming the real browser control. In-app browsers (Instagram, Facebook, Android web views …)
  are sent to Safari (`x-safari-https:`) or Chrome (`intent:`) plus a copy-link fallback; other
  Android browsers to Chrome.
- **Install is remembered, not assumed:** Android reports `appinstalled` and, through
  `related_applications`, `getInstalledRelatedApps()`; iOS has neither, so the member confirms
  ("Erledigt") and the phone remembers it. Either way the tab then says "open it from the home
  screen" — the installed app keeps its own storage, so signing in happens there.
- **Browser mode for testing:** `?pwa=false` (also `off`/`0`) or tapping the app tile on the
  install page 11 times quickly stores `furria.browser-mode` in `localStorage`; a gold corner tag
  marks it and ends it, as does `?pwa=true`. The param is stripped from the URL on boot.
- **Service worker (`vite-plugin-pwa`, generateSW):** precaches the built app; `/api/` and
  `/.well-known/` stay network-only, `config.js` is served stale-while-revalidate so a stalled
  network can't hold the start. A new build takes over at once (`skipWaiting` + `clientsClaim`) and
  every open window reloads into it, two ways: `app-update-worker.js` navigates every window from
  the worker during `activate`, and the page reloads itself once its new controller is `activated`
  (`public/app-update-boot.js`) — so a page whose script is dead, or an old build that never
  learned the rule, moves on without a tap; an installed app can never stay stuck on an old build.
  The order is fixed on purpose: the worker never awaits its navigations inside `activate` (a
  navigation waits for activation, so awaiting it hangs the window until the browser's event
  timeout), and the page never reloads at `controllerchange` (WebKit fails a worker navigation of a
  window that is already reloading, and the window stays on the old build).
- **Update checks don't depend on the app's own code:** `app-update-boot.js` is a plain script in
  `index.html`, ahead of the bundle. It checks on start, whenever the app comes back to the
  foreground (a resumed app never navigates, so the browser's own check on start doesn't run), when
  the connection returns, hourly, and when a chunk fails to load (`vite:preloadError`). The app also
  checks the moment an API answer doesn't match its schemas (the clearest sign the build is older
  than the server) and on every failure retry.
- **Updates move only what changed:** chunks import each other through an import map
  (`build.chunkImportMap`), so one change no longer re-hashes every chunk that imports it — the
  service worker installs a release by fetching the changed chunks and `index.html`, not the whole
  app (one string change: 2 files instead of ~330, and Workbox fetches them one by one). The import
  map sits inline in `index.html`; the club-app image adds its CSP hash to `script-src` at build
  (`deploy/allow-import-map.mjs`, failing the build when it can't), and the precached `index.html`
  keeps the header it came with. Static files ship gzip-precompressed (`gzip_static`); hashed
  chunks under `/assets/` are `immutable` and a missing one answers 404, never `index.html`. nginx
  serves `sw.js`, the `*-worker.js` scripts (Web Push: `push-worker.js`, ADR-0036), the `*-boot.js`
  scripts, `workbox-*.js`, `manifest.webmanifest` and `index.html` with `no-cache`. API responses
  read club icons leniently: an icon the build doesn't know reads as no icon. The native build
  (`--mode native`) disables the plugin.
- **Old builds meet a new API:** until it reloads, the build in the field runs against the
  released API. A release keeps everything that build needs to open — `/auth/me`, `/start` and
  the shell's reads — and the reads of screens the release doesn't rework parseable by it: a field
  the old build requires stays in the response (e.g. `kind: null` on an evening's running-order
  lines after act kinds replaced it, RFC 0015) until builds without it are gone. A list whose
  values an old build checks against a closed set gets its new values in a field of their own,
  which old builds ignore (`newerTopics` beside `topics` on `GET /api/push/topics` for the
  *Auftritte* topic, RFC 0018). Screens a release reworks may show their error in an old build
  until it reloads.

## Consequences

- Phone screenshots and phone browser checks need `?pwa=false` once per device (or a desktop
  user agent); `pnpm shot` uses a desktop user agent and is unaffected.
- Labels of browser menus change with browser releases; `install-copy.ts` is the one place to
  follow them.
- No branded iOS launch images (`apple-touch-startup-image`) yet; iOS shows a plain launch screen.
