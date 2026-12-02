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
