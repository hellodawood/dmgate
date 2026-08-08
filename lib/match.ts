/**
 * Keyword matching. Pure functions, no I/O — this is the only part that can be
 * meaningfully unit tested, and it is the part where a mistake is silent.
 *
 * The route imports these directly. Do not duplicate this logic there: tests
 * that pass against a copy nobody runs are worse than no tests at all.
 */

/**
 * Comments arrive with mentions, emoji, punctuation and inconsistent case.
 * Strip all of it so "SENDIT!!!", "sendit 🔥" and "@you sendit" all match.
 */
export function normalise(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/@[\w.]+/g, ' ')             // a mention is not the keyword
    .replace(/[^\p{L}\p{N}'\s]/gu, ' ')   // emoji, punctuation
    .replace(/\s+/g, ' ')
    .trim()
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Whole-word only. "sendit" must not fire on "senditover", and "link" must not
 * fire on "linkedin" — an unsolicited DM is the thing that actually gets
 * accounts actioned.
 */
export function matchesKeyword(text: string, keyword: string): boolean {
  const kw = normalise(keyword || '')
  if (!kw) return false
  return new RegExp(`(?:^|\\s)${escapeRegex(kw)}(?:\\s|$)`, 'u').test(normalise(text))
}

/** Meta's message limit is 1000 BYTES of UTF-8, not 1000 characters. Emoji cost 4. */
export const MAX_MESSAGE_BYTES = 1000

export function messageByteLength(text: string): number {
  return new TextEncoder().encode(text).length
}

export function fitsInMessage(text: string): boolean {
  return messageByteLength(text) <= MAX_MESSAGE_BYTES
}

/**
 * Stable pick from a list of variants, keyed off the comment id.
 *
 * Stable rather than random on purpose: a retry of the same comment must reuse
 * the same reply, or a second, different reply gets posted underneath it.
 */
export function pickVariant(commentId: string, variants: string[], salt = 1): string {
  let h = salt
  for (let i = 0; i < commentId.length; i++) h = (h * 31 + commentId.charCodeAt(i)) >>> 0
  return variants[h % variants.length]
}

/** Split a pipe-separated env var into variants, dropping blanks. */
export function parseVariants(raw: string | undefined, fallback: string): string[] {
  return (raw || fallback).split('|').map(s => s.trim()).filter(Boolean)
}
