import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QuestionBody } from '@/components/questions/QuestionBody'
import type {
  BankEducationQuestion,
  MathEducationQuestion,
} from '@/game/education/questionTypes'

function bankQuestion(
  category: 'science' | 'world' = 'science',
): BankEducationQuestion {
  return {
    category,
    factKey: 'bank:forest-1',
    prompt: 'Which part of a plant makes food?',
    subject: category,
    band: 'sprout',
    topic: 'plants',
    options: ['Roots', 'Leaves', 'Bark'],
    correctOption: 1,
    expected: 'Leaves',
    explanation: 'Leaves use sunlight to make food for the plant.',
    recapLine: 'Leaves',
  }
}

const mathQuestion: MathEducationQuestion = {
  category: 'multiplication',
  prompt: 'What is 7 × 8?',
  factKey: '7x8',
  a: 7,
  b: 8,
  expected: 56,
  recapLine: '7 × 8 = 56',
}

afterEach(cleanup)

describe('QuestionBody bank choices', () => {
  it.each(['science', 'world'] as const)(
    'renders A/B/C choices for a %s question and submits the option index',
    async (category) => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(
        <QuestionBody
          question={bankQuestion(category)}
          feedback={null}
          onSubmit={onSubmit}
        />,
      )

      expect(screen.getByText('Which part of a plant makes food?')).toBeInTheDocument()
      expect(screen.getByText('A')).toBeInTheDocument()
      expect(screen.getByText('B')).toBeInTheDocument()
      expect(screen.getByText('C')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Roots/ })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Leaves/ })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Bark/ })).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: /Leaves/ }))
      expect(onSubmit).toHaveBeenCalledWith('1')
      expect(onSubmit).toHaveBeenCalledOnce()
    },
  )

  it('highlights the correct option and shows feedback plus explanation', async () => {
    const user = userEvent.setup()
    const question = bankQuestion()
    const { rerender } = render(
      <QuestionBody question={question} feedback={null} onSubmit={() => {}} />,
    )

    await user.click(screen.getByRole('button', { name: /Roots/ }))
    rerender(
      <QuestionBody
        question={question}
        feedback={{ ok: false, message: 'Not quite — try again!' }}
        onSubmit={() => {}}
      />,
    )

    const correct = screen.getByRole('button', { name: /Leaves/ })
    expect(correct.className).toContain('border-secondary')
    expect(correct).toBeDisabled()
    expect(screen.getByText('Not quite — try again!')).toBeInTheDocument()
    expect(
      screen.getByText('Leaves use sunlight to make food for the plant.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Roots/ })).toBeDisabled()
  })

  it('locks every choice once feedback is present', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <QuestionBody
        question={bankQuestion()}
        feedback={{ ok: true, message: 'A solid hit!' }}
        onSubmit={onSubmit}
      />,
    )

    for (const option of ['Roots', 'Leaves', 'Bark']) {
      expect(screen.getByRole('button', { name: new RegExp(option) })).toBeDisabled()
    }
    await user.click(screen.getByRole('button', { name: /Leaves/ }))
    expect(onSubmit).not.toHaveBeenCalled()
  })
})

describe('QuestionBody numeric input', () => {
  it('still submits a typed numeric answer', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <QuestionBody question={mathQuestion} feedback={null} onSubmit={onSubmit} />,
    )

    const input = screen.getByLabelText('Your answer')
    await user.type(input, '56')
    await user.click(screen.getByRole('button', { name: 'Submit Answer' }))
    expect(onSubmit).toHaveBeenCalledWith('56')
  })

  it('disables the numeric input and submit while feedback is shown', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <QuestionBody
        question={mathQuestion}
        feedback={{ ok: true, message: 'A solid hit!' }}
        onSubmit={onSubmit}
      />,
    )

    expect(screen.getByLabelText('Your answer')).toBeDisabled()
    const submit = screen.getByRole('button', { name: 'Submit Answer' })
    expect(submit).toBeDisabled()
    await user.click(submit)
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
