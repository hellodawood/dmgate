import { describe, it, expect } from 'vitest'
import {
  normalise,
  matchesKeyword,
  messageByteLength,
  fitsInMessage,
  pickVariant,
  parseVariants,
} from '../match'

describe('normalise', () => {
  it('lowercases', () => {
    expect(normalise('SENDIT')).toBe('sendit')
    expect(normalise('SeNdIt')).toBe('sendit')
  })

  it('strips punctuation', () => {
    expect(normalise('sendit!!!')).toBe('sendit')
  })

  it('strips emoji', () => {
    expect(normalise('sendit 🔥🔥')).toBe('sendit')
  })

  it('drops mentions, so they are never mistaken for the keyword', () => {
    expect(normalise('@someuser sendit')).toBe('sendit')
  })

  it('collapses whitespace', () => {
    expect(normalise('  sendit   please  ')).toBe('sendit please')
  })

  it('survives empty and missing input rather than throwing mid-run', () => {
    expect(normalise('')).toBe('')
    expect(normalise(undefined as unknown as string)).toBe('')
  })
})

describe('matchesKeyword', () => {
  it('matches a bare keyword', () => {
    expect(matchesKeyword('sendit', 'sendit')).toBe(true)
  })

  it('matches inside a sentence', () => {
    expect(matchesKeyword('yo send me sendit please', 'sendit')).toBe(true)
  })

  it('matches regardless of case, punctuation and emoji', () => {
    expect(matchesKeyword('SENDIT!!!', 'sendit')).toBe(true)
    expect(matchesKeyword('Sendit 🔥', 'sendit')).toBe(true)
  })

  it('matches when the comment is a mention plus the keyword', () => {
    expect(matchesKeyword('@someone sendit', 'sendit')).toBe(true)
  })

  it('does NOT match a longer word containing it', () => {
    // The whole point of whole-word matching. An unsolicited DM is the thing
    // that actually gets accounts actioned, so a near-miss must not fire.
    expect(matchesKeyword('i senditover already', 'sendit')).toBe(false)
    expect(matchesKeyword('check my linkedin', 'link')).toBe(false)
    expect(matchesKeyword('i resumed my subscription', 'resume')).toBe(false)
  })

  it('does not match an absent keyword', () => {
    expect(matchesKeyword('great video', 'sendit')).toBe(false)
  })

  it('an empty keyword never matches anything', () => {
    // Otherwise a blank env var would DM every single commenter.
    expect(matchesKeyword('anything at all', '')).toBe(false)
    expect(matchesKeyword('anything at all', '   ')).toBe(false)
  })

  it('a keyword containing regex characters is treated as literal text', () => {
    expect(matchesKeyword('send me a+b', 'a+b')).toBe(true)
    expect(matchesKeyword('send me aaab', 'a+b')).toBe(false)
  })

  it('a keyword written with caps or punctuation still works', () => {
    expect(matchesKeyword('sendit', 'SENDIT!')).toBe(true)
  })
})

describe('message limits', () => {
  it('counts BYTES, not characters', () => {
    expect(messageByteLength('a')).toBe(1)
    expect(messageByteLength('🔥')).toBe(4)
  })

  it('rejects a message under 1000 chars but over 1000 bytes', () => {
    const emoji = '🔥'.repeat(251) // 1004 bytes, 502 chars
    expect(emoji.length).toBeLessThan(1000)
    expect(fitsInMessage(emoji)).toBe(false)
  })

  it('accepts exactly at the limit and rejects one past it', () => {
    expect(fitsInMessage('a'.repeat(1000))).toBe(true)
    expect(fitsInMessage('a'.repeat(1001))).toBe(false)
  })
})

describe('pickVariant', () => {
  const variants = ['one', 'two', 'three', 'four']

  it('always returns one of the variants', () => {
    for (const id of ['1', '999', '18110517946808891', 'abc']) {
      expect(variants).toContain(pickVariant(id, variants))
    }
  })

  it('is stable for the same id', () => {
    // Load-bearing: a retry must reuse the same reply, or a second different
    // reply gets posted under the same comment.
    expect(pickVariant('18110517946808891', variants)).toBe(
      pickVariant('18110517946808891', variants),
    )
  })

  it('spreads across variants rather than always picking one', () => {
    const seen = new Set(
      Array.from({ length: 200 }, (_, i) => pickVariant(`1811051794680${i}`, variants)),
    )
    expect(seen.size).toBeGreaterThan(1)
  })

  it('the salt gives a different pick, so DM and reply do not move in lockstep', () => {
    const a = Array.from({ length: 40 }, (_, i) => pickVariant(`id${i}`, variants, 1))
    const b = Array.from({ length: 40 }, (_, i) => pickVariant(`id${i}`, variants, 7))
    expect(a.join()).not.toBe(b.join())
  })

  it('handles a single variant', () => {
    expect(pickVariant('anything', ['only'])).toBe('only')
  })
})

describe('parseVariants', () => {
  it('splits on the pipe', () => {
    expect(parseVariants('a|b|c', 'x')).toEqual(['a', 'b', 'c'])
  })

  it('trims and drops blanks, so a trailing pipe cannot send an empty message', () => {
    expect(parseVariants('a | b ||', 'x')).toEqual(['a', 'b'])
  })

  it('falls back when unset', () => {
    expect(parseVariants(undefined, 'fallback')).toEqual(['fallback'])
    expect(parseVariants('', 'fallback')).toEqual(['fallback'])
  })
})
