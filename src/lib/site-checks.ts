export type SiteTarget = { name: string; provider?: string }
export type SiteCell = { url: string; target: SiteTarget; state: 'pending' | 'running' | 'done' | 'failed' | 'cancelled'; delay?: number; error?: unknown }
export const SITE_URL_LIMIT = 5
export const SITE_NODE_LIMIT = 20
type SiteCheck = (target: SiteTarget, url: string, timeout: number, signal: AbortSignal) => Promise<{ delay: number }>
type Publish = (cells: SiteCell[]) => void

// Only HTTPS hosts are tested. The core returns a delay, never the site's status or response body.
export const SERVICE_GROUPS = {
  popular: [
    ['ChatGPT', 'chatgpt.com'],
    ['YouTube', 'www.youtube.com'],
    ['Claude', 'claude.ai'],
    ['Netflix', 'www.netflix.com'],
    ['Gemini', 'gemini.google.com'],
    ['TikTok', 'www.tiktok.com'],
    ['NotebookLM', 'notebooklm.google.com'],
    ['Telegram', 'web.telegram.org'],
  ],
  api: [
    ['OpenAI', 'api.openai.com'],
    ['Anthropic', 'api.anthropic.com'],
    ['Google Gemini', 'generativelanguage.googleapis.com'],
    ['DeepSeek', 'api.deepseek.com'],
    ['Qwen · SG', 'dashscope-intl.aliyuncs.com'],
    ['Qwen · CN', 'dashscope.aliyuncs.com'],
    ['Kimi', 'api.moonshot.ai'],
    ['Zhipu GLM', 'open.bigmodel.cn'],
  ],
  network: [
    ['Google', 'www.google.com'],
    ['GitHub', 'github.com'],
    ['Instagram', 'www.instagram.com'],
    ['Facebook', 'www.facebook.com'],
    ['Discord', 'gateway.discord.gg'],
    ['Steam', 'store.steampowered.com'],
    ['Apple', 'www.apple.com'],
    ['Cloudflare', 'www.cloudflare.com'],
    ['Google DNS', 'dns.google'],
    ['1.1.1.1', 'one.one.one.one'],
    ['Quad9', 'dns.quad9.net'],
    ['Fastly', 'www.fastly.com'],
    ['Akamai', 'www.akamai.com'],
    ['CloudFront', 'a0.awsstatic.com'],
  ],
} as const
export type ServiceGroup = keyof typeof SERVICE_GROUPS

export function runServiceChecks(group: ServiceGroup, route: string, check: SiteCheck, signal: AbortSignal, update: Publish) {
  const urls = SERVICE_GROUPS[group].map(([, host]) => `https://${host}/`)
  return runQueue(urls, [{ name: route }], 5000, check, signal, update, 3)
}

export function serviceSummary(cells: readonly SiteCell[]) {
  const delays = cells.flatMap(cell => cell.state === 'done' && cell.delay !== undefined ? [cell.delay] : []).sort((a, b) => a - b)
  const middle = Math.floor(delays.length / 2)
  return {
    reached: delays.length,
    completed: cells.filter(cell => cell.state === 'done' || cell.state === 'failed').length,
    median: delays.length === 0 ? null : (delays[middle] + delays[Math.floor((delays.length - 1) / 2)]) / 2,
  }
}

export function parseSiteUrls(input: string): string[] {
  const lines = input.split(/\r?\n/).map(value => value.trim()).filter(Boolean)
  if (!lines.length || lines.length > SITE_URL_LIMIT) throw new Error('urls')
  return [...new Set(lines.map(value => {
    if (value.length > 2048 || /[\u0000-\u0020\u007f]/.test(value) || !/^https?:\/\//i.test(value)) throw new Error('urls')
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('urls')
    url.hash = ''
    return url.href
  }))]
}
export const siteTargetKey = (target: SiteTarget) => JSON.stringify([target.provider ?? null, target.name])
export function siteCheckPath(target: SiteTarget): string {
  return target.provider ? `/providers/proxies/${encodeURIComponent(target.provider)}/${encodeURIComponent(target.name)}/healthcheck` : `/proxies/${encodeURIComponent(target.name)}/delay`
}
export async function runSiteChecks(urls: string[], targets: SiteTarget[], timeout: number, check: SiteCheck, signal: AbortSignal, update: Publish, concurrency = 3): Promise<SiteCell[]> {
  if (!urls.length || urls.length > SITE_URL_LIMIT || !targets.length || targets.length > SITE_NODE_LIMIT || !Number.isInteger(timeout) || timeout < 100 || timeout > 30000) throw new Error('limits')
  return runQueue(urls, targets, timeout, check, signal, update, concurrency)
}

async function runQueue(urls: string[], targets: SiteTarget[], timeout: number, check: SiteCheck, signal: AbortSignal, update: Publish, concurrency: number): Promise<SiteCell[]> {
  const cells: SiteCell[] = urls.flatMap(url => targets.map(target => ({ url, target: { ...target }, state: 'pending' })))
  let cursor = 0
  // Each transition replaces its cell. Unchanged rows can retain their identity.
  const publish = () => update(cells.slice())
  publish()
  await Promise.all(Array.from({ length: Math.min(Math.max(1, Math.floor(concurrency) || 1), 3, cells.length) }, async () => {
    while (!signal.aborted && cursor < cells.length) {
      const index = cursor++
      cells[index] = { ...cells[index], state: 'running' }; publish()
      try {
        const result = await check(cells[index].target, cells[index].url, timeout, signal)
        signal.throwIfAborted()
        if (!Number.isFinite(result?.delay) || result.delay <= 0) throw new Error('delay')
        cells[index] = { ...cells[index], state: 'done', delay: result.delay }
      } catch (error) { cells[index] = { ...cells[index], state: signal.aborted ? 'cancelled' : 'failed', error } }
      publish()
    }
  }))
  if (cursor < cells.length) {
    for (let i = cursor; i < cells.length; i++) cells[i] = { ...cells[i], state: 'cancelled' }
    publish()
  }
  return cells
}
