---
status: settled
updated: 2026-12-02
---

# Telemetry

Agreed 2026-12-02. The design is settled; the layer is not built yet.

## Why measure now

The Safari has no retention mechanics, so daily and weekly actives will read as a flat line whatever the game does. That flat line is not a result, and it is not a reason to wait. Two things are worth measuring before the progression spine ships:

- **Whether the door is open.** The game cannot start until the full roster is cached. A failed or throttled prefetch is an outage nobody can currently see, and it distorts every later number.
- **A before-picture.** The spine's hypothesis is that retention improves. Measurement added after a change cannot test the change.

Retention is therefore recorded, not managed. It becomes a judgement metric only once the spine gives a player a reason to return; until then a visitor who never comes back is evidence of no mechanism, not of a bad game.

## Vocabulary

Arrival is three different things and they are never conflated. See [the glossary](../../GLOSSARY.md) for Visitor, Visit, Active, and Played.

- **Visitor** — the anonymous unit a unique count is made of.
- **Visit** — one arrival.
- **Active** — reached the game, past the loading screen.
- **Played** — started at least one encounter.

DAU and WAU count distinct Active Visitors. A report that says "users" without saying which of the four it means is a broken report.

## What is measured

- **Arrival and return.** Distinct Visitors per day and per rolling week, Visits per Visitor, and how a Visit found the Safari.
- **Boot health.** Loading finished, failed, or finished degraded because the roster fetch was throttled, with how long it took. A degraded start still counts as Active, so boot health is read on its own rather than as engagement.
- **Crashes.** A render failure that leaves a blank screen is reported as a crash, not as an event. It is a bug report and never an engagement metric.
- **Load order.** The telemetry layer starts after first paint, not after boot, and never blocks paint or the roster download. A player who bounces at the loading screen is still counted, which is the point of measuring boot health.
- **The encounter loop.** Encounters started, questions answered by subject and level and right or wrong, catches, and flees. Never the prompt text, never an answer, never a species name.
- **Session close.** How long a Visit lasted, how many encounters it started, how many it caught.
- **The switch itself.** When usage data is turned on, so coverage is known. Turning it off sends nothing at all, not even the decision: the silence after it is the record, and a player who says stop is never asked again.

## What is deliberately not measured

- No session replay, no autocapture, no click maps, no scroll depth.
- Nothing a child types: no prompts, answers, or free text.
- No cross-site tracking, no advertising identifiers, no data shared for advertising.
- No per-child longitudinal profile, and no grading of a child by speed or accuracy across sessions.

## Deferral rule

An event that names a mechanic that does not exist yet — quest accepted, Warden defeated, team set, biome unlocked — waits for the mechanic and is designed alongside it. Anything that would have to be guessed now is out of scope.

## Consent posture

No banner. Analytics is on by default, disclosed in an in-app privacy page, and switched off in Settings, which also deletes the Analytics Id. This is a deliberate, pragmatic posture for a pseudonymous, PII-free measurement layer on a small site, not a strict reading of EU/UK ePrivacy, which treats a persistent identifier as needing consent. It changes if EU/UK school use becomes plausible; that is the one trigger to revisit.

## Boundary

Event names, properties, identifier storage, and provider configuration live with the implementation under `pokemon-safari-app/src/services/`. This page records intent and never mirrors the code.
