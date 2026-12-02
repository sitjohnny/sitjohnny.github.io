import { useNavigate } from 'react-router-dom'
import { PixelButton } from '@/components/PixelButton'
import { ScreenTitle } from '@/components/ScreenTitle'
import { privacyCopy } from '@/data/privacyCopy'

const SECTION_HEADING_CLASS =
  'mb-2 font-[family-name:var(--font-display)] text-[16px] font-bold leading-[1.2] tracking-[0.02em] text-text'

const CARD_CLASS = 'rounded-md border-2 border-text bg-surface px-3 py-3'

const BODY_CLASS =
  'font-[family-name:var(--font-body)] text-[16px] font-normal leading-[1.5] text-text'

const LIST_CLASS = `${BODY_CLASS} flex list-disc flex-col gap-2 pl-5`

/** In-app disclosure for the usage counts; linked from Settings (ADR 0006). */
export function PrivacyScreen() {
  const navigate = useNavigate()

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <header className="shrink-0 bg-dominant px-4 pb-3 pt-[max(8px,env(safe-area-inset-top))]">
        <ScreenTitle>{privacyCopy.heading}</ScreenTitle>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-[max(48px,env(safe-area-inset-bottom))]">
        <p className={BODY_CLASS}>{privacyCopy.intro}</p>

        <section>
          <h2 className={SECTION_HEADING_CLASS}>{privacyCopy.countedHeading}</h2>
          <div className={CARD_CLASS}>
            <ul className={LIST_CLASS}>
              {privacyCopy.counted.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h2 className={SECTION_HEADING_CLASS}>{privacyCopy.neverHeading}</h2>
          <div className={CARD_CLASS}>
            <ul className={LIST_CLASS}>
              {privacyCopy.never.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h2 className={SECTION_HEADING_CLASS}>{privacyCopy.offHeading}</h2>
          <p className={BODY_CLASS}>{privacyCopy.off}</p>
        </section>

        <div className="mt-auto flex justify-center pt-2">
          <PixelButton variant="secondary" onClick={() => navigate('/settings')}>
            {privacyCopy.back}
          </PixelButton>
        </div>
      </div>
    </section>
  )
}
