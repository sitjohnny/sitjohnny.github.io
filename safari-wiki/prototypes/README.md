# Prototypes

Throwaway design studies that answer one question apiece before any of it is
built. They live here, in the wiki, and never in `pokemon-safari-app/public/` —
anything in `public/` is copied into the build and published to GitHub Pages.

To view one, serve this folder and open the study:

```sh
python3 -m http.server 8123 --bind 127.0.0.1 --directory safari-wiki/prototypes
# http://127.0.0.1:8123/forest-duel/
```

Each study is its own folder with an `index.html` plus whatever siblings it
needs (CSS, JS, images). Studies are not part of the app: no bundler, no
framework, no tests. When a study is accepted, the decision is written up in
`pages/`, and a spec follows in `specs/`; the study folder can then be deleted
unless the page links to it as a reference.

The Forest Trailhead study embeds the live game rather than a mock scene. Start
the app on port 5175 before opening the study:

```sh
cd pokemon-safari-app
npm run dev -- --host 127.0.0.1 --port 5175
# http://127.0.0.1:8123/forest-trailhead/
```

The study accepts `?game=<url>` if the app is on another port. The
`SIMULATE CATCH +1` chip is harness chrome; it drives the study's trailhead
progress, not the live game's Dex.

The Trail Button is the kept discovery treatment. The earlier Field Note,
Trail Sign, and Trail Pass remain in the picker for reference only. The pre-duel card and caught-team builder are sized for the study, not the production app.

The Forest Field Quests study compares three quest-board treatments behind
the shared picker: Ledger, Map, and Deck. It is a design study; no spec follows
until a direction is picked. Direction is on hold while the world study is open.

The Habitats and Biomes study is now the **Trails** direction: a warped path
network through Forest, Lake, and Mountain pockets. It uses the production
ground, grass, and obstacle tiles, the real 16×20 Red walk cycle, and eight
Gen V Pokémon sprites. Pokémon do not stand in the world. Each step rolls a
hidden encounter from the tile underfoot; the tile sets the chance and quietly
biases the species type, with pocket affinity layered on top. The player never
sees odds, steps, or a habitat readout. A sighting opens directly into the
answer screen. A correct answer grants three throws through nested Good (+5%),
Great (+15%), and Perfect (+25%) catch bands, with the +15% math boost shown.
The band and math boosts feed main's rare catch chance; the study keeps those
odds hidden. A throw uses a slow, alternating Poké Ball sway before the result;
a catch lands on a stamped trail record rather than another line under the
encounter name. A wrong answer ends the sighting before any throw. The bottom
Trail pass tag is the only location label; the seed stays in the URL and the
New seed control.

A **Trail pass** tag in the phone opens a paper ticket sheet instead of a row
of buttons. The sheet keeps the **Trail pass** title, the trail cards, and the
footer, but drops the header kicker and lede. Each trailhead has a tiled
thumbnail, its habitat names, and a stamped state. Forest and Lake are open in
the sample; Mountain is locked with a visible reason. Locked cards are disabled and `?b=mountain` falls back to
Forest. Controls: 1×/2×/3× zoom, New seed, Boundaries, and WASD or the D-pad.
The D-pad keys are thumb-sized (44–48 px) at phone widths; at the 390 px frame
they are about 47 px. Every study choice is in the URL:
`?b=forest|lake&z=1|2|3&seed=1337&labels=1`.
