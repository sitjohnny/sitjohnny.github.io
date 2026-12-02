# Project instructions

## Repository

- `pokemon-safari-app/` — Vite + React source for Pokémon Safari.
- `pokemon-safari/` — published build output; never edit by hand.
- `food-crawl/` — separate static project; leave untouched for Safari work.

## Design wiki

Game-design knowledge lives in `safari-wiki/` and follows the LLM Wiki pattern: immutable sources in `raw/`, maintained pages in `pages/`, implementation specs in `specs/`, decisions in `adr/`, `index.md` as the catalog, and `log.md` as the append-only history.

Before design work:

1. Read `safari-wiki/index.md`.
2. Read the pages it points to.
3. Read `GLOSSARY.md` for canonical terms.

When a decision settles:

- Update or create the relevant wiki page.
- Add a `log.md` entry: `## [YYYY-MM-DD] decision | <summary>`.
- If the decision is hard to reverse, surprising, and a real trade-off, add an ADR in `safari-wiki/adr/`.
- When a design is ready to build, write an implementation spec in `safari-wiki/specs/`, link it from `index.md`, and log it as `## [YYYY-MM-DD] spec | <summary>`.
- If a term is resolved, update `GLOSSARY.md`.

Rules:

- `raw/` is read-only. Add a source there only when it is an external artifact worth keeping; link to existing repo docs instead of copying.
- Wiki pages are synthesis, not transcripts. One concept per page, kebab-case filenames, `status` and `updated` frontmatter.
- Keep implementation details out of `GLOSSARY.md`.
- Gameplay tuning stays in `src/data/`; wiki pages describe intent, not values.
