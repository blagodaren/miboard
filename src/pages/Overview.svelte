<script lang="ts">
  import { onMount } from 'svelte'
  import Activity from '@lucide/svelte/icons/activity'
  import Globe from '@lucide/svelte/icons/globe'
  import Network from '@lucide/svelte/icons/network'
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import { api } from '../lib/api'
  import { core } from '../lib/core.svelte'
  import { bytes, speed, count } from '../lib/format'
  import { i18n, t } from '../lib/i18n.svelte'
  import { proxyName } from '../lib/analysis-display'
  import { countryName } from '../lib/geography'
  import { loadGeoDatabase, type GeoDatabase } from '../lib/geo-db'
  import { cachedLookup, overviewRegions } from '../lib/overview'
  import PageHeader from '../components/PageHeader.svelte'
  import TrafficChart from '../components/TrafficChart.svelte'
  import OverviewRanking from '../components/OverviewRanking.svelte'
  import ServiceChecks from '../components/ServiceChecks.svelte'

  let range = $state(1800)
  let rules = $state<number | null>(null)
  let rulesError = $state(false)
  let rulesLoading = $state(false)
  let database = $state.raw<GeoDatabase | null>(null)
  let databaseError = $state(false)
  let mounted = false
  let rulesRequest: AbortController | null = null

  const ranges = $derived([
    { value: 1800, label: t('overview.range30m') },
    { value: 3600, label: t('overview.range1h') },
    { value: 86400, label: t('overview.range24h') },
  ])
  const modeLabel = $derived({ rule: t('overview.modeRule'), global: t('overview.modeGlobal'), direct: t('overview.modeDirect') })
  const history = $derived.by(() => {
    void core.tick
    return core.trafficHistory.snapshot(range)
  })
  const time = $derived(new Intl.DateTimeFormat(i18n.intlLocale, { hour: '2-digit', minute: '2-digit' }))
  const observedSince = $derived(history.startedAt === null ? '—' : time.format(history.startedAt * 1000))
  const session = $derived(core.overview)
  const sessionSince = $derived(time.format(session.startedAt))
  const connectionsLive = $derived(core.connectionsOnline && core.connectionsFresh)
  const downloadSpeed = $derived(core.trafficReady && core.trafficOnline ? speed(core.down) : '—')
  const uploadSpeed = $derived(core.trafficReady && core.trafficOnline ? speed(core.up) : '—')
  const proxies = $derived(session.proxies.map(row => ({ ...row, id: row.name, name: proxyName(row.name) })))
  const lookup = $derived(database ? cachedLookup(database) : undefined)
  const regions = $derived(overviewRegions(session, lookup).map((row) => ({
    ...row,
    id: row.name,
    name: row.name === 'unknown' ? t('geography.unknown') : countryName(row.name, i18n.intlLocale),
    flag: row.name === 'unknown' ? '' : String.fromCodePoint(...[...row.name].map((letter) => 127397 + letter.charCodeAt(0))),
  })))
  const stats = $derived([
    { id: 'download', label: t('overview.totalDownload'), value: connectionsLive ? bytes(core.downTotal) : '—', caption: downloadSpeed },
    { id: 'upload', label: t('overview.totalUpload'), value: connectionsLive ? bytes(core.upTotal) : '—', caption: uploadSpeed },
    { id: 'traffic', label: t('overview.totalTraffic'), value: connectionsLive ? bytes(core.downTotal + core.upTotal) : '—', caption: t('overview.coreCounters') },
    { id: 'connections', label: t('overview.connections'), value: count(session.totals.connections), caption: connectionsLive ? t('overview.activeCount', { count: core.conns.length }) : '—' },
    { id: 'domains', label: t('overview.domains'), value: count(session.domains.length), caption: t('overview.thisSession') },
    { id: 'rules', label: t('overview.rules'), value: rules === null ? '—' : count(rules), caption: rulesError ? t('overview.rulesError') : t('overview.inConfig') },
  ])

  async function refreshRules() {
    rulesRequest?.abort()
    const request = rulesRequest = new AbortController()
    rulesLoading = true
    rulesError = false
    try {
      const result = await api.rules(core.backend, request.signal)
      if (!request.signal.aborted) rules = result.rules.length
    } catch {
      if (!request.signal.aborted) { rules = null; rulesError = true }
    } finally {
      if (!request.signal.aborted) rulesLoading = false
    }
  }

  async function loadDatabase() {
    databaseError = false
    try {
      const result = await loadGeoDatabase()
      if (mounted) database = result
    } catch {
      if (mounted) databaseError = true
    }
  }

  onMount(() => {
    mounted = true
    void loadDatabase()
    return () => { mounted = false; rulesRequest?.abort() }
  })

  $effect(() => {
    void core.backend.url
    void core.backend.secret
    rules = null
    void refreshRules()
  })
</script>

<div class="overview">
  <PageHeader
    title={t('overview.title')}
    meta={core.configs ? t('overview.meta', { mode: modeLabel[core.configs.mode], host: core.backend.url.replace(/^https?:\/\//, '') }) : undefined}
  >
    {#snippet actions()}
      <span class="live-state" data-online={connectionsLive}>
        <span class="led" data-on={connectionsLive} data-state={!core.connectionsOnline ? 'down' : undefined} aria-hidden="true"></span>
        {connectionsLive ? t('overview.live') : core.connectionsOnline ? t('overview.waiting') : t('status.disconnected')}
      </span>
    {/snippet}
  </PageHeader>

  <section aria-label={t('overview.summary')}>
    <dl class="summary-grid">
      {#each stats as stat (stat.id)}
        <div class="summary-card" data-testid="overview-stat" data-stat={stat.id}>
          <dt>{stat.label}</dt>
          <dd>
            <span class="stat-value num">{stat.value}</span>
            {#if stat.id === 'rules' && rulesError}
              <button class="stat-caption retry" onclick={refreshRules} disabled={rulesLoading}>{t('overview.retryRules')}</button>
            {:else}
              <span class="stat-caption num">{stat.caption}</span>
            {/if}
          </dd>
        </div>
      {/each}
    </dl>
  </section>

  <section class="trend-card" aria-labelledby="traffic-title">
    <div class="trend-heading">
      <h2 id="traffic-title"><Activity size={18} strokeWidth={1.5} aria-hidden="true" />{t('overview.trafficTrend')}</h2>
      <div class="range-control" role="group" aria-label={t('overview.chartRange')}>
        {#each ranges as option (option.value)}
          <button aria-pressed={range === option.value} onclick={() => { range = option.value }}>{option.label}</button>
        {/each}
      </div>
    </div>
    <div class="trend-details">
      <div class="traffic-legend">
        <span class="legend-item"><ArrowDown size={14} /><span>{t('overview.download')}</span><strong class="num traffic-down">{bytes(history.download)}</strong></span>
        <span class="legend-item"><ArrowUp size={14} /><span>{t('overview.upload')}</span><strong class="num traffic-up">{bytes(history.upload)}</strong></span>
      </div>
      <span class="trend-total">{t('overview.chartTotal')} <strong class="num">{bytes(history.download + history.upload)}</strong></span>
    </div>
    <div class="chart-container"><TrafficChart height={200} data={history} /></div>
    <div class="trend-footnote">
      <span>{t('overview.observedSince', { time: observedSince })}</span>
      <span class="current-speed num"><ArrowDown size={12} />{downloadSpeed}<ArrowUp size={12} />{uploadSpeed}</span>
    </div>
  </section>

  <ServiceChecks />

  <div class="rankings-meta">
    <span>{t('overview.sessionSince', { time: sessionSince })}</span>
    {#if session.truncated}<a href="#/analysis">{t('overview.limitedStats')}</a>{/if}
  </div>
  <div class="rankings-grid">
    <OverviewRanking title={t('overview.topDomains')} icon={Globe} rows={session.domains} href="#/analysis" bars={false} />
    <OverviewRanking title={t('overview.topProxies')} icon={Network} rows={proxies} href="#/proxies" />
    <OverviewRanking title={t('overview.topRegions')} icon={Globe} rows={regions} href="#/geography" />
  </div>
  {#if databaseError}
    <p class="geo-note">{t('overview.geoUnavailable')} <button onclick={loadDatabase}>{t('overview.retry')}</button></p>
  {/if}
</div>

<style>
  .summary-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1px; overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius-panel); background: var(--line); box-shadow: var(--shadow-panel); }
  .summary-card { min-width: 0; padding: 12px 16px; background: var(--card); }
  dt { color: var(--text-2); font-size: 12px; font-weight: 400; line-height: 16px; }
  dd { display: grid; justify-items: start; margin-top: 4px; }
  .stat-value { font-size: 20px; line-height: 24px; font-weight: 500; }
  .stat-caption { color: var(--text-3); font-size: 12px; line-height: 16px; overflow-wrap: anywhere; }
  .retry { text-align: left; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .retry:hover { color: var(--text); }
  .live-state { display: inline-flex; align-items: center; gap: 8px; min-height: 24px; color: var(--text-3); font-size: 12px; }
  .trend-card { margin-top: 16px; padding: 16px; border: 1px solid var(--line); border-radius: var(--radius-panel); background: var(--card); box-shadow: var(--shadow-panel); }
  .trend-heading, .trend-details { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  h2 { display: flex; align-items: center; gap: 8px; color: var(--text); font-size: 14px; line-height: 20px; font-weight: 500; }
  .range-control { display: flex; flex-shrink: 0; gap: 2px; padding: 2px; border: 1px solid var(--field-border); border-radius: var(--radius-control); background: var(--raised); }
  .range-control button { min-height: 32px; padding: 0 12px; border: 1px solid transparent; border-radius: 8px; color: var(--text-2); font-size: 12px; cursor: pointer; transition: color 150ms, background 150ms, border-color 150ms; }
  .range-control button:hover { color: var(--text); background: var(--hover); }
  .range-control button:active { transform: translateY(1px); }
  .range-control button[aria-pressed='true'] { border-color: var(--selected-border); background: var(--selected); color: var(--selected-text); }
  .trend-details { margin-top: 12px; color: var(--text-3); font-size: 12px; }
  .traffic-legend { display: flex; flex-wrap: wrap; gap: 16px; }
  .legend-item { display: inline-flex; align-items: center; gap: 6px; }
  .legend-item strong { font-weight: 500; }
  .traffic-down { color: var(--traffic-down-ink); }
  .traffic-up { color: var(--traffic-up-ink); }
  .trend-total { white-space: nowrap; }
  .trend-total strong { margin-left: 4px; color: var(--text); font-weight: 500; }
  .chart-container { margin: 12px 0 0; min-width: 0; }
  .trend-footnote { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 12px; color: var(--text-3); font-size: 12px; }
  .current-speed { display: flex; align-items: center; gap: 4px; }
  .current-speed :global(svg:nth-of-type(2)) { margin-left: 8px; }
  .rankings-meta { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin: 16px 0 8px; color: var(--text-3); font-size: 12px; }
  .rankings-meta a { text-decoration: underline; text-underline-offset: 3px; }
  .rankings-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .geo-note { margin-top: 12px; color: var(--text-3); font-size: 12px; }
  .geo-note button { text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  @media (max-width: 1279px) {
    .summary-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @media (min-width: 768px) and (max-width: 1099px) { .rankings-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 767px) {
    .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .summary-card { padding: 8px 12px; }
    .trend-heading, .trend-details { align-items: flex-start; flex-wrap: wrap; }
    .trend-heading { gap: 16px; }
    .range-control { width: 100%; }
    .range-control button { flex: 1; min-height: 44px; }
    .traffic-legend { gap: 8px 16px; }
    .chart-container { margin-top: 16px; }
    .rankings-grid { grid-template-columns: 1fr; gap: 24px; }
    .rankings-meta { margin-top: 20px; }
    .current-speed { display: none; }
  }
  @media (prefers-reduced-motion: reduce) { .range-control button { transition: none; } }
</style>
