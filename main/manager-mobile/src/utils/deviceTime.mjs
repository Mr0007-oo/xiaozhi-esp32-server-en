/**
 * The backend sends timestamps as strings; this accepts both strings and numbers.
 * If missing, it falls back to the legacy API's wall-clock string.
 *
 * @param {unknown} timestamp Millisecond timestamp
 * @param {unknown} [legacyText] Legacy API's `yyyy-MM-dd HH:mm:ss`
 * @returns {Date | null}
 */
export function parseDateTime(timestamp, legacyText) {
  const milliseconds = toMilliseconds(timestamp) ?? parseWallClock(legacyText)
  if (milliseconds === null)
    return null

  const date = new Date(milliseconds)
  return Number.isNaN(date.getTime()) ? null : date
}

function toMilliseconds(value) {
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : null

  if (typeof value === 'string' && value.trim()) {
    const milliseconds = Number(value)
    return Number.isFinite(milliseconds) ? milliseconds : null
  }

  return null
}

function parseWallClock(text) {
  if (typeof text !== 'string' || !text.trim())
    return null

  const milliseconds = new Date(text.trim().replace(' ', 'T')).getTime()
  return Number.isNaN(milliseconds) ? null : milliseconds
}
