// Helpers for conventions (sealog-server lib/conventions.js): patterns
// that IDs and other values are checked against, and the sequences new cruise
// IDs are suggested from. They only ever warn.

import { CRUISE_ID_PLACEHOLDER, CRUISE_ID_REGEX } from './client_settings'

// The convention for new cruises, which is always there, and this client's own
// settings for it (.env), used until an admin sets one
export const RECORD_CONVENTIONS = {
  cruise_id: { pattern: CRUISE_ID_REGEX, example: CRUISE_ID_PLACEHOLDER }
}

// The pattern as a RegExp, or null if it's empty or not a valid one
export const parsePattern = (pattern) => {
  try {
    return pattern ? new RegExp(pattern) : null
  } catch (err) {
    return null
  }
}

// The example itself, when it's written like a placeholder: 'i.e. CS2001'
export const bareExample = (example) => (example || '').replace(/^\s*(i\.?e\.?|e\.?g\.?)[\s:,]+/i, '')

// The warning for a value that doesn't match the convention's pattern (what:
// 'ID' or 'value'), or undefined
export const conventionWarning = (convention, value, what = 'value') => {
  const pattern = convention && parsePattern(convention.pattern)
  if (!value || !pattern || pattern.test(value)) {
    return undefined
  }

  const { hint, example } = convention
  const advice = [hint && hint.replace(/[.\s]+$/, ''), example && `e.g. ${bareExample(example)}`].filter(Boolean).join(', ')
  return advice ? `Non-standard ${what}. ${advice[0].toUpperCase()}${advice.slice(1)}` : `Non-standard ${what}`
}

const isSet = (convention) => Boolean(convention && (convention.pattern || convention.example || convention.hint || convention.sequence))

// What applies to new cruise IDs (name): the server's convention,
// or this client's settings (local: true) while nothing is set there
export const recordConvention = (conventions, name) => {
  const convention = conventions.find((item) => item.name === name)
  if (isSet(convention)) {
    return convention
  }

  const { pattern, example } = RECORD_CONVENTIONS[name]
  return { ...convention, name, sequence: '', hint: '', pattern: pattern ? pattern.source : '', example: example || '', local: true }
}

// The patterns event options can be checked against: all but the one for new
// lowerings, which the server always has but this client doesn't use
export const optionConventions = (conventions) => conventions.filter((item) => item.name !== 'lowering_id')

// Whether new cruises can take their IDs from the sequence, as the server
// checks it
export const canNumber = ({ scope, format }) => scope === 'global' && !/\{(cruise|lowering)_id\}/.test(format)
