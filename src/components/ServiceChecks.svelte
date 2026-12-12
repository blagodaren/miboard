<script lang="ts">
  import { onDestroy } from 'svelte'
  import RadioTower from '@lucide/svelte/icons/radio-tower'
  import Route from '@lucide/svelte/icons/route'
  import Play from '@lucide/svelte/icons/play'
  import Square from '@lucide/svelte/icons/square'
  import RotateCw from '@lucide/svelte/icons/rotate-cw'
  import { api, ApiError } from '../lib/api'
  import { core } from '../lib/core.svelte'
  import { i18n, t } from '../lib/i18n.svelte'
  import { SERVICE_GROUPS, runServiceChecks, serviceSummary, type ServiceGroup, type SiteCell } from '../lib/site-checks'
  import Button from './Button.svelte'
  import Segmented from './Segmented.svelte'

  type Result = { cells: SiteCell[]; finished?: number; issue?: 'services.denied' | 'services.missingRoute' | 'error.offline' }
  let group = $state<ServiceGroup>('popular')
  let chosen = $state('')
  let results = $state.raw<Partial<Record<ServiceGroup, Result>>>({})
  let controller = $state.raw<AbortController | null>(null)
  const groups = $derived((Object.keys(SERVICE_GROUPS) as ServiceGroup[]).map(value => ({
    value, label: t(`services.${value}`),
  })))
  const routes = $derived(core.proxyRoutes)
  const preferred = $derived(core.configs?.mode === 'direct' ? 'DIRECT' : 'GLOBAL')
  const route = $derived(chosen || (routes?.includes(preferred) ? preferred : routes?.[0] ?? ''))
  const services = $derived(SERVICE_GROUPS[group])
  const result = $derived(results[group])
  const summary = $derived(serviceSummary(result?.cells ?? []))
  const stopped = $derived(result?.cells.some(cell => cell.state === 'cancelled'))

  function status(cell?: SiteCell) {
    if (!cell) return t('services.idle')
    if (cell.state === 'done') return t('services.done')
    if (cell.state !== 'failed') return t(`sites.${cell.state}`)
    if (cell.error instanceof ApiError) {
      if (cell.error.status === 504 || cell.error.translationKey === 'error.timeout') return t('services.timeout')
      if (cell.error.status === 503) return t('services.unreachable')
    }
    return t('services.failed')
  }

  function selectRoute(value: string) {
    chosen = value
    results = {}
  }

  async function start() {
    if (controller || !route || !routes?.includes(route)) return
    const backend = core.backend
    const active = new AbortController()
    controller = active
    chosen = route
    const key = group
    let issue: Result['issue']
    const publish = (cells: SiteCell[], finished?: number) => {
      if (active === controller && backend === core.backend) results = { ...results, [key]: { cells, finished, issue } }
    }
    try {
      const cells = await runServiceChecks(key, chosen, async (target, url, timeout, signal) => {
        try {
          return await api.proxyDelay(target.name, url, timeout, backend, signal)
        } catch (error) {
          // A controller failure affects the whole batch. Never attribute its HTTP status to the service.
          if (error instanceof ApiError && !signal.aborted) {
            if (error.status === 401 || error.status === 403) issue = 'services.denied'
            else if (error.status === 404) issue = 'services.missingRoute'
            else if (error.status === 0 && error.translationKey !== 'error.timeout') issue = 'error.offline'
            if (issue) active.abort()
          }
          throw error
        }
      }, active.signal, publish)
      publish(cells, Date.now())
    } finally {
      if (controller === active) controller = null
    }
  }

  onDestroy(() => {
    controller?.abort()
    controller = null
  })
</script>

<section class="service-panel mt-4 min-w-0 rounded-panel border border-line bg-card p-4 shadow-[var(--shadow-panel)]"
  aria-labelledby="services-title" data-testid="service-checks">
  <div class="toolbar">
    <h2 class="flex items-center gap-2 text-sm font-medium" id="services-title">
      <RadioTower size={18} strokeWidth={1.5} aria-hidden="true" />{t('services.title')}
    </h2>
    <div class="groups">
      <Segmented full value={group} options={groups} label={t('services.group')} disabled={!!controller} onchange={value => group = value} />
    </div>
    {#if routes?.length}
      <div class="actions">
        <label class="relative flex min-w-0 items-center">
          <Route size={15} strokeWidth={1.5} class="pointer-events-none absolute left-2.5 text-fg-3" aria-hidden="true" />
          <span class="sr-only">{t('services.route')}</span>
          <select class="h-11 w-full min-w-0 truncate rounded-control border border-field-border bg-field pr-1 pl-8 text-[13px] sm:h-8"
            title={route} value={route} onchange={event => selectRoute(event.currentTarget.value)} disabled={!!controller}>
            {#each routes as name (name)}<option value={name}>{name}</option>{/each}
          </select>
        </label>
        <Button size="sm" variant={controller ? 'secondary' : 'primary'} onclick={() => controller ? controller.abort() : start()}>
          {#if controller}<Square aria-hidden="true" />{t('services.stop')}
          {:else if result}<RotateCw aria-hidden="true" />{t('services.again')}
          {:else}<Play aria-hidden="true" />{t('services.start')}{/if}
        </Button>
      </div>
    {/if}
  </div>
  {#if routes === null}
    <p class="mt-3 text-xs text-fg-3" role="status">{t('services.loading')}</p>
  {:else if !routes.length || result?.issue === 'services.missingRoute' && !controller}
    <div class="mt-3 flex flex-wrap items-center gap-3 text-xs text-fg-2">
      <span role="alert">{t(routes.length ? 'services.missingRoute' : 'services.noRoutes')}</span>
      <Button size="sm" onclick={() => { selectRoute(''); void core.refreshProxyRoutes() }}>{t('services.reload')}</Button>
    </div>
  {:else}
    {#if result?.issue}<p role="alert" class="mt-3 text-xs text-bad">{t(result.issue)}</p>{/if}
    <ul class="service-list" aria-busy={!!controller}>
      {#each services as [name, host], index (host)}
        {@const cell = result?.cells[index]}
        <li class="service" data-state={cell?.state ?? 'idle'}>
          <div class="identity">
            <span class="text-[13px] font-medium">{name}</span>
            <span class="min-w-0 truncate text-fg-3" title={host}>{host}</span>
          </div>
          <span class="status">{status(cell)}</span>
          <span class="delay num font-mono">{cell?.state === 'done' ? t('services.delay', { delay: cell.delay! }) : '—'}</span>
        </li>
      {/each}
    </ul>
    <div class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs leading-5 text-fg-3">
      <div class="num flex flex-wrap items-center gap-x-3 text-fg-2" role="status">
        {#if controller}
          {t('sites.progress', { done: summary.completed, total: services.length })}
        {:else if result}
          {#if stopped}<span>{t('services.stopped')}</span>{/if}
          {#if summary.completed}<strong class="font-medium">{t('services.total', { reached: summary.reached, total: summary.completed })}</strong>{/if}
          {#if summary.median !== null}<span>{t('services.median', { delay: summary.median })}</span>{/if}
          {#if result.finished}<time datetime={new Date(result.finished).toISOString()}>{new Date(result.finished).toLocaleTimeString(i18n.intlLocale)}</time>{/if}
        {:else}
          {t('services.count', { count: services.length })}
        {/if}
      </div>
      <p>{t('services.hint')}</p>
    </div>
  {/if}
</section>

<style>
  .service-panel { container-type: inline-size; }
  .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
  .groups { min-width: 0; }
  .actions { display: grid; grid-template-columns: minmax(0, 164px) auto; gap: 8px; margin-left: auto; }
  .service-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 32px; margin-top: 12px; border-bottom: 1px solid var(--line); }
  .service { display: grid; grid-template-columns: minmax(0, 1fr) auto 72px; align-items: center; gap: 8px; min-height: 40px; padding: 6px 0; border-top: 1px solid var(--line); font-size: 12px; }
  .identity { display: flex; min-width: 0; align-items: baseline; gap: 8px; }
  .identity > :first-child { flex-shrink: 0; }
  .delay { color: var(--text-3); white-space: nowrap; text-align: right; }
  .status { display: inline-flex; gap: 6px; align-items: center; color: var(--text-3); }
  .status::before { content: ''; width: 7px; height: 7px; border-radius: 50%; border: 1px solid currentColor; }
  [data-state='done'] .status { color: var(--good); }
  [data-state='done'] .delay { color: var(--text); }
  [data-state='failed'] .status { color: var(--bad); }
  [data-state='running'] .status { color: var(--accent-ink); }
  :is([data-state='failed'], [data-state='running'], [data-state='done']) .status::before { background: currentColor; }
  @container (max-width: 930px) {
    .toolbar { display: grid; grid-template-columns: minmax(0, 1fr) auto; }
    .groups { grid-row: 2; grid-column: 1 / -1; }
    .service-list { column-gap: 20px; }
    .identity { display: grid; gap: 0; }
  }
  @container (max-width: 670px) {
    .service-list { grid-template-columns: minmax(0, 1fr); }
    .actions { grid-template-columns: minmax(0, 135px) auto; }
  }
  @container (max-width: 510px) {
    .toolbar { grid-template-columns: minmax(0, 1fr); }
    .actions { grid-template-columns: minmax(0, 1fr) auto; margin: 0; }
    .service { grid-template-columns: minmax(0, 1fr) auto 64px; }
  }
  @container (max-width: 330px) {
    .service { grid-template-columns: minmax(0, 1fr) auto; gap: 0 6px; }
    .identity { grid-row: span 2; }
    .status { justify-content: end; }
    .delay { grid-column: 2; }
  }
</style>
