import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ASSET_CREDITS } from '@/data/credits'
import { mathSettingsCopy, subjectCopy } from '@/data/educationConfig'
import { privacyCopy } from '@/data/privacyCopy'
import { isAnalyticsEnabled, setAnalyticsEnabled } from '@/services/telemetry'
import { clearAdaptiveStats } from '@/game/education/adaptiveStore'
import {
  clearMathEducationSettings,
  defaultMathEducationSettings,
  loadMathEducationSettings,
  persistMathEducationSettings,
  type MathEducationSettings,
} from '@/game/education/mathSettings'
import { PixelButton } from '@/components/PixelButton'
import { ScreenTitle } from '@/components/ScreenTitle'
import { clearSave } from '@/services/save'
import { cancelPendingSaveFlush } from '@/services/saveFlush'
import { useEncounterStore } from '@/store/encounterStore'
import { useDexStore } from '@/store/dexStore'
import { useExploreStore } from '@/store/exploreStore'
import {
  resetProgressStoreForTests,
  useProgressStore,
} from '@/store/progressStore'
import type { EducationSettingsSave } from '@/types/save'

const OPERATOR_KEYS = ['addition', 'subtraction', 'multiplication', 'division'] as const

const LEVEL_KEYS = [1, 2, 3, 4, 5, 6] as const

function countEnabledOperators(settings: MathEducationSettings): number {
  return OPERATOR_KEYS.filter((key) => settings.operators[key]).length
}

function countEnabledLevels(settings: MathEducationSettings): number {
  return LEVEL_KEYS.filter((level) => settings.levels[level]).length
}

function allLevelsEnabled(settings: MathEducationSettings): boolean {
  return LEVEL_KEYS.every((level) => settings.levels[level])
}

/** Wipe player progress keys and session stores, then reload. Keeps poke-cache. */
export function eraseProgress(): void {
  cancelPendingSaveFlush()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
  useExploreStore.getState().reset()
  useEncounterStore.getState().reset()
  clearSave()
  resetProgressStoreForTests()
  clearAdaptiveStats()
  clearMathEducationSettings()
  window.location.reload()
}

const SECTION_HEADING_CLASS =
  'mb-2 font-[family-name:var(--font-display)] text-[16px] font-bold leading-[1.2] tracking-[0.02em] text-text'

/** Paper card: settings are a sheet of rows, not a stack of framed blocks. */
const CARD_CLASS = 'rounded-md border-2 border-text bg-surface px-3'

const ROW_CLASS =
  'flex min-h-12 cursor-pointer gap-3 py-3 font-[family-name:var(--font-body)] text-[16px] leading-[1.5] text-text'

export function SettingsScreen() {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [math, setMath] = useState(loadMathEducationSettings)
  const [analyticsOn, setAnalyticsOn] = useState(isAnalyticsEnabled)
  const settings = useProgressStore((state) => state.settings)
  const setSettings = useProgressStore((state) => state.setSettings)

  function updateSettings(next: EducationSettingsSave) {
    setSettings(next)
  }

  function toggleSubject(subject: 'science' | 'world', enabled: boolean) {
    updateSettings({
      ...settings,
      subjects: { ...settings.subjects, [subject]: enabled },
    })
  }

  function changeQuestionLevel(level: EducationSettingsSave['questionLevel']) {
    updateSettings({ ...settings, questionLevel: level })
  }

  function updateMath(next: MathEducationSettings) {
    if (!persistMathEducationSettings(next)) return
    setMath(next)
  }

  function onAnalyticsToggle(next: boolean) {
    setAnalyticsEnabled(next)
    setAnalyticsOn(next)
  }

  function toggleOperator(key: (typeof OPERATOR_KEYS)[number]) {
    if (math.operators[key] && countEnabledOperators(math) === 1) return
    const next = structuredClone(math)
    next.operators[key] = !math.operators[key]
    updateMath(next)
  }

  function toggleLevel(level: (typeof LEVEL_KEYS)[number]) {
    if (math.levels[level] && countEnabledLevels(math) === 1) return
    const next = structuredClone(math)
    next.levels[level] = !math.levels[level]
    updateMath(next)
  }

  function toggleAllLevels(checked: boolean) {
    const next = structuredClone(math)
    if (checked) {
      for (const level of LEVEL_KEYS) next.levels[level] = true
    } else {
      const defaults = defaultMathEducationSettings().levels
      for (const level of LEVEL_KEYS) next.levels[level] = defaults[level]
    }
    updateMath(next)
  }

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <header className="shrink-0 bg-dominant px-4 pb-3 pt-[max(8px,env(safe-area-inset-top))]">
        <ScreenTitle>Settings</ScreenTitle>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-[max(48px,env(safe-area-inset-bottom))]">
        <fieldset className="flex flex-col border-0 p-0">
          <legend className={SECTION_HEADING_CLASS}>
            {mathSettingsCopy.operatorsHeading}
          </legend>
          <div className={CARD_CLASS}>
            <ul className="divide-y divide-text/10">
              {OPERATOR_KEYS.map((key) => {
                const label = mathSettingsCopy.operators[key]
                const checked = math.operators[key]
                const disabled = checked && countEnabledOperators(math) === 1
                return (
                  <li key={key}>
                    <label className={`${ROW_CLASS} items-center`}>
                      <input
                        type="checkbox"
                        className="size-5 shrink-0 accent-primary"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleOperator(key)}
                      />
                      {label}
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        </fieldset>

        <fieldset className="flex flex-col border-0 p-0">
          <legend className={SECTION_HEADING_CLASS}>
            {mathSettingsCopy.levelsHeading}
          </legend>
          <div className={CARD_CLASS}>
            <label className={`${ROW_CLASS} items-center border-b border-text/10`}>
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-primary"
                checked={allLevelsEnabled(math)}
                onChange={(e) => toggleAllLevels(e.target.checked)}
              />
              {mathSettingsCopy.allLevels}
            </label>
            <ul className="divide-y divide-text/10">
              {LEVEL_KEYS.map((level) => {
                const { label, description } = mathSettingsCopy.levels[level]
                const checked = math.levels[level]
                const disabled = checked && countEnabledLevels(math) === 1
                return (
                  <li key={level}>
                    <label className={`${ROW_CLASS} items-start`}>
                      <input
                        type="checkbox"
                        className="mt-0.5 size-5 shrink-0 accent-primary"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleLevel(level)}
                      />
                      <span className="flex flex-col gap-0.5">
                        <span>{label}</span>
                        <span className="font-[family-name:var(--font-body)] text-[14px] leading-[1.4] text-muted">
                          {description}
                        </span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        </fieldset>

        <fieldset className="flex flex-col border-0 p-0">
          <legend className={SECTION_HEADING_CLASS}>{privacyCopy.heading}</legend>
          <div className={CARD_CLASS}>
            <label className={`${ROW_CLASS} items-center`}>
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-primary"
                checked={analyticsOn}
                onChange={(e) => onAnalyticsToggle(e.target.checked)}
              />
              {privacyCopy.share}
            </label>
            <p className="border-t border-text/10 py-3 font-[family-name:var(--font-body)] text-[14px] leading-[1.4] text-muted">
              {privacyCopy.settingsNote}
            </p>
          </div>
          <Link
            to="/privacy"
            className="mt-2 self-start font-[family-name:var(--font-body)] text-[16px] leading-[1.5] text-text underline"
          >
            {privacyCopy.more}
          </Link>
        </fieldset>

        <fieldset className="flex flex-col border-0 p-0">
          <legend className={SECTION_HEADING_CLASS}>{subjectCopy.heading}</legend>
          <div className={CARD_CLASS}>
            <ul className="divide-y divide-text/10">
              <li>
                <label className={`${ROW_CLASS} items-center`}>
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 accent-primary"
                    checked
                    disabled
                    readOnly
                  />
                  <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                    <span>{subjectCopy.math}</span>
                    <span className="font-[family-name:var(--font-label)] text-[13px] leading-[1.4] text-muted">
                      {subjectCopy.mathAlways}
                    </span>
                  </span>
                </label>
              </li>
              <li>
                <label className={`${ROW_CLASS} items-center`}>
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 accent-primary"
                    checked={settings.subjects.science}
                    onChange={(event) =>
                      toggleSubject('science', event.target.checked)
                    }
                  />
                  {subjectCopy.science}
                </label>
              </li>
              <li>
                <label className={`${ROW_CLASS} items-center`}>
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 accent-primary"
                    checked={settings.subjects.world}
                    onChange={(event) =>
                      toggleSubject('world', event.target.checked)
                    }
                  />
                  {subjectCopy.world}
                </label>
              </li>
            </ul>
          </div>
        </fieldset>

        <fieldset className="flex flex-col border-0 p-0">
          <legend className={SECTION_HEADING_CLASS}>
            {subjectCopy.levelHeading}
          </legend>
          <div className={CARD_CLASS}>
            <ul className="divide-y divide-text/10">
              {(['sprout', 'explorer'] as const).map((level) => {
                const { label, description } = subjectCopy.levels[level]
                return (
                  <li key={level}>
                    <label className={`${ROW_CLASS} items-start`}>
                      <input
                        type="radio"
                        name="question-level"
                        className="mt-0.5 size-5 shrink-0 accent-primary"
                        checked={settings.questionLevel === level}
                        onChange={() => changeQuestionLevel(level)}
                      />
                      <span className="flex flex-col gap-0.5">
                        <span>{label}</span>
                        <span className="font-[family-name:var(--font-body)] text-[14px] leading-[1.4] text-muted">
                          {description}
                        </span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        </fieldset>

        <details className="rounded-md border-2 border-text bg-surface px-3 py-2">
          <summary className={SECTION_HEADING_CLASS + ' cursor-pointer'}>
            {subjectCopy.creditsHeading}
          </summary>
          <ul className="mt-2 flex flex-col gap-2 pb-1">
            {ASSET_CREDITS.map((credit) => (
              <li
                key={credit.asset}
                className="font-[family-name:var(--font-body)] text-[13px] leading-[1.4] text-text"
              >
                <span className="font-semibold">{credit.asset}</span> — {credit.artist}.{' '}
                {credit.terms}.
                {credit.sourceUrl ? (
                  <>
                    {' '}
                    <a
                      href={credit.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      Source
                    </a>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        </details>

        <div className="mt-auto flex justify-center pt-2">
          <PixelButton variant="destructive" onClick={() => setConfirmOpen(true)}>
            Reset Save
          </PixelButton>
        </div>
      </div>

      {confirmOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-save-title"
          className="fixed inset-x-4 top-1/3 z-20 mx-auto max-w-sm rounded-md border-2 border-text bg-surface p-5 shadow-[4px_4px_0_rgba(26,51,36,0.32)]"
        >
          <h2
            id="reset-save-title"
            className="font-[family-name:var(--font-display)] text-[22px] font-bold leading-[1.2] tracking-[0.02em] text-text"
          >
            Reset Save
          </h2>
          <p className="mt-3 font-[family-name:var(--font-body)] text-[16px] leading-[1.5] text-text">
            Erase your Safari progress on this device? This cannot be undone.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <PixelButton variant="secondary" onClick={() => setConfirmOpen(false)}>
              Keep Progress
            </PixelButton>
            <PixelButton variant="destructive" onClick={eraseProgress}>
              Erase Progress
            </PixelButton>
          </div>
        </div>
      ) : null}
    </section>
  )
}
