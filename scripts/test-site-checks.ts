import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSiteUrls, runServiceChecks, runSiteChecks, serviceSummary, SERVICE_GROUPS, siteCheckPath, siteTargetKey, type SiteCell, type ServiceGroup } from '../src/lib/site-checks.ts'

test('presets only probe distinct HTTPS hosts on the chosen route, without relaxing custom limits', async () => {
  const seen = new Set<string>()
  for (const key of Object.keys(SERVICE_GROUPS) as ServiceGroup[]) {
    const calls: string[] = []
    let active = 0, peak = 0
    const cells = await runServiceChecks(key, 'Test / EU', async (target, url, timeout) => {
      assert.equal(target.name, 'Test / EU')
      assert.equal(timeout, 5000)
      assert.equal(url, 'https://' + new URL(url).hostname + '/')
      assert.ok(!seen.has(url))
      seen.add(url)
      calls.push(url)
      peak = Math.max(peak, ++active)
      await Promise.resolve()
      active--
      return { delay: 32 }
    }, new AbortController().signal, () => {})
    assert.equal(peak, 3)
    assert.deepEqual(calls, SERVICE_GROUPS[key].map(([, host]) => 'https://' + host + '/'))
    assert.equal(serviceSummary(cells).reached, calls.length)
    await assert.rejects(runSiteChecks(calls, [{ name: 'one' }], 5000, async () => ({ delay: 1 }), new AbortController().signal, () => {}))
  }
  assert.equal(seen.size, 30)
})

test('summary excludes failures from the median and cancelled checks from the denominator', async () => {
  const abort = new AbortController()
  let cursor = 0
  const cells = await runServiceChecks('popular', 'GLOBAL', async () => {
    const delay = [201, 80, 0, 40, 100, -1, NaN, 0][cursor++]
    return { delay }
  }, abort.signal, () => {})
  assert.deepEqual(serviceSummary(cells), { reached: 4, completed: 8, median: 90 })
  abort.abort()
  const stopped = await runServiceChecks('network', 'DIRECT', async () => { throw new Error('unexpected probe') }, abort.signal, () => {})
  assert.ok(stopped.every(cell => cell.state === 'cancelled'))
  assert.deepEqual(serviceSummary(stopped), { reached: 0, completed: 0, median: null })
})

test('accepts bounded HTTP URLs, removes fragments, rejects credentials and invalid protocols', () => {
  assert.deepEqual(parseSiteUrls('https://example.com/#a\nhttps://example.com/#b\nhttp://example.net/path'), ['https://example.com/', 'http://example.net/path'])
  for (const input of ['', 'javascript:alert(1)', 'https://a:b@example.com', 'https://example.com/a b', Array(6).fill('https://example.com').join('\n')]) assert.throws(() => parseSiteUrls(input))
})
test('provider-only nodes and repeated node names keep distinct escaped endpoints', () => {
  assert.equal(siteCheckPath({ name: 'a/b', provider: 'p/q' }), '/providers/proxies/p%2Fq/a%2Fb/healthcheck')
  assert.equal(siteCheckPath({ name: 'a/b' }), '/proxies/a%2Fb/delay')
  assert.notEqual(siteTargetKey({ name: 'same', provider: 'one' }), siteTargetKey({ name: 'same', provider: 'two' }))
})
test('matrix retains every URL/node pair, caps concurrency and reports failed RTT separately', async () => {
  let active = 0, peak = 0
  const snapshots: SiteCell[][] = []
  const result = await runSiteChecks(['https://a/', 'https://b/'], [{ name: 'one' }, { name: 'two' }], 5000, async (target, url) => {
    active++; peak = Math.max(peak, active)
    await new Promise(resolve => setTimeout(resolve, 5)); active--
    return { delay: target.name === 'one' && url === 'https://b/' ? 0 : 42 }
  }, new AbortController().signal, cells => snapshots.push(cells), 99)
  assert.equal(peak, 3)
  assert.equal(result.length, 4)
  assert.equal(result.filter(cell => cell.state === 'done').length, 3)
  assert.equal(result.filter(cell => cell.state === 'failed').length, 1)
  assert.equal(snapshots[0][0].state, 'pending')
})
test('cancellation stops queued checks and marks all uncompleted cells', async () => {
  const abort = new AbortController(); let calls = 0
  const result = await runSiteChecks(['https://a/', 'https://b/'], [{ name: 'one' }, { name: 'two' }], 5000, async () => { calls++; abort.abort(); return { delay: 1 } }, abort.signal, () => {}, 1)
  assert.equal(calls, 1)
  assert.ok(result.every(cell => cell.state === 'cancelled'))
})
test('invalid matrix sizes and timeouts fail before issuing requests', async () => {
  let calls = 0
  const check = async () => { calls++; return { delay: 1 } }
  await assert.rejects(runSiteChecks(['https://a/'], [], 5000, check, new AbortController().signal, () => {}))
  await assert.rejects(runSiteChecks(['https://a/'], [{ name: 'a' }], 32768, check, new AbortController().signal, () => {}))
  assert.equal(calls, 0)
})
