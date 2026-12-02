import type { PostHog } from 'posthog-js'

/**
 * The only module that knows the analytics provider (ADR 0006).
 *
 * Started after the first paint so it never delays the boot prefetch; events
 * fired before the provider loads wait in a small queue. Calls are no-ops in
 * tests, in dev when the env vars are missing, and whenever the player has
 * turned usage data off — nothing at all is sent after that, not even the
 * decision to stop.
 */

const ENABLED_KEY = 'pokemon-safari:analytics:v1'
const MAX_QUEUED = 32

type TrackProperties = Record<string, string | number | boolean | null | undefined>

let client: PostHog | null = null
let loading: Promise<void> | null = null
let queue: Array<{ event: string; properties: TrackProperties }> = []
let sessionStartedAt = Date.now()
let encounters = 0
let catches = 0

function storage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function isTestEnvironment(): boolean {
  return import.meta.env.MODE === 'test'
}

function warnDev(message: string): void {
  if (import.meta.env.DEV) console.warn(message)
}

/** Usage data is on until the player turns it off in Settings. */
export function isAnalyticsEnabled(): boolean {
  try {
    return storage()?.getItem(ENABLED_KEY) !== 'off'
  } catch {
    return true
  }
}

function persistEnabled(enabled: boolean): void {
  try {
    storage()?.setItem(ENABLED_KEY, enabled ? 'on' : 'off')
  } catch {
    // Private mode without storage: fall back to the session default.
  }
}

function routePath(): string {
  const raw = window.location.hash.replace(/^#/, '')
  return raw === '' ? '/' : raw
}

function endSession(): void {
  if (!client) return
  client.capture('session_end', {
    duration_seconds: Math.round((Date.now() - sessionStartedAt) / 1000),
    encounters,
    catches,
  })
}

/** Loads the provider after the first paint, then flushes early events. */
export function startTelemetry(): void {
  if (isTestEnvironment() || !isAnalyticsEnabled() || client || loading) return

  loading = import('posthog-js')
    .then(({ default: posthog }) => {
      const key = import.meta.env.VITE_POSTHOG_KEY
      const host = import.meta.env.VITE_POSTHOG_HOST
      if (!key || !host) {
        warnDev(
          'PostHog is missing VITE_POSTHOG_KEY or VITE_POSTHOG_HOST; nothing is sent.',
        )
        return
      }

      posthog.init(key, {
        api_host: host,
        autocapture: false,
        capture_pageview: false,
        disable_session_recording: true,
        disable_surveys: true,
        persistence: 'localStorage',
        person_profiles: 'identified_only',
      })

      client = posthog
      sessionStartedAt = Date.now()
      window.addEventListener('pagehide', endSession)

      const pending = queue
      queue = []
      for (const item of pending) client.capture(item.event, item.properties)
      track('visit', { route: routePath() })
    })
    .catch(() => {
      warnDev('PostHog failed to load; nothing is sent.')
    })
    .finally(() => {
      loading = null
    })
}

/** Records one of the agreed moments. Unknown shapes are dropped silently. */
export function track(event: string, properties: TrackProperties = {}): void {
  if (event === 'encounter_started') encounters += 1
  if (event === 'catch') catches += 1

  if (isTestEnvironment() || !isAnalyticsEnabled()) return

  const payload: TrackProperties = {}
  for (const [key, value] of Object.entries(properties)) {
    if (value !== undefined) payload[key] = value
  }

  if (!client) {
    if (queue.length < MAX_QUEUED) queue.push({ event, properties: payload })
    return
  }
  client.capture(event, payload)
}

/** Render failures are a bug report, never an engagement metric. */
export function trackException(error: unknown, properties: TrackProperties = {}): void {
  if (isTestEnvironment() || !isAnalyticsEnabled() || !client) return
  client.captureException(error, properties)
}

/**
 * Settings switch. Turning off opts out and mints a new id for next time; it
 * sends nothing, because "off" means silence. Turning on reports the decision.
 */
export function setAnalyticsEnabled(enabled: boolean): void {
  persistEnabled(enabled)
  if (isTestEnvironment()) return

  if (!enabled) {
    const active = client
    client = null
    queue = []
    if (!active) return
    active.opt_out_capturing()
    active.reset(true)
    return
  }

  if (!client) {
    startTelemetry()
    return
  }
  client.reset()
  client.opt_in_capturing()
  track('analytics_toggled', { enabled: true })
}
