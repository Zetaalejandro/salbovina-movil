/**
 * Login by email, Colombian mobile phone or server-managed username.
 * Phone numbers are normalized to E.164; never map phones to fictitious emails.
 */
export type LoginIdentifier = { email: string } | { phone: string } | { username: string }

export function parseLoginIdentifier(raw: string): LoginIdentifier | null {
  const value = raw.trim()
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { email: value.toLowerCase() }
  if (/^[a-z][a-z0-9_]{2,31}$/i.test(value)) return { username: value.toLowerCase() }

  const compact = value.replace(/[\s().-]/g, '')
  if (!/^(?:\+57|57)?3\d{9}$/.test(compact)) return null
  const national = compact.replace(/^\+?57/, '')
  return { phone: `+57${national}` }
}
