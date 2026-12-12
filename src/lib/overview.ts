import { ANALYSIS_CONNECTION_LIMIT, type OverviewSnapshot } from './analysis.ts'
import { countryCode } from './geography.ts'

export type OverviewRegion = {
  name: string
  download: number
  upload: number
  connections: number
}

/** Scoped to this page and GeoDB instance. Cache misses as well as located IPs. */
export function cachedLookup(database: { lookup: (ip: string) => string | null }) {
  const cache = new Map<string, string | null>()
  return (ip: string) => {
    const cached = cache.get(ip)
    if (cached !== undefined) return cached
    const value = database.lookup(ip)
    if (cache.size < ANALYSIS_CONNECTION_LIMIT) cache.set(ip, value)
    return value
  }
}

/** Only six entries are displayed. Don't sort a potentially large session to produce them. */
export function topSix<T extends { name: string }>(rows: readonly T[], value: (row: T) => number, locale: string) {
  const ranked: T[] = []
  const collator = new Intl.Collator(locale)
  let total = 0
  for (const row of rows) {
    const amount = value(row)
    total += amount
    let position = ranked.length
    while (position) {
      const previous = ranked[position - 1]
      const diff = amount - value(previous)
      if (diff < 0 || (diff === 0 && collator.compare(row.name, previous.name) >= 0)) break
      position--
    }
    if (position < 6) {
      ranked.splice(position, 0, row)
      if (ranked.length > 6) ranked.pop()
    }
  }
  return { ranked, total }
}

function nonnegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

function region(row: OverviewSnapshot['ips'][number], lookup?: (ip: string) => string | null): string | null {
  let country: string | null = null
  for (const raw of row.countries) {
    const code = countryCode(raw)
    if (!code) continue
    // Conflicting destination metadata must never fall back to a guess.
    if (country && country !== code) return null
    country = code
  }
  return country ?? countryCode(lookup?.(row.name))
}

/** Session regions, including closed connections and the unlocated/no-IP remainder. No DNS. */
export function overviewRegions(
  snapshot: Pick<OverviewSnapshot, 'ips' | 'totals'>,
  lookup?: (ip: string) => string | null,
): OverviewRegion[] {
  const countries = new Map<string, OverviewRegion>()
  const remaining = {
    download: nonnegative(snapshot.totals.download),
    upload: nonnegative(snapshot.totals.upload),
    connections: nonnegative(snapshot.totals.connections),
  }

  for (const ip of snapshot.ips) {
    const name = region(ip, lookup)
    if (!name) continue
    // Session totals stay authoritative even if a malformed snapshot overstates an IP bucket.
    const download = Math.min(remaining.download, nonnegative(ip.download))
    const upload = Math.min(remaining.upload, nonnegative(ip.upload))
    const connections = Math.min(remaining.connections, nonnegative(ip.connections))
    if (!download && !upload && !connections) continue
    const row = countries.get(name) ?? { name, download: 0, upload: 0, connections: 0 }
    row.download += download
    row.upload += upload
    row.connections += connections
    countries.set(name, row)
    remaining.download -= download
    remaining.upload -= upload
    remaining.connections -= connections
  }

  if (remaining.download || remaining.upload || remaining.connections) {
    countries.set('unknown', { name: 'unknown', ...remaining })
  }

  return [...countries.values()].sort((a, b) =>
    b.download + b.upload - a.download - a.upload || a.name.localeCompare(b.name),
  )
}
