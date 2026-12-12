# MIBoard feature guide

[Русский](FEATURES.ru.md) · [English](FEATURES.en.md) · [README](../README.en.md)

## Connection and server profiles

MIBoard connects directly to the API of your mihomo core. The built dashboard can be served by the core itself, with no application server:

```yaml
external-controller: 127.0.0.1:9090
secret: "replace-with-a-long-random-secret"
external-ui: ui
external-ui-name: miboard
external-ui-url: "https://github.com/blagodaren/miboard/releases/latest/download/dist.zip"
```

Open `http://127.0.0.1:9090/ui/miboard/`. For access from other devices, bind the controller to its trusted LAN interface and restrict access with a firewall. Replace the archive name with `dist-cdn-fonts.zip` for the CDN-font build. The example URL follows the latest stable release. A versioned URL pins the build.

The `#/setup` page manages server names, API URLs and secrets. Saving a profile does not contact the server; **Connect** starts a connection. Editing a saved profile does not switch the active connection. The server link at the bottom of the sidebar and **Settings → Connection and core** open this page. Older saved connections are migrated automatically. Profiles and secrets stay in this browser's localStorage, separately for each site origin.

Deep links accept `#/?secret=...` and `#/setup?hostname=...&port=...&secret=...`. MIBoard reads parameters from `?query` and from `#/...?query`. If both provide the same parameter, the value from `#` wins.

| Parameter | Effect |
|---|---|
| `hostname` | Core address, including `router.local:9090` or `127.0.0.1:9090`. IPv6 may be `::1`, `[::1]` or `[::1]:9090`. `port`, protocol, `secondaryPath` and `label` apply only with it; `secret` also works on its own |
| `port` | `external-controller` port; an explicit value overrides the port in `hostname` |
| `secret` | Controller secret |
| `protocol=http` / `protocol=https`, `http`, `https` | API protocol; the page protocol when omitted |
| `secondaryPath` | API path behind a reverse proxy, for example `/api` |
| `label` | Name for a new profile, limited to the input field's length (80 UTF-16 units without splitting an emoji). A saved server keeps its name |
| `hideMode=1` | Hide the rule / global / direct switch (see below) |
| `disableUpgradeCore=1` | Hide the core update button in **Settings → App and maintenance**. UI and geodata updates remain available. `=core` also works |
| `disableTunMode=1` | Hide the TUN switch in **Settings → Connection and core**. `=tun` also works |
| `theme=<url>` | CSS theme from the app or provider (see [Theme from a link](#theme-from-a-link)); `theme=off` removes it |

The link selects the saved profile with the same API URL or, after a successful connection, saves a new one; the dashboard connects without manual input. The address, secret and `label` leave the address bar right after they are read. UI flags remain active until the page reloads, even when navigation removes them from `#`; put them in `?query` before `#` to preserve them across reloads. Example for an app that runs and updates the core itself:
`http://127.0.0.1:9090/ui/miboard/#/setup?http=true&hostname=127.0.0.1&port=9090&secret=xxx&disableUpgradeCore=1`.

The dashboard removes credentials from its address after reading them. Treat such URLs as credentials and do not share or publish them.

For embedding (for example in a router web UI iframe where the profile sets the mode), `hideMode=1` hides the rule / global / direct switch: `http://<host>:9090/ui/miboard/?hideMode=1#/setup?hostname=...`. It removes the switch from the sidebar, the mobile header and **Settings → Connection and core**. The flag is read on page load; put it in `?query` rather than only in `#/...?query` so it survives a reload inside the frame. It only hides the control: the core API still accepts mode changes. `disableUpgradeCore` and `disableTunMode` work the same way: they hide controls but do not block core updates or TUN changes through the API.

Separate hosting needs CORS on the core. For a local development server:

```yaml
external-controller-cors:
  allow-origins:
    - "http://localhost:5173"
    - "http://127.0.0.1:5173"
  allow-private-network: true
```

For [GitHub Pages](https://blagodaren.github.io/miboard/), allow `https://blagodaren.github.io` instead. The hosted page serves only the interface; it does not relay API requests. HTTPS pages should connect to an HTTPS API with a trusted certificate, using WSS for WebSocket streams. CORS does not bypass mixed-content restrictions. Browser permission may also be required to access a local network. If HTTPS is unavailable, open the core's own `/ui/` directly. The [GitHub Pages guide](../GITHUB_PAGES.md) is currently in Russian.

## Navigation

On desktop, the button at the bottom of the sidebar collapses it to icons; its state
is saved in this browser. On narrow screens, the bottom bar shows four sections and
keeps the rest in **More**. Change their order under **Settings → Appearance → Mobile
bottom bar**: the first four appear on the bar. The order is saved in the browser and
can be reset to its default.

## Settings and data capture

Settings are split into five categories:

| Category | Controls |
| --- | --- |
| Appearance | Theme, language, proxy card size and group height, mobile navigation order, custom CSS and link theme |
| Connection and core | Server, routing mode, TUN/LAN, ports, core status and Prizrak-Core |
| Proxies | Latency settings and subscription warnings |
| Data | Live updates, connection journal, settings sync, import and export |
| App and maintenance | Installation, updates, caches, configuration and core restart |

Categories appear in a sidebar on wide screens and a select control on narrow screens. Switching categories preserves unsaved fields and previews. Links such as `#/settings?category=proxies` survive reloads and support browser back/forward navigation.

**Data → Live updates** offers continuous capture, the default, or economy mode. Economy mode suspends traffic, connection and memory streams while the browser tab is hidden, then resumes them when it becomes visible. Navigating between MIBoard pages does not stop capture. A notice marks gaps: connections that existed entirely during a pause are unknown to the dashboard. Surviving connections may include bytes transferred during the gap.

Telemetry reconnects after 15 seconds without data or 10 seconds without completing a connection. The last snapshot remains visible while reconnecting. Quiet logs are not treated as stalled telemetry. Connection speeds use the actual interval between snapshots; the first frame after a gap establishes a new baseline.

## Custom CSS and client colors

Settings → Appearance → Custom CSS applies CSS on top of MIBoard styles in this browser (localStorage, up to 64 KB). The style is attached before the first frame, so after a reload the dashboard opens in its own colors right away.

To match an app or a router UI, override the palette variables. `light-dark(light, dark)` sets both themes at once:

```css
:root {
  --accent: light-dark(#2563eb, #60a5fa);      /* accent, indicators, download charts */
  --accent-ink: light-dark(#1d4ed8, #93c5fd);  /* accent-colored text and icons */
  --deep: light-dark(#e2e8f0, #070b14);        /* sidebar and bottom bar */
  --page: light-dark(#f1f5f9, #0b1220);        /* page background */
  --card: light-dark(#ffffff, #111a2e);        /* cards and tables */
  --raised: light-dark(#e2e8f0, #1a2540);      /* raised controls, toggles */
  --text: light-dark(#0f172a, #e2e8f0);
  --line: light-dark(#cbd5e1, rgb(226 232 240 / 0.1));
  --selected: light-dark(#dbeafe, #1e2a4a);
  --selected-border: light-dark(#2563eb, #60a5fa);
}
```

The full variable list is at the top of `src/app.css`. Reset removes the custom CSS.

### Theme from a link

MIBoard talks only to the mihomo API, and mihomo passes on nothing from the subscription response except `subscription-userinfo`. So a provider's theme reaches the dashboard through the app that downloads the subscription and opens MIBoard:

1. The provider adds a header to the subscription response, for example `miboard-theme: https://provider.example/miboard.css`. It is a URL rather than the CSS itself, because headers are small and a URL can change its content without a new subscription.
2. The app passes that URL, or its own CSS if it already has a color scheme (for example `http://127.0.0.1:<port>/theme.css` served by the app), in the link: `#/setup?hostname=…&secret=…&theme=<url-encoded URL>`.
3. MIBoard saves the URL and the downloaded CSS in localStorage and applies the saved copy before the first frame. On every start it checks the URL again (`cache: no-cache`, so an unchanged file costs a 304). When the provider changes the file, the next start picks it up. If the check fails, the saved copy stays in use.

Rules:

- HTTPS anywhere. Any scheme from the dashboard's own origin: an app that shows MIBoard under its own scheme serves its theme next to it, for example `miboard://app/theme.css`. Plain HTTP also from loopback (`127.0.0.1`, `localhost`, `[::1]`). For a cross-origin download, the server must allow CORS (`Access-Control-Allow-Origin: *`); the request is sent without cookies. Limit: 64 KB.
- A new URL in the link replaces the old one, `theme=off` removes it, and a link without `theme` keeps what is saved.
- **Settings → Appearance → Theme from link** shows the URL and the last update, turns the theme off (the choice survives later links), checks for changes now and removes it.
- Custom CSS applies on top of the link theme, so the user's changes always win.

**Trusting CSS.** Opening a link with `theme=` automatically saves the URL and loads the theme
without a separate confirmation. The parameter leaves the address bar; its source remains
visible in settings. The server owner sees CSS requests, including the user's IP address,
and can change the theme's contents before the dashboard's next start.

CSP restricts script execution, but CSS can still hide labels and controls, cover them or
change their clickable area. External images in `url()` make network requests; attribute
selectors can tie those requests to values in the markup, such as node and group names.
CSS has no direct access to localStorage. Only load themes or paste CSS from sources you trust.

Turning the theme off stops applying its CSS, but the saved URL is still checked at startup.
To stop those requests, remove the theme in settings or open the dashboard with `theme=off`.
These rules also apply to the public dashboard on GitHub Pages.


## App installation and updates

**Settings → App and maintenance** shows the MIBoard version, update state and offline readiness. The same controls are available on the server setup screen. Use the install button when offered by the browser, or its **Install app / Add to Home Screen** menu. On iPhone and iPad, installation uses the Share menu.

Installation and service workers require **HTTPS or localhost**. An ordinary `http://192.168.1.1:9090/ui/` deployment still works as a dashboard but does not gain the offline cache. Installing the app does not bypass CORS or HTTPS/HTTP restrictions.

After a successful cache save, the shell, saved server list and app settings can open offline. Live metrics, DNS checks and core commands still require a reachable API. The worker caches only built static files: HTML, JavaScript, CSS, local fonts, icons, GeoDB and licenses. It does not cache API responses, WebSockets, authorized requests or URLs with secrets. Server profiles and the local connection journal keep their separate storage. The CDN build falls back to system fonts when its CDN is unavailable. Service workers are disabled in `npm run dev`; test them using a production build or Vite preview.

Update checks compare two independent sources:

- `version.json` at the current dashboard URL, for a newer deployment build;
- the latest stable `blagodaren/miboard` release through the public GitHub API.

Automatic checks run on startup, return to the tab, network recovery and hourly while visible and online. They are limited to one per hour. Successful GitHub results are cached for up to six hours. **Check for updates** requests fresh data manually. The GitHub request omits the controller address and secret.

Use **Update and reload** to apply the new build when it is ready. With a service worker, the browser downloads and verifies the whole build first. After every tab closes, the browser may activate a prepared worker for the next launch. A broken or partially deployed build leaves the working cache intact. The current and previous static generations are retained to support already open tabs.

### Download a release through mihomo

When a newer stable release is found, a dashboard served from the selected core's `/ui/` can download it under **Application → Updates**. Set `external-ui-url` to the latest MIBoard archive shown above. If you already use a URL pinned to an older version, update the core configuration once. For the CDN-font build, use `dist-cdn-fonts.zip` in the same URL.

Select **Update MIBoard** and confirm the URL setting. The core downloads and replaces the files. MIBoard checks `version.json` at the current dashboard URL and reloads the tab. You can opt in to automatic release downloads in the same section. The browser saves your choice for this installation. Background downloads wait for you to apply the update.

For a separately hosted dashboard, replace the files on the host first. Once the dashboard URL serves the new build, the app can apply it. Packaging validates relative manifest paths, PNG dimensions and integrity, worker/version consistency and every precache file hash in both archives.

## Overview

`#/overview` combines six metrics, a download/upload chart and top domains, outbound proxies and regions. Rankings retain closed connections within the current dashboard session and can sort by traffic or connection count. Total download/upload uses core counters; rankings use observations since the panel connected.

The chart keeps up to 24 hours of observations in the current tab, with 30-minute, 1-hour and 24-hour ranges. Reloading or reconnecting starts fresh history; gaps add no invented traffic. Regions use core destination metadata and local GeoIP, with an explicit unknown category. Overview does not request external GeoIP or DNS lookups.

### Service availability

1. Below the chart, select Popular (8 websites), API (8 hosts) or Network (14 hosts).
2. Choose a test route. `DIRECT` connects from the device running the core. `GLOBAL` and other visible groups use their current selection. The check leaves routing mode unchanged and does not simulate application rules.
3. Select **Check** to test the current category over HTTPS. The dashboard requests up to three measurements at once, with a five-second core timeout per host.

**Responded** means mihomo returned a positive delay. The median only includes successful measurements. An access denial can also respond to a HEAD request. The [mihomo delay endpoint](https://github.com/MetaCubeX/mihomo/blob/Meta/hub/route/proxies.go) does not return the site's HTTP status, exit country, subscription access, packet loss or hop count. For DNS providers the check measures HTTPS reachability only.

Opening Overview and switching categories do not start probes. The browser sends the URLs to the core without third-party API keys. [The core may record measurements in its delay history](https://github.com/MetaCubeX/mihomo/blob/Meta/adapter/adapter.go). **Stop** and leaving Overview cancel queued checks and stop waiting for replies. The core may finish requests it has already accepted. Results for each category remain visible until you change the test route or leave the page.

Run `npm run test:overview` for unit tests, `npm run test:overview:ui` with Vite running for browser checks and `npm run benchmark:overview` to compare computation times using synthetic data.

## Devices

`#/devices` groups active connections by source IP. The flow shows **device → outbound node → domain or destination IP**. Shared nodes merge; edge width represents traffic or connection count. Large graphs aggregate remaining nodes under **Other** without losing their totals.

Selecting a device filters its destinations and details: download/upload, current speeds, TCP/UDP, processes, rules, inbounds and destination addresses. Search covers IP, local name, domain and process. Updates can be paused. Local names are stored separately for each server in this browser; an empty name removes the label.

In the active view, closed connections disappear. Historical ranges use the journal described below. IPv4 and IPv6 addresses of one physical device may appear separately. IP addresses do not identify a MAC, device model or OS. No extra server, LAN scan or external identity service is used.

Tests: `npm run test:devices`; with Vite running, `npm run test:devices:ui`.

## Proxies and providers

`#/proxies` has **Groups** and **Providers** tabs. `#/proxies?tab=providers` opens providers directly; navigation preserves filters and open groups and supports browser history.

**Show hidden groups** includes groups marked `hidden` by the core. The dashboard remembers your choice. When you follow a link to a hidden group, turn this option on to open it.

Groups occupy two or three columns on wide screens. Node cards show protocol and latency, including provider nodes. **Settings → Appearance** offers large or compact cards and compact, tall or unlimited group lists. Long compact/tall lists scroll inside each group on wide screens; narrow screens keep natural height. Preferences apply immediately and persist in the browser.

Each group sorts nodes by configuration order, latency, name or protocol, with either direction. Preferences are per server and group. Unmeasured or failed nodes follow measured nodes. Manual Compatible nodes, nested groups, DIRECT and REJECT remain at the start in their original order; HTTP/File/Inline-provider nodes are sorted even when also included in `/proxies`.

**Apply node to all** selects the current group's exact selected entry in other groups of the current server, including collapsed, search-hidden and GLOBAL groups. It can copy a nested group name. Automatic groups, missing members and cyclic choices are skipped; other group sorting remains unchanged. A notification explains changes, skips and errors. Repeated actions are blocked until the operation finishes.

Notifications last eight seconds; hover, keyboard focus and a hidden tab pause dismissal. They can also be closed manually. Tests: `npm run test:proxy-sort`, `npm run test:proxy-sort:ui`, `npm run test:proxy-selection` and `npm run test:proxy-selection:ui`.

Provider cards show source, node counts and states, refresh time and reported subscription usage, remaining allowance and expiration. Their node tables support search, protocol filters, sorting and pages of 50 rows. Missing tests are marked untested, and missing limits are not inferred. Refresh succeeds only after metadata is fetched again. Provider health checks use the core's provider configuration and do not change the dashboard's latency settings. Leaving the tab stops waiting, although the core may finish an already started operation.

**Proxy stability** runs ten sequential HTTP checks of a selected leaf node using the configured URL and timeout. It shows median, p95, min/max, individual measurements and failures. This is a short manual series, not continuous monitoring or packet-loss measurement. Cancellation preserves finished results; an unfinished request is not counted as a failure.

Tests: `npm run test:stability`, `npm run test:providers` and `npm run test:providers:ui`.

### Latency checks

Without independent testing, **Test all** covers all leaf proxies, including hidden groups and provider nodes, at up to five concurrent checks. Built-in DIRECT, REJECT and other service types are excluded. With independent testing, it checks all nonempty non-GLOBAL groups by default, at up to three groups concurrently; the leaf-check limit remains five. Search and collapsed groups do not limit the run.

**Groups for bulk testing** selects a subset. Regular mode checks the union of its leaf nodes; independent mode checks each selected group with its own URL. Selection is per server, while manual group checks remain available. Same-name nodes from different providers are separate targets. When a group's member name cannot identify its provider, the core resolves group checks; choose the provider explicitly for individual diagnostics.

Each group shows a latency distribution across unique nodes: low, medium, high and no response/measurement. Search does not change the denominator. During a check the bar becomes progress. Failed nodes show a neutral dash, rather than a misleading high-latency result. Clicking latency rechecks only that node without selecting it. Group icons come from core metadata and fall back to the shared icon when unavailable. Tests: `npm run test:proxy-actions`.

**Settings → Proxies → Latency** chooses who schedules checks. The core mode submits one group request. The panel mode schedules individual API requests for Selector, LoadBalance and Smart groups, at up to five concurrent leaf checks; other types, including URLTest and Fallback, remain core-managed. Testing a pinned group in panel mode unpins it first. In both modes, the core performs the network measurement. Provider nodes use their provider API.

Defaults are panel mode, `https://www.gstatic.com/generate_204` and a 5000 ms timeout. Saved older preferences remain until reset. The allowed configured timeout is 1–32767 ms. Individual checks use it directly; bulk leaf tests cap it at 2000 ms, while core group tests use at least 5000 ms. These are HTTP proxy checks, not ICMP pings. Yellow/red thresholds persist in this browser.

Independent mode uses the group's configured URL when present, with its separate `extra[url]` history. Otherwise the shared URL and selected leaf history apply. Automatic URLTest groups may use their own configured URL even when a shared URL is supplied. Cards and sorting read the same history; different URLs remain separate. A nested group's result does not overwrite its selected leaf's independent measurement, and late group responses cannot replace a newer individual result.

Panel mode deduplicates the same node/URL/timeout within a bulk run, including IPv6. A new manual run sends new requests. Core-managed checks run group members in parallel; panel mode provides the five-request concurrency limit for large groups.

**IPv6 test** tries `https://ipv6.google.com/generate_204` before the primary check. A panel queue slot performs both requests in sequence; the IPv6 leaf timeout is always 2000 ms. Core mode performs the IPv6 group request, then the primary group request, with the group timeout. IPv6 results are separate and never replace primary latency. Nested groups resolve to selected leaves; cycles and missing selections do not imply IPv6 success. Automatic group results reflect the core's own URL behavior.

`unified-delay` comes from the core. With it enabled, a repeated check excludes the handshake. With it disabled, the check includes connection establishment. The panel shows the core's value and reports missing status as unknown.

Tests: `npm run test:latency` and `npm run test:latency:ui`.

## Prizrak-Core

[Prizrak-Core](https://core.prizrak.app/api/) capabilities are detected from `/configs` fields or Smart groups. Standard mihomo continues without these controls.

- **Connection and core → Prizrak-Core** shows LightGBM auto-update, its interval and model URL; the model update action runs through the core.
- Smart history can be cleared for every configuration or one filename without its extension, with confirmation.
- Expanded Smart groups show reported LightGBM/collector settings, sample share, ASN preference, latency tolerance and policy priority. Node weights are core scores from 0–100 with usage frequency, not selection probabilities.
- Switching a Smart connection's node marks the current node blocked for that site and closes the connection. A new connection lets the core choose again; another usable node may not exist.

Smart/LightGBM settings are read-only in this API: PATCH `/configs` does not accept them. Edit YAML and reload configuration to change them. A collector size is shown only when positive because some core versions always report zero.

Tests: `npm run test:backends` and `npm run test:prizrak`. For the manual PowerShell fixture, set `$env:PRIZRAK='1'` before `npm run mock`.

## Geography

`#/geography` maps destination countries using Equal Earth. Switch connection count/traffic, select a country to inspect hosts or pause updates. Country cards show total/download/upload and connection counts; their own switch controls ranking. Shares use identified countries. Six cards show initially; **Show all** reveals the rest. Card and map selection stay linked.

The wheel zooms around the pointer; dragging pans. Buttons zoom from 1× to 8× and reset the world. Keyboard controls: `+`/`−`, arrows and `0`/`Home`; an optional pan pad supports tapping. Repeated WebSocket frames do not inflate counts, and closed connections disappear from the active view.

Resolution order is core `metadata.destinationGeoIP`, then public `destinationIP` in local DB-IP Country Lite, then DNS through the connected core's `/dns/query` and that local database. IPv4 and IPv6 are supported. Private, service and fake-IP ranges are not geolocated. A missing/fake IP with a hostname triggers A and, if needed, AAAA; TTL-based caching and a four-request concurrency limit apply. Real private destination addresses do not trigger DNS. Unresolved entries remain unknown.

Proxy location, `remoteDestination` and domain suffixes are not destination geolocation evidence. DNS-derived countries are labeled estimates of the core's current DNS answer, which can differ from an address resolved by an exit proxy. Active traffic sums each currently open connection's lifetime download/upload, not all historical requests.

Map data and GeoDB are local; external map/IP lookup services are not called. The country database loads on demand, is about 845 KiB and needs no runtime dependency. The shipped DB-IP Country Lite snapshot is November 2026, under [CC BY 4.0](../public/geodb/NOTICE.md). Required attribution appears on the map. `public/geodb/manifest.json` records the original CSV URL, SHA-256, release month and snapshot date. GeoIP estimates a server's country, not an anycast node's proven physical location.

Update with `npm run update:geodb -- YYYY-MM`, rebuild and reload. Natural Earth outlines are [public domain](../src/lib/data/NOTICE.md); regenerate with `npm run generate:map` (network access is needed only for generation). Tests: `npm run test:geography`; with Vite running, `npm run test:geography:ui`.

### Database comparison

The [comparison report](../reports/geodb-comparison-2026-11-08.html) uses one DNS snapshot for both databases, IPv4/IPv6 results, control data-center references and a separate Discord anycast case. On 20 control IPs in ten countries, DB-IP matched the stated country 20 times and server-country 18 times. Discord's ten addresses changed from CA to US, but have no independently confirmed country and are excluded from the score. This small sample is not a measurement of global accuracy.

The adjacent JSON contains DNS responses and hashes. Replay snapshots in `reports/baselines/` include DB-IP November 2026 (CC BY 4.0) and server-country 2026-11-08 (PDDL 1.0); they are excluded from release archives.

```sh
npm run compare:geodb -- --baseline reports/baselines/dbip-2026-11/country.bin.gz --baseline-manifest reports/baselines/dbip-2026-11/manifest.json --candidate reports/baselines/server-country-2026-11-08/country.bin.gz --candidate-manifest reports/baselines/server-country-2026-11-08/manifest.json --dns-snapshot reports/geodb-comparison-2026-11-08.json --out reports/geodb-comparison-replay
```

Remove `--dns-snapshot` to make fresh DNS requests from this comparison script, not from the application.

## IP and domain analysis

`#/analysis` groups traffic by domain, destination IP, outbound proxy, application and destination ASN. Applications are distinguished by device, process path/name and UID. Unknown processes and ASNs remain separate categories; routers generally cannot identify processes on other devices. Search, sorting, node filters and expandable rows connect related domains and addresses. GeoIP/ASN comes from reported core metadata.

**Inbound traffic** groups the same session totals by inbound, TCP/UDP transport or user. Identical user names on different inbounds remain separate; missing metadata is unknown. Transport here is the connection's network, not the outbound proxy protocol.

**Export domains** writes one unique domain per TXT line. It covers the full filtered analysis selection and proxy/IP, device or rule details, including entries beyond the visible page/top list. IP addresses and full URLs are excluded.

Session analytics live in memory and include closed observed connections. The first snapshot establishes starting counters: traffic before the panel connected is excluded. Reloading, switching server or **New session** resets observations. Brief connections between snapshots can be missed. The limit is 20,000 connections per session, with a visible truncation warning. Test: `npm run test:analysis`.

**Domain diagnostics** asks the core's DNS and compares a hostname with active and journaled connections. It shows observed rules, proxy chains and destination IPs. Without an observed connection, DNS answers and rule lists do not predict the route; a shared IP is not proof of a shared route. A pasted HTTP(S) URL is reduced to its hostname. Test: `npm run test:diagnostics`.

DNS types include A, AAAA, CNAME, MX, TXT, NS, SOA, PTR and CAA. A PTR input may be IPv4/IPv6 and is converted to a reverse name. Question, Answer, Authority, Additional and reported flags are shown. Timing measures the panel's request; the API does not identify the actual upstream or a cache hit.

## Connections and journal

**Connections** has active and closed views, with search across host, device, IP, port, process, inbound and proxy. Connections appear as cards by default; a switch selects the table layout. The layout is saved in this browser, while the sort field and direction are remembered separately for active and closed connections. Cards use a sort selector and direction button; the table uses column headers. In table layout, **Columns** toggles type, process, Sniff Host, source/destination, inbound, DNS mode, providers and peak rates, with browser persistence.

Click the host or info control to open details and copyable JSON: endpoints, routing/providers, rule, rates/volumes, process, GeoIP/ASN and other core metadata. Active JSON retains received fields; closed records show the saved known-field subset. Missing data is not reconstructed. If a connection disappears while open, its final snapshot remains with a status label. Tests: `npm run test:connections` and `npm run test:connections:ui`.

Closed records persist in IndexedDB separately for each server. **Settings → Data → Connection journal** offers 1 hour, 24 hours (default), seven days or off, plus clear. The limit is 5,000 records per server. The journal sees only connections captured by an open panel. A disconnection alone does not close records; disappearance after recovery is marked as an observation gap. Last-seen time is not the server's exact closure time. Unavailable storage is reported as tab-memory-only history. Test: `npm run test:journal`.

**Geography** and **Devices** can add observed journal entries from 1 hour, 24 hours or seven days. Filtering uses last observation, within the configured retention. Volumes are lifetime counters of selected connections, not hourly traffic or bytes strictly inside that period. Live snapshots override their journal copy; reused IDs with different start times remain distinct. Historical map entries do not substitute today's DNS answers for past destination addresses.

## Settings transfer and sync

**Settings → Data → Settings transfer** exports server profiles, device names, group sorting, latency preferences, bulk-test selections, language, theme, card size, group height, capture mode, expanded groups, connection columns, connection layout and sorting, mobile navigation order, collapsed sidebar state, custom CSS, subscription alerts and per-server journal retention. Secrets are excluded by default and require an explicit opt-in. Journal entries, alert acknowledgements and mihomo configuration are excluded.

Import validates first and previews replacements. Applying merges records; an absent or empty secret never erases the stored one. It does not switch the live connection. Reload is explicit for applying interface preferences. Test: `npm run test:settings-transfer`.

Custom CSS is applied only when **Import custom CSS from this file** is checked in the preview.
Otherwise the current CSS is kept. Only enable this for files you trust; CSS can hide controls
and load external resources. Older backups without the new preferences leave their current values intact.

Core sync stores device names, the current core's group sorting, subscription alert preference, journal retention and interface preferences at `/storage/miboard.settings.v1`, including connection layout and sorting, mobile navigation order and collapsed sidebar state. Server profiles, controller URLs, secrets, journal records, custom CSS and link themes are excluded. Save/load are explicit, with previews and conflict rechecks. A conflict requires a fresh preview. The API provides no atomic concurrent-write lock, so a save is verified by reading it back.

## Rules

`#/rules` shows traffic share, rule ranking, the ten top domains of the selected rule and routing chains. Selecting a rule updates domains/routes; panorama includes all rules. The graph supports policy filtering, zoom/pan and paused snapshots.

Volumes sum lifetime download/upload of **currently open connections**, including bytes before the panel opened. Closed connections disappear. This differs from accumulated **IP & domains** session analytics. An interrupted stream retains its last snapshot with an explicit notice.

Click a RuleSet name for source, payload type, record count, format and update time. `/providers/rules` is fetched on first expansion and retained until leaving the page. Inline rules have full-list search with the first 200 matches displayed. HTTP/File sets expose metadata only; inspect their source file for contents. Unsupported APIs or missing sets explain the problem inside the expanded row while the list remains usable.

When the core supplies `index` and `extra`, the list includes match/mismatch counters, last check time and temporary disabling. Sorting preserves server indices. The panel rechecks identity before PATCH and confirms the resulting state with GET. These counters measure rule checks, not traffic. Reloading configuration resets them and temporary disabling. Cores without these fields keep the ordinary rule list.

Tests: `npm run test:rules` and `npm run test:rules:analytics`.

## Core and node diagnostics

Click a node protocol or its provider-table name for diagnostics. For ambiguous same-name group entries, select the provider first. Latency histories are split by URL; a generic history with unknown URL stays separate. The chart, timestamps, median and failures use measurements already held by the core. Reported UDP/UOT/XUDP/TFO/MPTCP/SMUX, interface and dialer-proxy describe adapter configuration, not tested reachability.

**Settings → Connection and core → Core status** shows memory with up to five minutes of observations while this screen is open, network/TUN settings and geodata sources. It is read-only; unavailable fields remain unavailable.

Expandable sections show the actual core log level, TCP keep-alive, LAN restrictions and usernames, TUN routes and exclusions by network, interface, application, UID, MAC and port, plus TUN transport settings. These are configured values; their effects depend on the OS, TUN and routing settings. Lists initially show five entries and expand to reveal the rest. Passwords and raw SS/VMess/TUIC inbound configurations are not displayed.

**Memory profiles** downloads heap or allocations snapshots in Go pprof format, only on request. The core must support pprof and have been started with `log-level: debug`. The panel does not enable debug or force garbage collection. Downloads are limited to 32 MB and canceled on navigation or controller changes. Files are saved locally.

**Logs** requests structured output and also accepts the legacy format. A connection failure before the first valid record triggers one fallback to legacy output. Rows show the core-provided time, falling back to browser receipt time when absent. Expand a row for both available times and extra fields. Search covers messages and fields; field-specific filtering appears only when fields are available. Standard mihomo may return an empty field list. The subscription level does not change the core's logging configuration.

Expanded proxy groups show `emptyFallback` as the exit used when the core's filtered node list is empty. Its active state is not inferred from `all` or `now`, because the core may already insert that fallback into the list. Filtering cards in the panel does not activate it.

Subscription warnings are on by default and configurable per server. They warn below 10% allowance or within three days of expiry, with separate exhausted/expired states. Metadata refreshes every ten minutes while visible without launching health checks. Duplicate warnings are suppressed across reloads and multiple providers are grouped. A closed dashboard does not monitor subscriptions.

Tests: `npm run test:api-tools` and `npm run test:api-tools:ui`. Browser scenarios use isolated mocks, never the user's controller.

## Runtime settings, upgrades and multiple cores

**Settings → Connection and core → Runtime settings** edits the core log level, IPv6,
sniffing, concurrent TCP connections and HTTP, SOCKS, mixed, redirect and TProxy ports.
Only fields reported by the core are available. Inputs are validated before sending,
port changes require confirmation, and `/configs` is reread to verify the result.
These are process settings: PATCH does not save YAML, and restarting or loading a profile
can replace them. Port 0 disables that listener.

**Application and maintenance → Core upgrades** updates the executable, UI or geodata
through `POST /upgrade`, `/upgrade/ui` and `/upgrade/geo`. Sources come from core
configuration; availability depends on the core build and filesystem permissions.
Updating UI can install a different dashboard if `external-ui-url` points to one.
Updating the core's geodata does not replace MIBoard's separate local Geography database.
A lost response is not treated as confirmed success: availability and version are checked
again, and reloading the UI remains an explicit action. An installed PWA may retain the old
shell in its service worker; check for an application update in the same settings section.

**Cores** (`#/fleet`) checks saved profiles on demand for version, configuration access,
connections and traffic counters without switching the active connection. Selected profiles
support changing mode, closing connections and reloading configuration. Confirmation identifies
the profiles; results and errors remain separate for each core. Cancellation stops remaining
commands, while an already sent request may have completed. This uses multiple external
controllers without adding an application server.

## Scenes, group links and URL checks

**Proxies → Node scenes** stores up to 20 named scenes per controller in browser localStorage.
A scene preserves exact group choices, including a nested group rather than its selected leaf.
Selector, Fallback and URLTest groups support restoration; when the core reports `fixed`,
automatic groups preserve their pin or automatic-selection state. Preview identifies missing
nodes, unsupported groups, unchanged choices and possible selection loops. Commands run
sequentially in a safe order; partial success is not rolled back. Scenes can be deleted
with confirmation or exported as JSON.

Scenes can be explicitly pushed to the core and pulled in another browser through
`/storage/miboard.scenes.v1`. Push replaces the shared copy; pull replaces local scenes,
after a preview. State is rechecked before writing and read back afterwards. The document
limit is 128 KiB; the API has no atomic concurrent-write lock. Mihomo limits the whole
`/storage` store to 1 MiB and evicts older keys when full, including other panels' data.
The per-document limit does not reserve space. Cores without `/storage`
can still use local scenes.

The link button in a group header copies `#/proxies?group=<name>`, expanding that group
and scrolling to it. Active `hideMode`, `disableUpgradeCore` and `disableTunMode` flags
are kept before `#` so they survive reloads. Connection parameters, secrets and themes
are excluded; it uses the recipient browser's connection. The dashboard's own address remains in the link.

**Check URLs through nodes** builds a matrix of up to five URLs and twenty nodes, including
provider-only nodes. At most three requests run concurrently, the timeout is configurable
from 100 to 30000 ms, and remaining checks can be cancelled. The core sends HEAD requests.
An RTT result does not prove that a website loads in a browser: the endpoint does not return
HTTP status, redirect chains or page content. **Inspect this domain** opens the existing DNS
diagnostics and observed routing. DNS uses the core resolver rather than the selected node;
latency checks do not simulate routing-rule evaluation.

## Hourly history and shared daily snapshots

**History** (`#/history`) retains up to 30 days of hourly traffic increments in IndexedDB,
separately by core, device and destination domain/IP. This is separate from the closed-connection
journal. The first snapshot, counter resets and recovery after a gap establish a new baseline;
missing traffic is not reconstructed. Allocation across an hour boundary is estimated from
the observation interval. A missing hour does not mean zero traffic.

Storage is bounded to 24 entries per hourly dimension, including **Other**, and 10000 connections
per processed snapshot. Smaller destinations are aggregated, so this is not a complete billing
record. One tab records for each core within a browser to avoid duplication. If IndexedDB is
unavailable, the UI reports tab-memory-only storage. The browser may remove site data;
requesting persistent storage is not a substitute for a backup.

**Clear history** deletes all local hourly history for the selected core after confirmation,
regardless of the displayed date range. Other cores and shared daily snapshots are kept.
Open tabs refresh their view, and new observations start from a fresh baseline. If browser
storage is unavailable, the action clears only this tab's temporary history.

A **named daily snapshot** can be saved on the core and read in another browser using its
collector code. Days use UTC and snapshots are limited to 128 KiB. Replacing a snapshot requires
reading it first, checking conflicts and verifying the saved result. Different browsers'
snapshots are displayed separately and **never added together**, because they may observe
the same traffic. Sharing requires core support for `/storage`.

## System notifications and subscription forecasts

**Settings → Application and maintenance → System notifications** requests browser permission
and provides a test notification. HTTPS or localhost and a supported browser are required.
Events cover an unavailable core, a failed node, subscription allowance and expiry.
A node alert requires two new failed checks after a successful check; a previously connected
core must remain unavailable for 15 seconds. Detection works only while the dashboard is
executing and receiving data. Browsers may suspend background tabs; installing the PWA does
not provide continuous monitoring.
Core notifications identify their source host and path. Clicking one opens **Cores**,
so an alert cannot open an unrelated node's details after the active connection changes.

Provider cards show **Quota forecast**, estimating remaining days from changes in
`subscriptionInfo` and the provider's `updatedAt` timestamp. At least two provider updates
15 minutes apart are required. Rereading cached core metadata does not create a fresh sample.
Data older than three days prompts a provider update; no depletion date is invented when
there is no observed usage. Renewal, quota changes or a usage reset restart the calculation.
The visible panel reads metadata every ten minutes; disabling subscription warnings does not
disable this sampling.
The forecast accounts for subscription expiry and does not treat panel-observed traffic
as the subscription's complete usage.

## Filtered closing, exports and keyboard shortcuts

In **Connections**, the exact filter suggests device IPs, domains, destination IPs and nodes from the current list.
Choose a suggestion or enter a value to see matching connections. You can close the matches. Confirmation captures the IDs at that moment; connections
created later are excluded. Progress and partial failures are reported, and remaining commands
can be stopped. Client applications may immediately reconnect.

Connection CSV and log CSV/TXT exports include the entire filtered selection captured by the
panel, including rows outside the visible viewport or page. Export does not retrieve missing
history from the core. Files may contain observed addresses and messages. Large active-connection
tables use virtualization: all matches remain accessible by scrolling while only part of the
table is rendered at a time.

Outside input fields and dialogs, `/` focuses search, `Alt+1…9` switches sections, and `?`
opens shortcut help. Keyboard shortcuts do not execute core commands.
