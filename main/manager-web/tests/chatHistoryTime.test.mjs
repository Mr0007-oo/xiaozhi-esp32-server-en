import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseLegacyDate } from '@/utils/deviceTime.mjs'

const LEGACY_TEXT = '2026-07-10 21:21:42'

describe('ChatHistoryDialog time markers', () => {
  const source = readFileSync(resolve(process.cwd(), 'src/components/ChatHistoryDialog.vue'), 'utf8')

  it('uses timestampOf for both the session list and message separators', () => {
    expect(source).toContain('this.formatTime(this.timestampOf(session))')
    expect(source).toContain('parseTimestamp(record.createdAtTimestamp)')
  })

  it('uses the first message, not the last, for the first separator', () => {
    expect(source).toContain('this.timestampOf(this.messages[0])')
    expect(source).not.toContain('this.messages[this.messages.length - 1]')
  })

  it('falls back to the legacy wall-clock field when the timestamp is missing', () => {
    expect(source).toContain('parseLegacyDate(record.createdAt)')

    // The fallback is parsed in the browser's local time zone, preserving the previous behavior
    expect(parseLegacyDate(LEGACY_TEXT)).toBe(new Date(LEGACY_TEXT).getTime())
  })
})
