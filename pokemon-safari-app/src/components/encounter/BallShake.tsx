import { useEffect, useState, type CSSProperties } from 'react'
import { captureCopy } from '@/data/educationConfig'
import { encounterTimingMs } from '@/data/rates'
import { primaryTypeColor, typeLabel } from '@/data/typeColors'
import { prefersReducedMotion } from '@/hooks/useMapCamera'
import type { PokemonDto } from '@/types/pokemon'
import ballClosed from '@/assets/encounter/ball-closed.png'
import ballMidOpen from '@/assets/encounter/ball-mid-open.png'
import ballFullOpen from '@/assets/encounter/ball-full-open.png'

type BallShakeProps = {
  pokemon: PokemonDto
  caught: boolean
  /** Wrong education answers always get a single shake. Defaults to true. */
  educationCorrect?: boolean
  /** Throw this shake belongs to (1-based) — shown on the sheet. */
  throwNumber?: number
  /** Throws allowed this encounter, for "Throw n of max". */
  maxThrows?: number
  onComplete: () => void
}

type Phase = 'shaking' | 'resolve-caught' | 'resolve-mid-open' | 'resolve-full-open'

const SPARKLES = [0, 1, 2, 3] as const
const PIPS = [0, 1, 2] as const

/**
 * Catch always gets 3 shakes; escape randomizes 1–3 for flavor suspense.
 * Wrong education answers always shake once.
 */
export function shakeCountFor(caught: boolean, educationCorrect = true): 1 | 2 | 3 {
  if (!educationCorrect) return 1
  if (caught) return 3
  return (Math.floor(Math.random() * 3) + 1) as 1 | 2 | 3
}

function spriteFor(phase: Phase): string {
  if (phase === 'resolve-mid-open') return ballMidOpen
  if (phase === 'resolve-full-open') return ballFullOpen
  return ballClosed
}

/**
 * Flavor shakes to a pre-resolved caught flag (D-30 / D-31). Never rolls capture.
 * Fail ending opens the ball (mid → full hold) before onComplete → fail beat.
 *
 * The throw gets its own clearing: the Pokémon's type tints the whole surface and
 * the ball sways left/right on its base, alternating direction each shake, before
 * the caught burst. The paper sheet keeps the throw count and one pip per shake.
 */
export function BallShake({
  pokemon,
  caught,
  educationCorrect = true,
  throwNumber = 1,
  maxThrows = 3,
  onComplete,
}: BallShakeProps) {
  const reducedMotion = prefersReducedMotion()
  const [shakes] = useState(() => shakeCountFor(caught, educationCorrect))
  const [phase, setPhase] = useState<Phase>('shaking')
  /** While shaking (and not reduced), true only during each `shakeOnce` window. */
  const [rocking, setRocking] = useState(() => !reducedMotion)
  /** Alternate rock direction each shake: ltr = left→right, rtl = right→left. */
  const [rockDir, setRockDir] = useState<'ltr' | 'rtl'>('ltr')
  /** Shakes finished so far — drives the pips. */
  const [shakesDone, setShakesDone] = useState(0)

  useEffect(() => {
    setPhase('shaking')
    setRockDir('ltr')
    setShakesDone(0)
    let cancelled = false
    const timers: number[] = []

    const once = reducedMotion
      ? encounterTimingMs.reducedShakeOnce
      : encounterTimingMs.shakeOnce
    const gap = reducedMotion
      ? encounterTimingMs.reducedShakeGap
      : encounterTimingMs.shakeGap

    const schedule = (delay: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn()
      }, delay)
      timers.push(id)
    }

    const beginResolve = () => {
      setRocking(false)
      if (caught) {
        setPhase('resolve-caught')
        schedule(
          reducedMotion
            ? encounterTimingMs.reducedShakeResolve
            : encounterTimingMs.shakeResolve,
          onComplete,
        )
        return
      }
      if (reducedMotion) {
        setPhase('resolve-full-open')
        schedule(encounterTimingMs.reducedShakeResolve, onComplete)
        return
      }
      setPhase('resolve-mid-open')
      schedule(encounterTimingMs.shakeOpen, () => {
        setPhase('resolve-full-open')
        schedule(encounterTimingMs.shakeEscapeHold, onComplete)
      })
    }

    // Distinct sways with neutral gaps: sway for `once`, idle `gap`, repeat.
    // Direction flips each cycle so consecutive sways mirror (L→R, R→L, …).
    let remaining = shakes
    let nextDir: 'ltr' | 'rtl' = 'ltr'
    const runShakeCycle = () => {
      if (reducedMotion) {
        setRocking(false)
        schedule(once, () => {
          remaining -= 1
          setShakesDone((done) => done + 1)
          if (remaining <= 0) beginResolve()
          else schedule(gap, runShakeCycle)
        })
        return
      }
      setRockDir(nextDir)
      setRocking(true)
      schedule(once, () => {
        setRocking(false)
        remaining -= 1
        setShakesDone((done) => done + 1)
        if (remaining <= 0) {
          beginResolve()
          return
        }
        nextDir = nextDir === 'ltr' ? 'rtl' : 'ltr'
        schedule(gap, runShakeCycle)
      })
    }
    runShakeCycle()

    return () => {
      cancelled = true
      for (const id of timers) window.clearTimeout(id)
    }
  }, [caught, onComplete, reducedMotion, shakes])

  const onceMs = reducedMotion
    ? encounterTimingMs.reducedShakeOnce
    : encounterTimingMs.shakeOnce
  const throwLabel = captureCopy.throwOf
    .replace('{n}', String(throwNumber))
    .replace('{max}', String(maxThrows))
  const primaryType = pokemon.types[0]
  const slotClasses = [
    'encounter-throw-ball-slot',
    rocking ? 'ball-rock' : '',
    rocking && rockDir === 'rtl' ? 'ball-rock--rtl' : '',
    rocking && shakesDone === 0 ? 'ball-rock--warm' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className="encounter-scene encounter-throw flex w-full flex-col"
      data-phase={phase}
      style={{ '--stage-color': primaryTypeColor(pokemon.types) } as CSSProperties}
    >
      <div className="encounter-clearing">
        <span className="encounter-throw-flash" aria-hidden="true" />
        <div className="encounter-clearing-pool" aria-hidden="true" />
        <div
          aria-hidden="true"
          className={slotClasses}
          data-shakes={shakes}
          data-caught={caught ? 'true' : 'false'}
          data-ending={caught ? 'caught' : 'broke-free'}
          data-phase={phase}
          data-rock-dir={rocking ? rockDir : undefined}
          style={
            rocking
              ? { animationDuration: `${onceMs}ms`, animationIterationCount: 1 }
              : undefined
          }
        >
          <span className="encounter-throw-ring" aria-hidden="true" />
          <img
            src={spriteFor(phase)}
            alt=""
            draggable={false}
            className="encounter-throw-ball"
          />
          <span className="encounter-throw-puff" aria-hidden="true" />
          {phase === 'resolve-caught'
            ? SPARKLES.map((i) => (
                <span
                  key={i}
                  data-sparkle={i}
                  className={['ball-sparkle', reducedMotion ? 'ball-sparkle--static' : '']
                    .filter(Boolean)
                    .join(' ')}
                />
              ))
            : null}
        </div>
        <p className="encounter-throw-name">{pokemon.name}</p>
        {primaryType ? (
          <span className="encounter-throw-badge">{typeLabel(primaryType)}</span>
        ) : null}
      </div>
      <div className="encounter-sheet">
        <div className="encounter-throw-head">
          <p className="encounter-throw-label">{throwLabel}</p>
          <div className="encounter-throw-pips" aria-hidden="true">
            {PIPS.map((i) => (
              <span
                key={i}
                className="throw-pip"
                data-filled={i < shakesDone ? 'true' : 'false'}
              />
            ))}
          </div>
        </div>
        <p className="encounter-throw-line">{captureCopy.wobbleLine}</p>
        <p aria-live="polite" className="sr-only">
          {caught ? 'Caught' : 'Broke free'}
        </p>
      </div>
    </div>
  )
}
