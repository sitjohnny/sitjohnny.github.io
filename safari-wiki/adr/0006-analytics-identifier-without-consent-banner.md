# Analytics carries an anonymous device identifier, with no consent banner

**Status:** accepted

The Safari needs unique people, daily and weekly actives, and a boot funnel, and it has no accounts. The only available unit of uniqueness is a random Analytics Id kept on the device: a daily-salted hash cannot count weekly uniques at all, and request-level counting cannot see a funnel. We chose a persistent anonymous identifier, stored apart from the save and surviving Reset Save, with analytics on by default and no consent banner. The payload carries no name, no location, and nothing a child types, but it is still an identifier on a site children can reach, so the trade is deliberate: the disclosure lives in an in-app privacy page, and switching analytics off deletes the id.

## Considered options

- **Daily-rotated salted hash, nothing stored on the device** — rejected: it gives DAU only, so weekly uniques, returning visitors, and cross-visit funnels become impossible.
- **No client identifier, count requests server-side** — rejected: site totals only, and the boot funnel is exactly what needs counting.
- **Consent banner with analytics off until opt-in** — rejected: most of the measurement would never accrue, and a consent wall dominates a child's first seconds in a short-session game.
- **Aggregate-only traffic tool** (Plausible-class) — rejected for the same reason as the hash, and it would need a second tool once the funnel mattered.
- **Vercel hosting to use Vercel Analytics** — rejected: analytics does not justify moving the published site off GitHub Pages and changing its base path.

## Consequences

- The privacy page must state what is sent, what is never sent, and how to turn it off.
- Switching analytics off deletes the identifier; there is no separate "forget my id" control, because one control doing both is clearer.
- Resetting progress does not change the identifier, or resets would read as churn.
- Event payloads stay free of typed answers, species names, and locations. That is a permanent constraint, not a current preference.
- PostHog (NA region) holds the data. Changing providers costs history, not code.
- If EU or UK school use becomes plausible, the banner-free default is the part that gets revisited.
