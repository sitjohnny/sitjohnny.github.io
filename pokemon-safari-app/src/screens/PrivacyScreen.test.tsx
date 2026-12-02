import { MemoryRouter } from 'react-router-dom'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { privacyCopy } from '@/data/privacyCopy'
import { PrivacyScreen } from './PrivacyScreen'

afterEach(() => {
  cleanup()
})

describe('PrivacyScreen', () => {
  it('shows what is counted, what is never sent, and how to turn it off', () => {
    render(
      <MemoryRouter>
        <PrivacyScreen />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: privacyCopy.countedHeading }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: privacyCopy.neverHeading }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: privacyCopy.offHeading }),
    ).toBeInTheDocument()
    expect(screen.getByText(privacyCopy.never[0])).toBeInTheDocument()
  })
})
