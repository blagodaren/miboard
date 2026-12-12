# Журнал изменений

## [0.2.3] — 2026-12-12

### Русский

- На «Обзоре» под графиком появилась «Доступность сервисов». Выберите одну из трёх категорий и маршрут, затем нажмите «Проверить». Для 30 адресов доступны статус и время ответа по HTTPS. В сводке видны число ответивших сервисов и медиана задержки. Проверку можно остановить.
- Панель быстрее обновляет рейтинги, график трафика и журнал при большом числе соединений. При обрыве связи вместо устаревшей скорости отображается прочерк.
- Переключение режима маршрутизации защищено от запоздалых ответов ядра. При проверке URL и применении сцен панель блокирует конфликтующие действия с прокси.
- Исправлены сохранение и удаление профилей при сбоях хранилища. Соединения без прироста трафика больше не занимают места активных доменов и устройств в почасовой истории.

### English

- **Service availability** is now available below the Overview chart. Choose a category and a route, then select **Check**. The three categories cover 30 HTTPS hosts. Each row shows the status and response time, and the summary shows how many hosts responded and the median delay. You can stop a check in progress.
- Rankings, the traffic chart and the connection journal update faster in large sessions. The panel shows a dash instead of a stale transfer rate when the stream disconnects.
- Late controller responses no longer undo routing mode changes. The dashboard prevents conflicting proxy actions during URL checks and scene changes.
- Fixed profile saving and removal when browser storage fails. Idle connections no longer crowd active domains and devices out of hourly history.

## [0.2.2] — 2026-11-24

### Русский

- В «Настройки → Приложение и обслуживание → Приложение → Обновления» кнопка «Обновить MIBoard» загружает новый стабильный релиз через ядро mihomo, которое обслуживает открытую панель. Ядро скачивает архив из `external-ui-url`. MIBoard проверяет версию по адресу панели и перезагружает вкладку.
- В том же блоке можно включить фоновую загрузку для этой установки. Чтобы применить готовую сборку, нажмите «Обновить и перезагрузить».
- Для первого перехода с 0.2.1 укажите в `external-ui-url` [адрес последнего архива](https://github.com/blagodaren/miboard/releases/latest/download/dist.zip) и примените конфигурацию mihomo. В «Обновления ядра» нажмите «Обновить панель на ядре». После загрузки нажмите «Перезагрузить панель».

### English

- In **Settings → App and maintenance → Application → Updates**, **Update MIBoard** downloads a newer stable release through the mihomo core that serves the open dashboard. The core downloads the archive from `external-ui-url`. MIBoard verifies the version at the dashboard URL and reloads the tab.
- You can enable background downloads for this installation in the same section. Select **Update and reload** to apply the prepared build.
- To upgrade from 0.2.1, set `external-ui-url` to the [latest archive](https://github.com/blagodaren/miboard/releases/latest/download/dist.zip) and apply the mihomo configuration. Under **Core updates**, select **Update hosted dashboard**. Select **Reload dashboard** when the download finishes.

## [0.2.1] — 2026-11-22

### Русский

- В разделе «Прокси» переключатель «Показывать скрытые группы» открывает доступ к группам, которые ядро обычно скрывает. Выбор сохраняется в браузере и переносится при экспорте, импорте и синхронизации настроек.
- В «Соединениях» точный фильтр предлагает IP устройств, домены, адреса назначения и узлы из текущего списка. Для известных устройств рядом с IP отображается имя. Значение по-прежнему можно ввести вручную.
- В «Обзоре» шесть показателей собраны в одну сводку. Подписи переносятся на узких экранах, а строки рейтинга разделены линиями. График входящего и исходящего трафика остаётся в центре страницы.
- Уплотнены списки прокси, устройств и журналов. На телефоне выбранный узел виден под именем группы, а на широком экране панели инструментов прокси занимают две колонки.

Спасибо [@prettyleaf](https://github.com/prettyleaf) за [PR #11](https://github.com/blagodaren/miboard/pull/11) и [PR #12](https://github.com/blagodaren/miboard/pull/12).

### English

- In Proxies, **Show hidden groups** reveals groups normally hidden by the core. The preference persists in the browser and transfers through settings export, import and sync.
- The exact filter in Connections suggests device IPs, domains, destination addresses and chain nodes from the current list. Known devices show their names alongside their IPs. Manual entry remains available.
- Overview brings six metrics into one summary. Captions wrap on narrow screens and dividers separate ranking entries. The chart shows download and upload traffic together.
- Proxy, device and log lists use less space. On phones the selected node appears below the group name. On wider screens proxy tools share two columns.

Thanks to [@prettyleaf](https://github.com/prettyleaf) for [PR #11](https://github.com/blagodaren/miboard/pull/11) and [PR #12](https://github.com/blagodaren/miboard/pull/12).

## [0.2.0] — 2026-11-17

### Русский

- Соединения автоматически показываются карточками на экранах уже 768px и таблицей
  на более широких экранах. Ручной выбор вида сохраняется в браузере.
- Все 15 полей соединений поддерживают сортировку. Выбранное поле и направление
  сохраняются при переходе между таблицей и карточками, изменении ширины экрана
  и перезагрузке; настройки переносятся через экспорт, импорт и синхронизацию.
- Числа в адресах, портах и названиях процессов сортируются в естественном порядке.
  Повторное использование правил сравнения ускоряет обновление больших списков.
- В мобильной шапке режим маршрутизации выбирается в компактном списке.
  В настольном меню и настройках остаются полные переключатели.
- Выровнены отступы карточек и размеры элементов управления. Поле сортировки
  помещается в ширину телефона, включая длинные названия.

Спасибо [@prettyleaf](https://github.com/prettyleaf) за [PR #9](https://github.com/blagodaren/miboard/pull/9).

### English

- Connections automatically use cards below 768px and a table on wider screens.
  An explicit layout choice remains saved in the browser.
- All 15 connection fields support sorting. The field and direction persist across
  table/card switches, viewport changes and reloads, and transfer through settings
  export, import and synchronization.
- Numbers in addresses, ports and process names sort naturally. Reusing comparison
  rules speeds up live updates for large connection lists.
- The mobile header uses a compact routing-mode dropdown. The desktop sidebar
  and Settings retain their full switchers.
- Card spacing and controls are aligned. The sort field fits phone widths,
  including long field names.

Thanks to [@prettyleaf](https://github.com/prettyleaf) for [PR #9](https://github.com/blagodaren/miboard/pull/9).

## [0.1.10] — 2026-11-16

### Русский

- Экспорт, импорт и синхронизация сохраняют вид и сортировку соединений, порядок
  мобильной навигации и свёрнутую боковую панель. Свой CSS переносится через файл
  с отдельным выбором при импорте; синхронизация через ядро CSS не передаёт.
- В «Истории» можно удалить локальную почасовую историю выбранного ядра с подтверждением.
  Данные других ядер и опубликованные суточные снимки сохраняются.
- Ссылки подключения поддерживают `hostname` с портом и ограничивают длину `label`.
  Скопированные ссылки на группы сохраняют флаги встраивания без secret и параметров темы.
- Темы по ссылке поддерживают собственную схему приложения при совпадении origin
  с панелью, например `miboard://app/theme.css`. Исправлена проверка адресов
  с прописными буквами в имени хоста; другая схема, хост или порт не считаются своим origin.
- Уточнены доверие к внешнему CSS и автоматическое подключение тем по ссылке.
  В таблицу возможностей README добавлены «История» и «Ядра».

Спасибо [@legiz-ru](https://github.com/legiz-ru) за [PR #8](https://github.com/blagodaren/miboard/pull/8).

### English

- Export, import and sync preserve connection layout and sorting, mobile navigation
  order and collapsed sidebar state. Custom CSS transfers through files with an explicit
  import choice; core settings sync does not transfer CSS.
- History can clear the selected core's local hourly history after confirmation.
  Other cores' data and shared daily snapshots are preserved.
- Connection links accept a port in `hostname` and limit `label` length.
  Copied group links preserve embedding flags without secrets or theme parameters.
- Link themes support an application's custom scheme when their origin matches
  the dashboard, for example `miboard://app/theme.css`. Fixed validation of URLs
  with uppercase host names; a different scheme, host or port is not treated as the same origin.
- Documented trust in external CSS and automatic link-theme loading.
  Added History and Controllers to the README feature table.

Thanks to [@legiz-ru](https://github.com/legiz-ru) for [PR #8](https://github.com/blagodaren/miboard/pull/8).

## [0.1.9] — 2026-11-15

### Русский

- Соединения показываются карточками или таблицей; выбор сохраняется в браузере.
  Сортировка запоминается отдельно для активных и завершённых соединений.
- Мобильная панель содержит четыре выбранных раздела и меню «Ещё».
  Порядок разделов настраивается во «Внешнем виде»; боковая панель на компьютере
  сворачивается до значков и сохраняет своё состояние.
- Добавлены свой CSS и темы по ссылке `theme=<url>`. Сохранённая тема применяется
  при запуске и проверяется на обновления; при ошибке загрузки остаётся кешированная
  копия. Тему можно отключить, удалить или сбросить через `theme=off`.
- Большие списки карточек сохраняют содержимое при прокрутке и клавиатурный фокус
  при обновлениях. Меню «Ещё» корректно закрывается с возвратом фокуса.
  Навигация загружается после подключения к контроллеру, уменьшая начальную загрузку.

Спасибо [@prettyleaf](https://github.com/prettyleaf) за PR
[#3](https://github.com/blagodaren/miboard/pull/3),
[#4](https://github.com/blagodaren/miboard/pull/4),
[#5](https://github.com/blagodaren/miboard/pull/5) и
[#6](https://github.com/blagodaren/miboard/pull/6).

### English

- Connections can be displayed as cards or a table, with the choice saved in the
  browser. Active and completed connections remember their sorting separately.
- The mobile bar contains four selected sections and a More menu. Section order
  is configurable under Appearance; the desktop sidebar can collapse to icons
  and remembers its state.
- Added custom CSS and themes passed through `theme=<url>`. Saved themes apply
  at startup and check for updates; failed downloads retain the cached copy.
  Themes can be disabled, removed, or cleared with `theme=off`.
- Large card lists retain their content while scrolling and keyboard focus during
  live updates. The More menu closes correctly and restores focus.
  Navigation loads after connecting to a controller, reducing the initial load.

Thanks to [@prettyleaf](https://github.com/prettyleaf) for PRs
[#3](https://github.com/blagodaren/miboard/pull/3),
[#4](https://github.com/blagodaren/miboard/pull/4),
[#5](https://github.com/blagodaren/miboard/pull/5) and
[#6](https://github.com/blagodaren/miboard/pull/6).

## [0.1.8] — 2026-11-15

### Русский

- Ссылки подключения поддерживают `label`: название для нового профиля без изменения
  имени уже сохранённого сервера. Параметр удаляется из адресной строки вместе с secret.
- `disableUpgradeCore=1` (или `=core`) скрывает обновление ядра, оставляя обновления UI
  и geo-баз; `disableTunMode=1` (или `=tun`) скрывает переключатель TUN. Флаги действуют
  до перезагрузки страницы; для сохранения после перезагрузки передавайте их перед `#`.
  Они скрывают элементы интерфейса, но не ограничивают API ядра.
- Адрес IPv6 в `hostname` поддерживается как со скобками (`[::1]`), так и без них (`::1`).

Спасибо [@legiz-ru](https://github.com/legiz-ru) за [PR #2](https://github.com/blagodaren/miboard/pull/2).

### English

- Connection links support `label`: a name for a new profile without changing an existing
  server's name. The parameter leaves the address bar together with the secret.
- `disableUpgradeCore=1` (or `=core`) hides core updates while keeping UI and geodata
  updates available; `disableTunMode=1` (or `=tun`) hides the TUN switch. Flags remain
  active until the page reloads; put them before `#` to preserve them across reloads.
  They hide interface controls without restricting the core API.
- IPv6 addresses in `hostname` work both with brackets (`[::1]`) and without them (`::1`).

Thanks to [@legiz-ru](https://github.com/legiz-ru) for [PR #2](https://github.com/blagodaren/miboard/pull/2).

## [0.1.7] — 2026-11-13

### Русский

- **Управление ядрами.** Изменение уровня логов, IPv6, sniffing, параллельных TCP-подключений
  и портов; обновление ядра, UI и геобаз через поддерживаемые API. Раздел «Ядра» показывает
  сохранённые контроллеры и выполняет выбранные массовые действия с результатом по каждому
  профилю. Изменение текущих настроек не сохраняет YAML; доступность команд зависит от ядра.
- **Прокси и диагностика.** Именованные сцены выбора нод с предпросмотром, экспортом
  и обменом через `/storage`, прямые ссылки на группы и матрица проверки URL через ноды.
  Результат проверки — задержка HEAD-запроса ядра, а не подтверждение открытия страницы
  в браузере; рядом доступны DNS-диагностика и наблюдавшиеся маршруты.
- **История и подписки.** До 30 дней почасовых приращений трафика в IndexedDB по ядрам,
  устройствам и доменам; именованные суточные снимки для обмена через `/storage`.
  Пропуски наблюдения видны, снимки разных браузеров не суммируются. Прогноз квоты
  использует свежие обновления метаданных подписки и учитывает сброс расхода и срок окончания.
- **Действия и уведомления.** Закрытие соединений по точному фильтру с подтверждением
  списка, прогрессом и отменой оставшихся запросов; экспорт соединений в CSV и логов
  в CSV/TXT; горячие клавиши. Системные уведомления сообщают о недоступности ядра,
  падении ноды и состоянии подписок после разрешения браузера. Наблюдение и накопление
  истории работают, пока панель исполняется; установка PWA не включает постоянный мониторинг.
- **Надёжность и адаптивность.** Словари языков загружаются отдельно, уменьшены затраты
  на сохранение журнала и обновление логов, длинные таблицы соединений и правил
  виртуализированы. Добавлена Content Security Policy. Исправлены перенос кнопок
  подтверждения, длинные заголовки диалогов, раскрываемые строки аналитики и прокрутка
  таблиц на узких экранах; форма настройки
  задержки адаптируется к доступной ширине контейнера.

### English

- **Core management.** Edit log level, IPv6, sniffing, concurrent TCP connections and ports;
  update the core, UI and geodata through supported APIs. The Cores page shows saved
  controllers and runs selected batch actions with per-profile results. Runtime changes
  do not save the YAML configuration; available commands depend on the core.
- **Proxies and diagnostics.** Named node-selection scenes with previews, export and
  sharing through `/storage`, direct links to groups and a URL-by-node check matrix.
  Checks report the latency of a core HEAD request, not whether a page opens in a browser;
  DNS diagnostics and observed routes are available alongside them.
- **History and subscriptions.** Up to 30 days of hourly observed traffic deltas in IndexedDB
  by core, device and domain, with named daily snapshots shared through `/storage`.
  Observation gaps remain visible, and snapshots from different browsers are not added
  together. Quota forecasts use fresh subscription metadata updates and account for
  usage resets and expiration dates.
- **Actions and notifications.** Close connections by an exact filter with a confirmed ID
  snapshot, progress and cancellation of remaining requests; export connections to CSV
  and logs to CSV/TXT; use keyboard shortcuts. Browser permission enables system alerts
  for unavailable cores, failed nodes and subscription status. Monitoring and history
  collection require the panel to keep running; installing the PWA does not enable
  continuous background monitoring.
- **Reliability and responsive layout.** Language dictionaries load separately, journal
  writes and log rendering do less work, and long connection and rule tables are virtualized.
  Added a Content Security Policy. Fixed confirmation button wrapping, long dialog headings,
  expanded analytics rows and narrow-screen table scrolling; latency settings adapt to their container width.

## [0.1.6] — 2026-11-11

### Русский

- Журнал соединений сохраняет изменения пакетами раз в 5 секунд и при скрытии
  или закрытии страницы. Запись без изменений больше не повторяется.
- Ошибка отрисовки страницы показывает экран восстановления; навигация остаётся
  доступной. Необработанные ошибки асинхронных действий выводятся уведомлением.
- Страницы загружаются отдельными модулями. Карта и графики не входят в начальный
  JavaScript экрана подключения; PWA сохраняет модули в фоне для работы офлайн.
- Экспорт и синхронизация включают столбцы соединений, настройки оповещений
  подписок и срок хранения журнала для каждого ядра.
- Ошибки подключения различают смешанный HTTP/HTTPS-контент, некорректный JSON,
  таймаут и отмену запроса.

### English

- Connection journal changes are batched every 5 seconds and flushed when the
  page is hidden or closed. Unchanged snapshots are no longer written again.
- Page render failures show recovery controls while navigation stays available.
  Unhandled asynchronous action errors show a notification.
- Pages load as separate modules. Maps and charts stay out of the setup screen's
  initial JavaScript; the PWA caches modules in the background for offline use.
- Export and sync include connection columns, subscription alert preferences
  and per-core journal retention settings.
- Connection errors distinguish mixed HTTP/HTTPS content, invalid JSON,
  request timeouts and cancellation.

## [0.1.5] — 2026-11-10

### Русский

- Параметр URL `?hideMode=1` скрывает переключатель rule / global / direct
  в боковой панели, мобильной шапке и настройках. Полезно для встраивания
  MIBoard в интерфейс роутера, где режим задаётся профилем.
- Флаг действует при навигации и сохраняется после перезагрузки, если передан
  перед `#`. Без параметра поведение панели не меняется. Это настройка
  интерфейса; API ядра по-прежнему принимает смену режима.

Спасибо [@prettyleaf](https://github.com/prettyleaf) за [PR #1](https://github.com/blagodaren/miboard/pull/1).

### English

- The `?hideMode=1` URL parameter hides the rule / global / direct switch
  in the sidebar, mobile header and settings. This supports embedding MIBoard
  in router interfaces where a profile controls the routing mode.
- The flag persists during navigation and across reloads when placed before
  `#`. Without it, dashboard behavior is unchanged. This is a UI option;
  the core API still accepts mode changes.

Thanks to [@prettyleaf](https://github.com/prettyleaf) for [PR #1](https://github.com/blagodaren/miboard/pull/1).

## [0.1.4] — 2026-11-10

### Русский

- Структурированные логи с временем ядра, поиском по дополнительным полям и
  раскрываемыми подробностями; совместимость с обычным форматом старых ядер.
- Диагностика маршрутов и исключений TUN, ограничений LAN, уровня логирования,
  TCP keep-alive и дополнительных параметров ядра в настройках.
- Отображение резервного выхода пустой прокси-группы, если ядро передаёт `emptyFallback`.
- Скачивание профилей памяти heap/allocs по запросу для ядер с доступным pprof.

Дополнительные поля показываются только при наличии в ответе ядра. Для профилей
памяти ядро должно быть запущено с `log-level: debug`; панель не меняет этот режим.

### English

- Structured logs with core timestamps, field search and expandable details,
  with compatibility for legacy log output.
- Read-only TUN routes and exclusions, LAN access restrictions, core log level,
  TCP keep-alive and additional runtime settings.
- Empty-group fallback display when the core reports `emptyFallback`.
- On-demand heap/allocs profile downloads for cores with pprof support.

Optional fields appear only when reported by the core. Memory profiles require
the core to have been started with `log-level: debug`; the panel does not enable it.

## [0.1.3] — 2026-11-10

### Интерфейс

- README на русском и английском: скриншоты интерфейса, таблицы возможностей
  и загрузок, быстрый старт и отдельные подробные руководства.
- Диалоги соединений и диагностики приведены к общему ритму отступов по 4 px
  и согласованной типографике; подписи и JSON читаются при размере от 12 px.
- В настройках задержки мобильные поля увеличены до 44 px; внутренние отступы
  приведены к общим 16 px. Сохранены палитра, шрифты, логотип и расположение разделов.
- У выбора групп для замера и подробностей устройства появились явные стрелки
  раскрытия. Состояние блока видно до нажатия.
- Ссылки установки приложения открывают «Приложение и обслуживание»,
  ссылки истории — категорию «Данные» вместо первой категории настроек.

### Настройки и приложение

- Настройки разделены на пять категорий. Прямая ссылка открывает нужную категорию;
  переключение сохраняет несохранённые поля и предпросмотры.
- Размер карточек прокси и высота групп на широком экране настраиваются отдельно.
  Доступны большие и компактные карточки, компактные, высокие и неограниченные списки.
- Установка как PWA, открытие оболочки без сети и проверка обновлений. Новая сборка
  проверяется перед применением; открытая панель обновляется по кнопке.
  Отдельно показаны обновление текущей установки и новый релиз на GitHub.
- Синхронизация настроек через API хранилища ядра с предпросмотром и проверкой
  конфликтов. Адреса серверов, secret и история соединений в синхронизацию не входят.
  JSON-перенос настроек поддерживает новые параметры отображения и обновления данных.
- Единые уведомления о результатах действий и предупреждения об остатке трафика
  и сроке подписок. Предупреждения настраиваются отдельно для каждого сервера.

### Соединения и аналитика

- Расширенная таблица соединений и панель подробностей: адреса и порты,
  входящее подключение, процесс, DNS-режим, цепочки, правило, скорости и исходный JSON.
- Выбор активных или наблюдавшихся соединений за 1 час, 24 часа и 7 дней
  с учётом сохранённого журнала. Пропуски наблюдений и ограничения истории видны в интерфейсе.
- Аналитика по приложениям, сетям/ASN, входящим подключениям, протоколам
  и пользователям. Неизвестные данные сохраняются отдельной категорией.
- Экспорт доменов в TXT из аналитики, устройств и правил: весь отфильтрованный
  список, без ограничения видимыми строками, с удалением повторов и IP-адресов.
- Сводка трафика в боковой панели и сведения о памяти, сети, TUN и геобазах ядра
  в настройках. Отсутствующие значения не заменяются предполагаемыми.

### Прокси, правила и диагностика

- Отдельная вкладка провайдеров прокси: сведения о подписке, обновление и проверка,
  поиск, фильтрация и сортировка нод. Диагностика ноды показывает историю задержки
  по URL и сообщённые ядром возможности адаптера.
- Выбор групп для общего замера задержки с сохранением для каждого сервера.
  Ручные замеры остальных групп доступны независимо от этого выбора.
- Одноимённые ноды разных провайдеров проверяются отдельно; результаты не смешиваются.
  При неоднозначном составе группы проверку выполняет ядро, а индивидуальная
  диагностика позволяет выбрать провайдера явно.
- Провайдеры правил: просмотр состава и сведений, фильтрация и обновление.
  Для поддерживаемых ядер доступны статистика проверок и временное отключение правил
  с проверкой фактически применённого состояния.
- DNS-инспектор поддерживает дополнительные типы записей, включая PTR, и показывает
  секции ответа и флаги. DNS-ответы не используются для угадывания маршрута соединения.

### Надёжность и ограничения

- Потоки телеметрии восстанавливаются при зависании, обрыве сети и возвращении
  компьютера из сна. Запоздалые ответы прежнего подключения не меняют текущий сервер.
- Экономный режим приостанавливает сбор в скрытой вкладке и возобновляет при
  возвращении. Пропуски явно отмечаются; первый снимок после паузы не создаёт
  ложного скачка скорости. Непрерывный сбор остаётся режимом по умолчанию.
- История доступна только за время наблюдения подключённой панелью и ограничена
  настройками журнала. Объёмы выбранных соединений — счётчики за всё время их жизни,
  а не трафик строго внутри выбранного периода. PWA не добавляет фоновый сбор данных.
- Офлайн-кэш содержит только файлы панели. Ответы API, WebSocket и запросы с
  данными доступа не кэшируются. Метаданные PWA и контрольные суммы файлов
  проверяются при упаковке обеих сборок. Проверка релиза также отклоняет
  согласованный архив старой версии, если версия в `package.json` уже изменена.

### Установка

Два архива: `dist.zip` с локальными шрифтами и `dist-cdn-fonts.zip` со шрифтами CDN,
оба с контрольными суммами SHA-256. Для mihomo используется ссылка
`https://github.com/blagodaren/miboard/releases/download/v0.1.3/dist.zip`.
Сохранённые серверы и настройки предыдущей версии сохраняются в браузере.

## [0.1.2] — 2026-11-09

### Возможности

- Диагностика домена в «IP и домены»: ответы A/AAAA от DNS ядра, фактическое
  правило, цепочка прокси и адрес назначения из наблюдаемых соединений.
  При отсутствии наблюдений маршрут не угадывается по DNS.
- Журнал завершённых соединений: поиск по домену, устройству и прокси,
  подробности, страницы по 100 записей и хранение в браузере отдельно для каждого
  сервера. До 5 000 записей; срок хранения — 1 час, 24 часа, 7 дней или выключено.
- Проверка стабильности прокси: десять последовательных HTTP-замеров, медиана,
  p95, минимум/максимум и число сбоев. Серию можно остановить; отменённый запрос
  не считается ошибкой. Сбои HTTP не выдаются за потерю пакетов.
- Управление провайдерами прокси: обновление через API ядра, число нод,
  время обновления и сведения о подписке, если провайдер их передаёт.
- Перенос настроек через JSON: серверы, названия устройств, сортировка,
  параметры задержки, язык и тема. Secret исключён по умолчанию. Импорт
  показывает предпросмотр, сохраняет существующие данные доступа при отсутствии
  secret в файле и не переключает живое подключение.

### Изменения

- Проверка задержки следует логике zashboard: режимы ядра и панели,
  конечные ноды и провайдеры, ограничения параллельных запросов, отдельный
  IPv6-замер и независимая история по URL. Новые значения по умолчанию:
  режим панели, `https://www.gstatic.com/generate_204`, таймаут 5000 мс.
  Ранее сохранённые параметры остаются прежними.
- На узких экранах подписи графа правил открываются в читаемом масштабе;
  график трафика не повторяет подписи из-за делений короче секунды.
  Название прямого режима сокращено до «Прямой».
- Запись журнала защищена от запоздалых ответов старого сервера и ошибок
  хранилища. Импорт проверяет весь файл до записи и откатывает изменения
  при ошибке сохранения.

### Хранение и установка

Журнал фиксирует только соединения, замеченные открытой панелью. Разрыв связи
не считается завершением соединения; исчезновение после перерыва помечается
отдельно. По умолчанию записи хранятся 24 часа. Журнал и конфигурация mihomo
не включаются в экспорт настроек.

Доступны `dist.zip` с локальными шрифтами и `dist-cdn-fonts.zip` со шрифтами CDN,
оба с контрольными суммами SHA-256. Ссылка для mihomo:
`https://github.com/blagodaren/miboard/releases/download/v0.1.2/dist.zip`.
Версия публикуется без alpha-суффикса и становится `latest`.

## [0.1.1-alpha] — 2026-11-09

### Интерфейс

- Общий проход по десяти экранам: единый ритм отступов, читаемые подписи,
  спокойные числовые сводки и согласованные кнопки, поля и состояния выбора.
- Исправлена корневая шкала размеров Tailwind: мелкие подписи теперь 12 px,
  компактные кнопки — 32 px; сохранены Geist, графитовая палитра и янтарный акцент.
- Мобильные таблицы, журналы, настройки и графы используют доступную ширину;
  активная вкладка видна после открытия прямой ссылки и обновления страницы.
- При переходе в другой раздел страница открывается с заголовка, не наследуя
  положение прокрутки длинной таблицы или формы.
- Настройка уменьшения движения применяется ко всем анимациям и переходам.

### Возможности

- Экран устройств с активными соединениями, локальными названиями и графом
  «устройство → прокси → назначение».
- Распределение задержки по группам, сортировка узлов и единые статусы выбора
  прокси с обработкой частичных ошибок.
- Дополнительная аналитика правил и граф цепочек маршрутизации.
- Единая палитра обеих тем и документированный UI-кит.
- Встроенная GeoDB — DB-IP Country Lite; сравнительный отчёт с server-country
  и исходные снимки сохранены для воспроизводимой проверки.

- Поддержка дополнительных API Prizrak-Core: параметры Smart и LightGBM,
  веса узлов Smart-групп, очистка истории с подтверждением, обновление модели
  и смена узла для сайта из списка соединений.
- Автоматическое определение поддержки без зависимости от строки версии;
  дополнительные элементы скрыты при подключении к обычному mihomo.
- Параметры, которые API не позволяет изменять, отображаются только для чтения.

### Установка

Два архива: `dist.zip` с локальными шрифтами и `dist-cdn-fonts.zip` со шрифтами
CDN. Для каждого опубликована контрольная сумма SHA-256. Ссылка для mihomo:
`https://github.com/blagodaren/miboard/releases/download/v0.1.1-alpha/dist.zip`.

Предварительный релиз сохраняет статус alpha; API и интерфейс проверяются
с изолированными mock-серверами. История трафика собирается, пока открыта вкладка.

## [0.1.0-alpha] — 2026-11-08

Первый предварительный релиз MIBoard — статической панели управления mihomo.

### Возможности

- Обзор трафика с графиком и рейтингами доменов, прокси и регионов.
- Сохранённые подключения, выбор прокси, сортировка узлов и проверка задержки.
- Соединения, анализ IP и доменов, правила маршрутизации и журналы ядра.
- Карта стран с локальной базой GeoIP без внешних запросов геолокации.
- Русский и английский интерфейс, светлая и тёмная темы, мобильная навигация.

### Установка

Релиз содержит основной архив `dist.zip` с локальными шрифтами и дополнительный
`dist-cdn-fonts.zip` со шрифтами из `unpkg.com`. Для каждого архива есть свой
файл контрольной суммы `.sha256`.
Файлы панели находятся в корне каждого архива, чтобы mihomo мог распаковать его
через `external-ui-url`. Для этой версии нужен адрес скачивания с тегом
`v0.1.0-alpha`: предварительные релизы не становятся `latest`.

CDN-вариант загружает шрифты закреплённых версий; при недоступности CDN остаются
системные шрифты, цветные флаги на Windows могут быть недоступны.

### Статус версии

Это alpha-версия для первоначального тестирования. История трафика хранится
в памяти открытой вкладки; после обновления страницы сбор начинается заново.
Сохранённые подключения и настройки остаются в браузере.

Контракты API и сценарии интерфейса проверены с локальным mock-сервером.
Испытание этой alpha-версии с реальным ядром mihomo ещё требуется.
