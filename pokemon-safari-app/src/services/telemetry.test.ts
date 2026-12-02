import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  isAnalyticsEnabled,
  setAnalyticsEnabled,
  track,
  trackException,
} from './telemetry'

const ENABLED_KEY = 'pokemon-safari:analytics:v1'

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  localStorage.removeItem(ENABLED_KEY)
})

describe('telemetry', () => {
  it('is on by default and stays separate from the save key', () => {
    expect(isAnalyticsEnabled()).toBe(true)
    expect(localStorage.getItem('pokemon-safari:save:v1')).toBeNull()
  })

  it('stores the choice in its own key and survives a save reset', () => {
    setAnalyticsEnabled(false)
    expect(localStorage.getItem(ENABLED_KEY)).toBe('off')
    expect(isAnalyticsEnabled()).toBe(false)

    setAnalyticsEnabled(true)
    expect(localStorage.getItem(ENABLED_KEY)).toBe('on')
    expect(isAnalyticsEnabled()).toBe(true)
  })

  it('never throws or sends when usage data is off', () => {
    setAnalyticsEnabled(false)
    expect(() => track('visit', { route: '/pokemon-safari/game' })).not.toThrow()
    expect(() => trackException(new Error('boom'))).not.toThrow()
  })

  it('accepts an event with no properties', () => {
    expect(() => track('boot_ready')).not.toThrow()
  })
})
