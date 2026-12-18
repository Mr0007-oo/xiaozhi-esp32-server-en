/* eslint-disable test/no-import-node-test -- this zero-dependency gate intentionally uses Node's built-in runner */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { parseDateTime } from './deviceTime.mjs'

// Real instant: 2026-07-10 13:21:42Z, or 2026-07-10 21:21:42 Beijing time.
const REAL_INSTANT = 1783689702000
const LEGACY_TEXT = '2026-07-10 21:21:42'

test('parses both string and numeric timestamps', () => {
  // The backend serializes Long values as strings with ToStringSerializer; numbers are also supported.
  assert.equal(parseDateTime(String(REAL_INSTANT))?.getTime(), REAL_INSTANT)
  assert.equal(parseDateTime(REAL_INSTANT)?.getTime(), REAL_INSTANT)
})

test('stays on the real instant whatever the device time zone is', () => {
  const offsetMinutes = -new Date(REAL_INSTANT).getTimezoneOffset()

  // The old implementation parsed a timezone-free wall-clock string in the device's local time zone;
  // the deviation always equals the difference between UTC+8 and the device time zone.
  const legacyDeviation = new Date(LEGACY_TEXT.replace(' ', 'T')).getTime() - REAL_INSTANT
  assert.equal(legacyDeviation, (480 - offsetMinutes) * 60000)

  assert.equal(parseDateTime(String(REAL_INSTANT))?.getTime(), REAL_INSTANT)
})

test('rejects missing and malformed values', () => {
  assert.equal(parseDateTime(null), null)
  assert.equal(parseDateTime(undefined), null)
  assert.equal(parseDateTime(''), null)
  assert.equal(parseDateTime('   '), null)
  assert.equal(parseDateTime('not-a-timestamp'), null)
  assert.equal(parseDateTime(Number.NaN), null)
  assert.equal(parseDateTime(null, 'also bad'), null)
})

test('falls back to the legacy wall clock text when the timestamp is missing', () => {
  // Use this path when an older server omits the timestamp; the result matches the previous behavior
  // (interpreting the value in the device's local time zone).
  const fallback = parseDateTime(undefined, LEGACY_TEXT)
  assert.equal(fallback?.getTime(), new Date(LEGACY_TEXT.replace(' ', 'T')).getTime())

  // Always prefer the timestamp when present, regardless of the compatibility branch.
  assert.equal(parseDateTime(String(REAL_INSTANT), LEGACY_TEXT)?.getTime(), REAL_INSTANT)
})

test('chat history pages read createdAtTimestamp and fall back to createdAt', () => {
  for (const page of ['../pages/chat-history/index.vue', '../pages/chat-history/detail.vue']) {
    const source = readFileSync(new URL(page, import.meta.url), 'utf8')

    assert.ok(source.includes('parseDateTime'), `${page} does not use parseDateTime`)
    assert.doesNotMatch(source, /chatTimeUtils/, `${page} still references the removed chatTimeUtils`)
    assert.match(
      source,
      /formatTime\((\w+)\.createdAtTimestamp, \1\.createdAt\)/,
      `${page} does not pass createdAtTimestamp and the compatibility field to formatTime`,
    )
    assert.doesNotMatch(source, /new Date\(\w+\.createdAt\)/, `${page} parses the wall-clock string using the local time zone again`)
  }
})

test('device page reads lastConnectedAtTimestamp through parseDateTime', () => {
  const source = readFileSync(new URL('../pages/device/index.vue', import.meta.url), 'utf8')

  assert.ok(source.includes('parseDateTime'), 'device/index.vue does not use parseDateTime')
  assert.doesNotMatch(source, /deviceTimeUtils/, 'device/index.vue still references the removed deviceTimeUtils')
  assert.match(source, /formatTime\((\w+)\.lastConnectedAtTimestamp\)/, 'device/index.vue does not pass lastConnectedAtTimestamp')
})
