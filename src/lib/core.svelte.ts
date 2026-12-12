import {
  api,
  ApiError,
  errorMessage,
  initialBackend,
  saveBackend,
  stream,
  useBackend,
  type Backend,
  type Configs,
  type ConnSnapshot,
  type Connection,
  type Mode,
} from './api'
import { t } from './i18n.svelte'
import { AnalysisTracker } from './analysis'
import { TrafficHistory } from './traffic-history'
import { connectionJournal } from './connection-journal.svelte'
import { notifications } from './notifications.svelte'
import { ConnectionRates, readLiveUpdateMode, saveLiveUpdateMode, validLiveUpdateMode, type LiveUpdateMode } from './live-updates'

export type ConnRow = Connection & { dl: number; ul: number }

function validCounter(value: number): boolean {
  return Number.isFinite(value) && value >= 0
}

class Core {
  status = $state<'boot' | 'setup' | 'connecting' | 'ok' | 'lost'>('boot')
  #connectionError = $state.raw<unknown>(null)
  get errorKey() {
    const error = this.#connectionError
    if (!(error instanceof ApiError)) return null
    if (error.status === 401) return 'error.invalidSecret' as const
    if (error.status === 0 && (!error.translationKey || error.translationKey === 'error.offline')) return 'error.connection' as const
    return error.translationKey ?? null
  }
  get error(): string {
    const error = this.#connectionError
    if (!error) return ''
    if (this.errorKey) return t(this.errorKey, { url: this.backend.url })
    return errorMessage(error)
  }
  version = $state('')
  prizrak = $state(false)
  proxyRoutes = $state.raw<string[] | null>(null)
  backend = $state<Backend>({ url: '', secret: '' })

  up = $state(0)
  down = $state(0)
  trafficReady = $state(false)
  trafficOnline = $state(false)
  upTotal = $state(0)
  downTotal = $state(0)
  memory = $state(0)
  memoryReady = $state(false)
  memoryOnline = $state(false)
  /** История не реактивна, поэтому подписчики используют счётчик кадров. */
  tick = $state(0)
  readonly trafficHistory = new TrafficHistory()

  conns = $state.raw<ConnRow[]>([])
  connectionsReady = $state(false)
  connectionsFresh = $state(false)
  connectionsOnline = $state(false)
  #analysisTracker = new AnalysisTracker()
  #analysisRevision = $state(0)
  // Keep counting every frame. Build the sorted, cached snapshot only on pages that read it.
  get analysis() {
    void this.#analysisRevision
    return this.#analysisTracker.snapshot()
  }
  get overview() {
    void this.#analysisRevision
    return this.#analysisTracker.overview()
  }
  configs = $state<Configs | null>(null)
  modePending = $state(false)
  streamsOpen = $state(0)
  liveUpdateMode = $state<LiveUpdateMode>(readLiveUpdateMode())
  liveUpdateSaved = $state(true)
  updatesPaused = $state(false)
  updatesResuming = $state(false)
  staleStreams = $state<string[]>([])
  observationGapVersion = $state(0)

  #stops: Array<() => void> = []
  #rates = new ConnectionRates()
  #generation = 0
  #modeRevision = 0
  #routesRequest = 0
  #longHistory: typeof import('./long-history.svelte').longHistory | null = null

  constructor() {
    document.addEventListener?.('visibilitychange', () => this.#syncVisibility())
  }

  async boot() {
    const query = new URLSearchParams(location.search)
    const hashQuery = new URLSearchParams(location.hash.split('?')[1] ?? '')
    const fromLink = ['hostname', 'secret'].some((key) => query.has(key) || hashQuery.has(key))
    const b = initialBackend()
    if (b) this.backend = b
    if (!b || (router.route === 'setup' && !fromLink)) {
      this.status = 'setup'
      return
    }
    if (await this.connect(b)) {
      if (router.route === 'setup') router.go('overview')
    }
  }

  async connect(b: Backend): Promise<boolean> {
    const generation = ++this.#generation
    this.#stop()
    this.#reset()
    this.status = 'connecting'
    this.#connectionError = null
    try {
      const v = await api.version(b)
      if (generation !== this.#generation) return false
      useBackend(b)
      saveBackend(b)
      this.backend = b
      void connectionJournal.activateBackend(b.url)
      void this.#activateHistory(b.url, generation)
      this.version = v.version
      // REST доступен, но связь считается живой только после открытия WebSocket.
      this.status = 'lost'
      this.#start(generation)
      void this.refreshConfigs()
      void this.refreshProxyRoutes()
      return true
    } catch (e) {
      if (generation !== this.#generation) return false
      this.status = 'setup'
      this.backend = b
      this.#connectionError = e
      return false
    }
  }

  disconnect() {
    ++this.#generation
    this.#stop()
    this.#reset()
    void connectionJournal.activateBackend('')
    void this.#longHistory?.activateBackend('')
    this.clearError()
    this.status = 'setup'
    if (location.hash !== '#/setup') location.hash = '/setup'
  }

  clearError() {
    this.#connectionError = null
  }

  async #activateHistory(url: string, generation: number) {
    try {
      const { longHistory } = await import('./long-history.svelte')
      if (generation !== this.#generation) return
      this.#longHistory = longHistory
      await longHistory.activateBackend(url)
    } catch { /* Optional local history must not prevent a controller connection. */ }
  }

  async refreshConfigs() {
    const generation = this.#generation
    const revision = this.#modeRevision
    const changingMode = this.modePending
    try {
      const configs = await api.configs()
      if (generation === this.#generation) {
        // A GET overlapping a mode change can return a pre-PATCH snapshot.
        if (this.configs && (changingMode || revision !== this.#modeRevision)) configs.mode = this.configs.mode
        this.configs = configs
        // Version strings may be identical to mihomo; use the advertised API fields.
        if (typeof configs['lgbm-auto-update'] === 'boolean' ||
          typeof configs['lgbm-update-interval'] === 'number' || typeof configs['lgbm-url'] === 'string' ||
          typeof configs['smart-collector-size'] === 'number') {
          this.prizrak = true
        }
      }
    } catch {
      /* не критично */
    }
  }

  /** Reuse the Smart-group probe. Keep only route names, not node histories or credentials. */
  async refreshProxyRoutes() {
    const request = ++this.#routesRequest
    this.proxyRoutes = null
    try {
      const { proxies } = await api.proxies(this.backend)
      if (request !== this.#routesRequest) return
      if (!proxies || typeof proxies !== 'object' || Array.isArray(proxies)) throw new Error('proxies')
      const routes: string[] = []
      for (const [name, proxy] of Object.entries(proxies)) {
        if (proxy?.type === 'Smart') this.prizrak = true
        if (!name || !proxy || proxy.hidden || ['Reject', 'RejectDrop', 'Pass'].includes(proxy.type)) continue
        if (name === 'DIRECT' || name === 'GLOBAL' || Array.isArray(proxy.all)) routes.push(name)
      }
      this.proxyRoutes = routes
    } catch {
      if (request === this.#routesRequest) this.proxyRoutes = []
    }
  }

  async setMode(mode: Mode) {
    if (!this.configs || this.modePending || this.configs.mode === mode) return
    const generation = this.#generation
    const backend = { ...this.backend }
    const prev = this.configs.mode
    this.#modeRevision++
    this.modePending = true
    this.configs.mode = mode
    try {
      await api.patchConfigs({ mode }, backend)
      if (generation === this.#generation && this.configs) {
        this.configs.mode = mode
        notifications.dismiss('routing-mode')
      }
    } catch (error) {
      if (generation === this.#generation && this.configs) {
        this.configs.mode = prev
        notifications.show({ id: 'routing-mode', tone: 'error', scope: backend.url,
          message: () => t('notifications.modeError', { message: errorMessage(error) }) })
      }
    } finally {
      if (generation === this.#generation) this.modePending = false
    }
  }

  resetAnalysis() {
    this.#analysisTracker.reset()
    if (this.connectionsReady && this.connectionsOnline) this.#analysisTracker.ingest(this.conns)
    this.#analysisRevision++
  }

  setLiveUpdateMode(value: LiveUpdateMode): boolean {
    if (!validLiveUpdateMode(value)) return false
    this.liveUpdateMode = value
    this.liveUpdateSaved = saveLiveUpdateMode(value)
    this.#syncVisibility()
    return this.liveUpdateSaved
  }

  #syncVisibility() {
    if (this.status !== 'ok' && this.status !== 'lost') return
    const pause = this.liveUpdateMode === 'eco' && document.hidden
    if (pause && !this.updatesPaused) {
      this.updatesPaused = true
      this.updatesResuming = false
      this.observationGapVersion++
      this.#stop(false)
    } else if (!pause && this.updatesPaused) {
      this.updatesPaused = false
      this.updatesResuming = true
      this.#start(this.#generation)
    }
  }

  #stale(path: string) {
    if (path === '/connections') this.#longHistory?.pause()
    if (!this.staleStreams.length) this.observationGapVersion++
    if (!this.staleStreams.includes(path)) this.staleStreams = [...this.staleStreams, path]
  }

  #received(path: string) {
    if (this.staleStreams.includes(path)) this.staleStreams = this.staleStreams.filter(value => value !== path)
    if (this.trafficReady && this.memoryReady && this.connectionsFresh) this.updatesResuming = false
  }

  #start(generation: number) {
    if (this.liveUpdateMode === 'eco' && document.hidden) { this.#syncVisibility(); return }
    this.#rates.reset()
    const onState = (open: boolean) => {
      if (generation !== this.#generation) return
      this.streamsOpen += open ? 1 : -1
      if (this.status === 'ok' || this.status === 'lost') this.status = this.streamsOpen > 0 ? 'ok' : 'lost'
    }

    this.#stops.push(
      stream<{ up: number; down: number; upTotal?: number; downTotal?: number }>(
        '/traffic',
        (d) => {
          if (generation !== this.#generation) return
          // Throw before mutating state so stream() does not renew the idle timer on invalid frames.
          if (!validCounter(d?.up) || !validCounter(d?.down) ||
            (d.upTotal !== undefined && !validCounter(d.upTotal)) ||
            (d.downTotal !== undefined && !validCounter(d.downTotal))) throw new Error('traffic')
          this.up = d.up
          this.down = d.down
          if (d.upTotal !== undefined) this.upTotal = d.upTotal
          if (d.downTotal !== undefined) this.downTotal = d.downTotal
          this.trafficHistory.append(Date.now() / 1000, d.down, d.up)
          this.trafficReady = true
          this.#received('/traffic')
          this.tick++
        },
        { onStale: () => { if (generation === this.#generation) this.#stale('/traffic') }, onState: (open) => {
          if (generation !== this.#generation) return
          this.trafficOnline = open
          if (!open) {
            this.trafficReady = false
            this.trafficHistory.pause()
          }
          onState(open)
        } },
      ),
      stream<{ inuse: number }>('/memory', (d) => {
        if (generation !== this.#generation) return
        if (!validCounter(d?.inuse)) throw new Error('memory')
        this.memory = d.inuse
        this.memoryReady = true
        this.#received('/memory')
      }, { onStale: () => { if (generation === this.#generation) this.#stale('/memory') }, onState: (open) => {
        if (generation !== this.#generation) return
        this.memoryOnline = open
        if (!open) this.memoryReady = false
        onState(open)
      } }),
      stream<ConnSnapshot>(
        '/connections',
        (d) => {
          if (generation !== this.#generation) return
          if (!validCounter(d?.uploadTotal) || !validCounter(d?.downloadTotal) ||
            (d.connections !== null && (!Array.isArray(d.connections) ||
              d.connections.some(row => typeof row?.id !== 'string' || !row.id || !row.metadata)))) throw new Error('connections')
          this.upTotal = d.uploadTotal
          this.downTotal = d.downloadTotal
          const connections = d.connections ?? []
          this.conns = this.#rates.sample(connections)
          connectionJournal.observe(connections)
          this.#longHistory?.observe(connections)
          this.#analysisTracker.ingest(connections)
          this.#analysisRevision++
          this.connectionsReady = true
          this.connectionsFresh = true
          this.#received('/connections')
        },
        { query: { interval: 1000 }, onStale: () => { if (generation === this.#generation) this.#stale('/connections') }, onState: (open) => {
          if (generation !== this.#generation) return
          this.connectionsOnline = open
          if (!open) {
            this.connectionsFresh = false
            this.#rates.reset()
            connectionJournal.pause()
            this.#longHistory?.pause()
          }
          onState(open)
        } },
      ),
    )
  }

  #stop(resetJournal = true) {
    this.#longHistory?.pause()
    connectionJournal.pause(resetJournal)
    this.#stops.forEach((s) => s())
    this.#stops = []
    this.streamsOpen = 0
    this.trafficReady = false
    this.trafficOnline = false
    this.memoryReady = false
    this.memoryOnline = false
    this.connectionsFresh = false
    this.connectionsOnline = false
    this.#rates.reset()
    this.trafficHistory.pause()
  }

  #reset() {
    this.#rates.reset()
    this.updatesPaused = false
    this.updatesResuming = false
    this.staleStreams = []
    this.observationGapVersion = 0
    this.up = 0
    this.down = 0
    this.trafficReady = false
    this.trafficOnline = false
    this.upTotal = 0
    this.downTotal = 0
    this.memory = 0
    this.memoryReady = false
    this.memoryOnline = false
    this.version = ''
    this.prizrak = false
    this.#routesRequest++
    this.proxyRoutes = null
    this.modePending = false
    this.conns = []
    this.connectionsReady = false
    this.connectionsFresh = false
    this.configs = null
    this.resetAnalysis()
    this.trafficHistory.reset()
    this.tick++
  }
}

export const core = new Core()

// ——— маршрутизация по hash ———

export const ROUTES = ['overview', 'proxies', 'devices', 'connections', 'analysis', 'geography', 'rules', 'logs', 'settings', 'history', 'fleet', 'setup'] as const
export type Route = (typeof ROUTES)[number]

function parseRoute(): Route {
  const r = location.hash.replace(/^#\/?/, '').split('?')[0] as Route
  return ROUTES.includes(r) ? r : 'overview'
}

class Router {
  route = $state<Route>(parseRoute())
  constructor() {
    addEventListener('hashchange', () => {
      const next = parseRoute()
      this.route = next
    })
  }
  go(route: Route) {
    this.route = route
    location.hash = '/' + route
  }
}
export const router = new Router()

// ——— тема ———

export type Theme = 'system' | 'dark' | 'light'
class ThemeState {
  value = $state<Theme>('system')
  constructor() {
    try {
      const t = localStorage.getItem('miboard.theme')
      if (t === 'dark' || t === 'light') this.value = t
    } catch {
      /* ок */
    }
  }
  set(t: Theme) {
    this.value = t
    if (t === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = t
    try {
      if (t === 'system') localStorage.removeItem('miboard.theme')
      else localStorage.setItem('miboard.theme', t)
    } catch {
      /* ок */
    }
  }
}
export const theme = new ThemeState()
