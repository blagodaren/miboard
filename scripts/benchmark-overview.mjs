// Run with Node 24+: node scripts/benchmark-overview.mjs
import { AnalysisTracker } from '../src/lib/analysis.ts'
import { ConnectionJournal, JOURNAL_LIMIT } from '../src/lib/connection-journal.ts'

const start = 1_800_000_000_000
const warmup = 12
const samples = 60
const active = 100

function connection(id, index) {
  return {
    id, start: '2026-11-01T00:00:00Z', upload: 12, download: 100,
    chains: ['edge', 'Auto'], rule: 'Domain', rulePayload: 'journal.example.com',
    metadata: {
      network: 'tcp', type: 'Tun', sourceIP: '192.168.1.5', sourcePort: '1234',
      destinationIP: `192.0.${index >> 8}.${index % 256}`, destinationPort: '443',
      host: `journal${index}.example.com`, destinationGeoIP: [index % 2 ? 'DE' : 'US'],
      process: 'browser', processPath: '/bin/browser',
    },
  }
}

function measure(run) {
  const times = []
  for (let frame = 0; frame < warmup + samples; frame++) {
    const now = start + (frame + 1) * 1000
    const before = performance.now()
    run(now, frame)
    if (frame >= warmup) times.push(performance.now() - before)
  }
  times.sort((a, b) => a - b)
  const median = (times[samples / 2 - 1] + times[samples / 2]) / 2
  return { 'Медиана, мс': median.toFixed(3), 'p95, мс': times[Math.ceil(samples * 0.95) - 1].toFixed(3) }
}

const all = Array.from({ length: JOURNAL_LIMIT }, (_, i) => connection(`old${i}`, i))
const live = all.slice(0, active)
const results = {}
for (const method of ['ingest', 'overview', 'snapshot']) {
  const tracker = new AnalysisTracker()
  tracker.ingest(all, start)
  results[method === 'ingest' ? method : `ingest + ${method}`] = measure(now => {
    tracker.ingest(live, now)
    if (method !== 'ingest') tracker[method]()
  })
}

const entries = all.map((connection, i) => ({
  connection, firstSeenAt: start - 2000 - i, lastSeenAt: start - 1000 - i, closedAt: start - i,
}))
const stable = Array.from({ length: active }, (_, i) => connection(`live${i}`, i))
const turnover = Array.from({ length: warmup + samples }, (_, i) => [...stable, connection(`temporary${i}`, 0)])
for (const rotating of [false, true]) {
  const journal = new ConnectionJournal({ async read() { return { entries } }, async write() {} }, () => start)
  await journal.activateBackend('benchmark')
  results[rotating ? 'observe · одно закрытие' : 'observe · без закрытий'] = measure((now, frame) => {
    journal.observe(rotating ? turnover[frame] : stable, now)
  })
  await journal.flush()
}

console.log(`Node ${process.version}. Прогрев — ${warmup} кадров, замер — ${samples} кадров с шагом в одну секунду.`)
console.log(`Аналитика — ${all.length} соединений с разными доменами и IP, страны DE и US. Активны ${active}, счётчики постоянны.`)
console.log(`Журнал — ${entries.length} закрытых соединений и ${active} активных. Во втором сценарии одно дополнительное соединение меняется каждый кадр.`)
console.log('Замер работы с данными в памяти. Сеть, IndexedDB, поиск страны и отрисовка исключены.')
console.table(results)
