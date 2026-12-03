import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react'
import { PixelButton } from '@/components/PixelButton'
import { EncounterActionButton } from '@/components/encounter/EncounterActionButton'
import { spellingCopy, spellingImageTimeoutMs } from '@/data/educationConfig'
import {
  pickSpellingHintIndices,
  rollSpellingHintRatio,
  spellingHintRevealCount,
} from '@/game/education/spellingHint'
import type { EducationQuestion } from '@/game/education/questionTypes'
import { getDefaultRng } from '@/utils/rng'

export type QuestionFeedback = {
  ok: boolean
  message: string
}

type QuestionBodyProps = {
  question: EducationQuestion
  feedback: QuestionFeedback | null
  onSubmit: (raw: string) => void
  onImageError?: () => void
}

const MAX_DIGITS = 6
const CHOICE_LABELS = ['A', 'B', 'C'] as const

type ImageStatus = 'loading' | 'ready' | 'error'

function FeedbackLine({ feedback }: { feedback: QuestionFeedback }) {
  return (
    <p
      aria-live="polite"
      className={
        feedback.ok
          ? 'font-[family-name:var(--font-body)] text-[16px] font-semibold leading-[1.5] text-secondary'
          : 'font-[family-name:var(--font-body)] text-[16px] font-semibold leading-[1.5] text-destructive'
      }
    >
      {feedback.message}
    </p>
  )
}

/**
 * Shared presentational question body: numeric input, three-choice bank, or
 * picture spelling. Validation and capture rules stay in `answerValidator`;
 * this component only reports the raw answer.
 */
export function QuestionBody({
  question,
  feedback,
  onSubmit,
  onImageError,
}: QuestionBodyProps) {
  const [answer, setAnswer] = useState('')
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const submittedRef = useRef(false)
  const [imageStatus, setImageStatus] = useState<ImageStatus>(() =>
    question.category === 'spelling' ? 'loading' : 'ready',
  )
  const [hintIndices, setHintIndices] = useState<number[] | null>(null)
  const imageErrorCalledRef = useRef(false)

  const spellingImageKey = question.category === 'spelling' ? question.imageUrl : ''

  useEffect(() => {
    if (question.category !== 'spelling' || imageStatus !== 'loading') return

    const timer = window.setTimeout(() => {
      setImageStatus('error')
      if (!imageErrorCalledRef.current) {
        imageErrorCalledRef.current = true
        onImageError?.()
      }
    }, spellingImageTimeoutMs)

    return () => clearTimeout(timer)
  }, [question.category, spellingImageKey, imageStatus, onImageError])

  useEffect(() => {
    submittedRef.current = false
    setSubmitted(false)
    setAnswer('')
    setSelectedChoice(null)
  }, [question.factKey])

  const locked = feedback !== null || submitted

  function commitSubmit(raw: string) {
    if (submittedRef.current) return
    submittedRef.current = true
    setSubmitted(true)
    onSubmit(raw)
  }

  if (question.category === 'science' || question.category === 'world') {
    return (
      <div className="flex w-full flex-col gap-4">
        <p className="font-[family-name:var(--font-body)] text-[18px] font-normal leading-[1.4] text-text">
          {question.prompt}
        </p>
        <div className="flex w-full flex-col gap-2" role="group" aria-label="Answer choices">
          {question.options.map((option, index) => {
            const selected = selectedChoice === index
            const correct = feedback !== null && question.correctOption === index
            return (
              <button
                key={option}
                type="button"
                aria-pressed={selected}
                disabled={locked}
                onClick={() => {
                  if (locked) return
                  setSelectedChoice(index)
                  commitSubmit(String(index))
                }}
                className={[
                  'touch-target flex w-full items-start gap-3 rounded-md border-2 px-3 py-3 text-left',
                  'font-[family-name:var(--font-body)] text-[16px] leading-[1.4]',
                  'disabled:cursor-not-allowed',
                  correct
                    ? 'border-secondary bg-secondary/10 text-text'
                    : selected
                      ? 'border-accent bg-surface text-text'
                      : 'border-text bg-surface text-text',
                ].join(' ')}
              >
                <span
                  aria-hidden="true"
                  className="font-[family-name:var(--font-numeral)] text-[14px] leading-[1.4] text-muted"
                >
                  {CHOICE_LABELS[index]}
                </span>
                <span className="min-w-0 flex-1">{option}</span>
              </button>
            )
          })}
        </div>
        {feedback ? <FeedbackLine feedback={feedback} /> : null}
        {feedback && question.explanation ? (
          <p className="border-l-2 border-accent pl-3 font-[family-name:var(--font-body)] text-[14px] leading-[1.4] text-text">
            {question.explanation}
          </p>
        ) : null}
      </div>
    )
  }

  if (question.category === 'spelling') {
    const wordLength = question.word.length
    const canSubmit = !locked && imageStatus === 'ready' && answer.trim().length > 0
    const hintUsed = hintIndices !== null
    const canHint = imageStatus === 'ready' && !locked && !hintUsed

    function handleSpellingChange(event: ChangeEvent<HTMLInputElement>) {
      const filtered = event.target.value
        .toLowerCase()
        .replace(/[^a-z]/g, '')
        .slice(0, wordLength)
      setAnswer(filtered)
    }

    function handleSubmit() {
      if (!canSubmit) return
      commitSubmit(answer)
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      if (event.key === 'Enter') {
        event.preventDefault()
        handleSubmit()
      }
    }

    function handleImageLoad() {
      setImageStatus('ready')
    }

    function handleImageError() {
      setImageStatus('error')
      if (!imageErrorCalledRef.current) {
        imageErrorCalledRef.current = true
        onImageError?.()
      }
    }

    function handleHint() {
      if (!canHint) return
      const rng = getDefaultRng()
      const ratio = rollSpellingHintRatio(rng)
      const count = spellingHintRevealCount(wordLength, ratio)
      const indices = pickSpellingHintIndices(wordLength, count, rng)
      setHintIndices(indices)
    }

    const blankCells = Array.from({ length: wordLength }, (_, i) => {
      const typed = answer[i]
      if (typed) return typed.toUpperCase()
      if (hintIndices?.includes(i)) {
        return question.word[i]!.toUpperCase()
      }
      return '_'
    })
    const blanksDisplay = blankCells.join(' ')
    const attribution =
      imageStatus === 'ready'
        ? spellingCopy.attribution.replace('{name}', question.photographer)
        : null

    return (
      <>
        <p className="font-[family-name:var(--font-body)] text-[18px] font-normal leading-[1.4] text-text">
          {question.prompt}
        </p>

        <div className="flex w-full flex-col items-center gap-3">
          <img
            src={question.imageUrl}
            alt="Spelling picture"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className="max-h-40 w-full max-w-xs object-cover"
          />
          {imageStatus === 'loading' ? (
            <p className="font-[family-name:var(--font-body)] text-[14px] text-muted">
              {spellingCopy.loading}
            </p>
          ) : null}
          {attribution ? (
            <p className="font-[family-name:var(--font-label)] text-[12px] text-muted">
              {question.pexelsUrl ? (
                <a href={question.pexelsUrl} target="_blank" rel="noopener noreferrer">
                  {attribution}
                </a>
              ) : (
                attribution
              )}
            </p>
          ) : null}
        </div>

        <p
          data-testid="spelling-blanks"
          className="font-[family-name:var(--font-numeral)] text-[24px] tracking-[0.2em] text-text"
          aria-hidden
        >
          {blanksDisplay}
        </p>

        <div className="flex w-full flex-col gap-6">
          <div className="flex w-full flex-col gap-2 text-left">
            <label
              htmlFor="edu-answer"
              className="font-[family-name:var(--font-label)] text-[14px] font-normal leading-[1.4] text-muted"
            >
              Your answer
            </label>
            <input
              id="edu-answer"
              type="text"
              inputMode="text"
              autoComplete="off"
              enterKeyHint="done"
              value={answer}
              onChange={handleSpellingChange}
              onKeyDown={handleKeyDown}
              disabled={locked}
              className="min-h-12 w-full rounded-md border-2 border-text bg-surface px-3 py-3 font-[family-name:var(--font-body)] text-[16px] font-normal leading-[1.5] text-text"
            />
          </div>

          <div className="flex w-full flex-col gap-3">
            <PixelButton
              type="button"
              variant="secondary"
              className="w-full"
              disabled={!canHint}
              onClick={handleHint}
            >
              {spellingCopy.hint}
            </PixelButton>

            <PixelButton
              type="button"
              variant="primary"
              className="w-full"
              disabled={!canSubmit}
              onClick={handleSubmit}
            >
              Submit Answer
            </PixelButton>
          </div>

          {feedback ? <FeedbackLine feedback={feedback} /> : null}
        </div>
      </>
    )
  }

  const canSubmit = !locked && answer.trim().length > 0

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setAnswer(event.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS))
  }

  function handleSubmit() {
    if (!canSubmit) return
    commitSubmit(answer)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleSubmit()
    }
  }

  return (
    <>
      <p className="font-[family-name:var(--font-numeral)] text-[24px] font-normal leading-[1.2] tracking-[0.06em] text-text min-[360px]:text-[28px]">
        {question.prompt}
      </p>

      <div className="flex w-full flex-col gap-6">
        <div className="flex w-full flex-col gap-2 text-left">
          <label
            htmlFor="edu-answer"
            className="font-[family-name:var(--font-label)] text-[14px] font-normal leading-[1.4] text-muted"
          >
            Your answer
          </label>
          <input
            id="edu-answer"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            enterKeyHint="done"
            value={answer}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={locked}
            className="min-h-12 w-full rounded-md border-2 border-text bg-surface px-3 py-3 font-[family-name:var(--font-body)] text-[16px] font-normal leading-[1.5] text-text"
          />
        </div>

        <EncounterActionButton
          variant="primary"
          className="w-full"
          disabled={!canSubmit}
          onActivate={handleSubmit}
        >
          Submit Answer
        </EncounterActionButton>

        {feedback ? <FeedbackLine feedback={feedback} /> : null}
      </div>
    </>
  )
}
