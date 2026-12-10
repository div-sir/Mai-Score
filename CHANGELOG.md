# Changelog

All notable changes to Mai-Score are documented here.

## [Unreleased]

## [0.27.0]

### Added

- Read earned titles during DX NET collection and show their source in Studio. If the collection page is unavailable, score collection continues.
- Add a categorized title checklist with local imports and an interactive version-by-level completion matrix.
- Add USA plate progress for 將, 極, 神, and 舞舞, and refresh the International CiRCLE PLUS catalog to 6,328 charts.
- Add a local DX Score analysis panel with best-known totals, overall rate, chart coverage, recent personal bests, star distribution, nearest star upgrades, and highest-rate charts.
- Add best-known maimai DX Score totals to Player Passport game cards, including score rate and recorded-chart coverage without double-counting repeat plays.
- Add a public International song research center with title, song ID, chart type, difficulty, level, and version filters, plus a browsable chart-constant table and per-song chart details.
- Turn locally saved Full Records into a private personal-difficulty and Rating-opportunity map with strength, weakness, and upgrade-candidate rankings; no personal score data is uploaded or presented as crowd statistics.

### Changed

- Rework the mobile Studio shell with a compact sticky header, safe-area-aware bottom navigation, denser Records filters, horizontally scrollable completion metrics, larger touch targets, and bottom-sheet song details.
- Refine the Records DX Score experience with a clearer score overview, explicit data scope, compact star distribution, and switchable upgrade or top-chart rankings.
- Simplify Studio navigation by keeping the primary import and workspace tabs visible while grouping song research, Passport, language, Google Drive, privacy, and local-data controls into one accessible utility menu.
- Remove empty player metrics and decorative step numbers before data is loaded, enlarge essential text, and tighten desktop and mobile spacing for a calmer first-use experience.
- Replace the ambiguous overflow button with a labeled Tools menu, add descriptions to its destinations, remove the duplicate header import action before data is loaded, and make the welcome screen explain available outcomes instead of internal processing steps.
- Turn the welcome screen's existing three-row layout into full-width actions for file import, the DX NET bookmark, and the browser extension, removing the separate duplicate button strip.

### Maintenance

- Upgrade Studio from Next.js 16.4.2 to 16.4.6 to address the published security advisory reported by the Next.js build tool.

## [0.26.0] — 2026-10-30

### Added

- Let players claim a fixed `/p/name` Passport URL and update its selected game summaries without changing the public link.
- Keep a random edit key in the publishing browser, provide an explicit private recovery link for another device, and allow the owner to delete the public Passport and release its name.
- Preserve the original self-contained serverless Passport link as an alternative that stores nothing on Mai-Score servers.

### Changed

- Replace Studio's unusable empty export controls with a guided collect → local processing → analysis and export flow, surface data import in the main toolbar, prevent empty analysis views, show a dedicated restore state, and close disclosure menus on outside click or Escape.

### Privacy and security

- Store fixed Passport summaries in private Vercel Blob objects; raw score lists, account identifiers, DX NET credentials, cookies, and Google tokens are excluded.
- Save only a SHA-256 hash of each edit key on the server, enforce same-origin writes, bound request sizes, and use conditional writes to prevent lost updates.
- Pin the private Blob SDK to the audited 2.4.0 release instead of the current OIDC dependency chain with a known high-severity Zod denial-of-service advisory.

### Maintenance

- Update the test-runtime Undici dependency to 7.30.1 for the latest request, redirect, TLS, WebSocket, and decompression security fixes.

## [0.25.0] — 2026-10-29

### Added

- Build a privacy-first Player Passport from selected maimai DX, DDR, SOUND VOLTEX, and beatmania IIDX summaries, then share it through a self-contained public URL without including raw records, account identifiers, cookies, or Google tokens.
- Provide a fixed-version DX NET bookmark collector for Safari, mobile, and other extension-free browsers. Collection remains opt-in, stores the latest normalized result on the DX NET origin, and hands it directly to Studio.
- Route JSON score files through an extensible Rhythm Record import-adapter registry.
- Import `sdvx_helper` CSV score exports, including chart level, difficulty, lamp, score, EX score, grade, VOLFORCE, and last-played fields when present.

### Data

- Refresh the International CiRCLE PLUS catalog to the 2026-10-30 upstream dataset, expanding it from 6,272 to 6,288 charts.
- Match the DX charts for `魔法仕掛けのファンタジア`, `純情アルメリア`, `運命線上のアリア`, and `Absolute Queen` observed in International DX NET Full Records.
- Keep `魔法仕掛けのファンタジア` assigned to CiRCLE PLUS for International version and plate statistics while upstream regional metadata still labels it MAGiCAL.

### Verification

- Confirm the updated International DX NET format by collecting B50 50/50 and 1,920 Full Records entries from an authenticated account.
- Add regression coverage for all four newly observed International charts and their current constants.

## [0.24.5] — 2026-10-18

### Changed

- Refresh the International chart catalog with the DX charts for Intergalactic Bound, LEMON MELON COOKIE, バッド・ダンス・ホール, and Cryogenic reported by DX NET.
- Add an optional B50 Rating progress chart to Studio exports, with responsive spacing across every layout and theme.
- Enlarge FC/AP and FS/FDX badges in exported B50 cards for faster recognition.
- Always open Studio on Export instead of restoring the previously selected page.
- Move FC/AP and FS/FDX badges beside each chart's level or constant in B50 exports.
- Replace the Records difficulty dropdown with an inclusive BASIC–Re:MASTER range slider and keep filter controls stationary when toggling MASTER only.
- Open Records song details in the same modal interaction used by the B50 preview.
- Let Rating progress points be selected and deleted locally, with the removal also written to Google Drive when connected.
- Hide zero-value `To 100%` gains while preserving their layout space.

### Removed

- Remove the Progress What-if score simulator.
- Remove the Session page and the detailed History block from Progress to simplify Studio navigation.

### Maintenance

- Upgrade Studio from Next.js 16.3.4 to 16.3.8 to address the `next/og` ImageResponse security advisory.
- Refresh the root dependency lock to use a patched Undici release; both npm dependency trees now audit with zero known vulnerabilities.
- Update `source-map-js` to 1.2.2 after a new denial-of-service advisory, restoring zero-vulnerability audits in both dependency trees.
- Refresh the Node.js type definitions and esbuild patch releases.
- Keep automated chart updates pinned to the confirmed International `CiRCLE PLUS` version and exclude prematurely flagged `MAGiCAL` charts.
- Normalize the generated gzip header so chart updates are reproducible across macOS and Linux runners.
- Update GitHub Actions to their current Node 24-based major releases.
- Pin automation runners to Ubuntu 24.04 ahead of the scheduled `ubuntu-latest` image migration.

## [0.24.4] — 2026-10-03

### Fixed

- Select chart constants from the active International game version (`CiRCLE PLUS`) instead of inheriting newer Japanese-version balance changes.
- Correct 32 affected International chart constants used by rating calculations, target planning, recommendations, and catalog views.
- Detect the current International version from available upstream charts so future catalog synchronizations follow International version updates automatically.

### Data

- Refresh the catalog from the 2026-10-03 upstream dataset and record its selected region and game version in the bundled metadata.
- Remove temporary availability overrides for `キスキツネ`, `WWW`, and `うたかたよいかないで` now that upstream marks them as International.

## [0.24.3] — 2026-10-02

### Data

- Refresh the International chart catalog to the 2026-10-02 upstream dataset, expanding it from 6,223 to 6,251 charts.
- Match the newly available `RONDØ`, `TAKE CONTROL`, `HyperdrivE`, and `Paradoxical Empress` charts.
- Include `キスキツネ`, `WWW`, and `うたかたよいかないで` based on observed International DX NET availability while their upstream region flags remain pending.
- Add regression coverage for all eight chart records reported as unmatched after the October update.

## [0.24.2] — 2026-10-01

### Added

- Add an IIDX lamp workbench with SP/DP and level views for AAA, HARD-or-better, clear, failed, and priority review charts.
- Add local progress comparisons for DDR, SOUND VOLTEX, and IIDX, retaining at most 12 lightweight score snapshots per game.
- Add compact table and card views, paginated rendering, filtered score summaries, and safe CSV export for multi-game records.

### Improved

- Normalize IIDX long-form and wide official page tables, including EX SCORE, DJ LEVEL, clear type, level, and SP/DP columns.
- Keep direct KONAMI page history lightweight by retaining normalized score results instead of duplicate page text.

### Privacy

- Multi-game comparison snapshots remain in browser IndexedDB, are excluded from Google Drive sync, and are removed by Clear local data.

## [0.24.1] — 2026-09-28

### Added

- Generate 1080×1350 DDR and SOUND VOLTEX insight cards locally, with download and native share actions for level performance, the selected score target, nearby upgrade candidates, and estimated VOLFORCE when available.
- Filter normalized multi-game records by difficulty, level, play style, and clear or gauge state, then sort them by score, chart level, or song title.
- Reset all multi-game record filters and sorting with one action, including a responsive mobile layout for the expanded controls.

### Privacy

- Insight cards contain only aggregate statistics and a short target list, never the full score dataset or an account identifier, and leave the browser only after an explicit download or share action.

## [0.24.0] — 2026-09-27

### Added

- Keep the latest maimai DX, DanceDanceRevolution, SOUND VOLTEX, and beatmania IIDX datasets separately in Studio, restore them across reloads, and switch games from the shared header without replacing another game's data.
- Read explicit DDR Flare Skill tables, separate SINGLE and DOUBLE, total the best 30 charts in CLASSIC, WHITE, and GOLD, and show counted songs, category cutoffs, and exact entry gaps for nearby charts.
- Add reusable DDR and SOUND VOLTEX score insights for collected pages and Rhythm Record imports: performance by level, grade and clear distributions, target-score presets, and the closest charts to each target.
- Add SOUND VOLTEX VOLFORCE Best 50, B50 cutoff, and VF Potential estimates using chart level, score, grade, and clear type, while preferring an official per-chart VF value when available.
- Render DDR-specific score, Flare, gauge, and play-style fields instead of reusing the IIDX and SOUND VOLTEX record labels.

### Changed

- Retain direct KONAMI page collections and normalized rhythm records in browser-local Studio storage so collected multi-game data remains available offline.
- Accept normalized DanceDanceRevolution Rhythm Record documents in the multi-game Studio dashboard.

### Data limitations

- Flare Skill totals use only explicit collected Skill and category values; Mai-Score does not infer Skill from DDR score.
- VOLFORCE estimates appear only when the collected data contains enough chart-constant and clear information to apply the current supported formula safely.

## [0.23.0] — 2026-09-26

### Added

- Turn collected KONAMI page tables into selectable Studio charts by detecting reliable numeric and percentage columns while preferring song-title fields as labels.
- Export normalized KONAMI collections as analyzed JSON or the selected source table as CSV; keep the original tables visible when a safe chart cannot be inferred.
- Show a localized collection prompt after entering a signed-in maimai DX NET page. International players can choose B50 plus Full Records or a quick B50-only run; Japan currently offers B50.
- Save collections started from the in-page prompt as the latest local result, load public artwork in Studio, and continue the existing automatic Studio sync flow.

### Changed

- Refine the Extension and Studio interface with quieter neutral surfaces, restrained sage and bronze accents, consistent control geometry, fewer decorative gradients, and reduced glow and blur effects.
- Close the maimai collection prompt with its close button, Escape, or a click outside, and keep it dismissed for the rest of that tab session.

## [0.22.0] — 2026-09-22

### Added

- Collect readable DanceDanceRevolution, SOUND VOLTEX, and beatmania IIDX PLAY DATA or DJ DATA pages directly from the current browser session without requiring an official CSV.
- Follow same-game data-page links, retain headings, profile fields, tables, and other visible content locally, and report pages blocked by sign-in, paid access, or a fetch error instead of bypassing those restrictions.
- Add a dedicated Studio dashboard for collected KONAMI pages with source-page links, access-state badges, searchable content, responsive field cards, and scrollable tables.
- Keep the latest direct KONAMI page collection in Extension-local storage so it can be reopened after the popup closes.

### Changed

- Make the Extension popup page-aware: maimai shows DX NET collection, SDVX and IIDX show direct collection plus optional CSV import, DDR shows its own direct collection controls, and unrelated sites hide unusable game actions.
- Show the in-page collection prompt on DDR in addition to SDVX and IIDX, while keeping collection explicitly user-triggered and confined to the current game’s data area.
- Update Chrome and Safari host permissions, documentation, and privacy disclosure for direct e-amusement page collection.

## [0.21.0] — 2026-09-18

### Added

- Add a shared Xcode Safari Web Extension project with macOS and iOS app/extension targets, a Safari-specific least-privilege manifest, and an Xcode AI handoff checklist.
- Show the current DX NET sign-in state and player name when the Extension popup opens, using a lightweight authenticated home-page check without retaining credentials or raw HTML.
- Add a one-click **Update Studio** action that collects the selected B50 or Full Records mode, saves the new Studio snapshot, and automatically syncs it when Google Drive is already connected.
- Import official SOUND VOLTEX and beatmania IIDX CSV files locally, including automatic game detection and UTF-8/Shift_JIS decoding, then hand the normalized Rhythm Record directly to Studio.
- Show a dismissible Mai-Score import prompt on supported e-amusement pages without reading page content, account credentials, cookies, or session data.
- Add a multi-game Studio score dashboard with song/artist search, difficulty filtering, and native score, grade, clear, and miss fields.
- Keep the latest maimai collection and latest KONAMI import in Extension-local storage so closing and reopening the popup does not discard collected work.

### Changed

- Keep collection user-initiated while making the existing collect-only and Studio preview actions available as secondary choices.
- Expand the Rhythm Record schema and connection registry with an official-file beatmania IIDX adapter and active SDVX CSV transport.
- Update the privacy disclosure and Chrome/Safari host permissions for the local e-amusement import prompt.

## [0.20.0] — 2026-09-18

### Added

- Capture the rolling International DX NET recent-play page with one optional authenticated request, then group the newest plays into an arcade Session using a two-hour inactivity boundary. A recent-play failure never blocks B50 or Full Records collection.
- Add a Studio Session dashboard with visit totals, personal-best highlights, deterministic weakness prescriptions, and a deduplicated practice list built locally from recent attempts and Full Records.
- Generate a local 1080×1350 Session share card as PNG, with Web Share support where available. The card contains the player name, summary, and coaching, not the complete score dataset, Google data, or opaque DX NET play-log ID.
- Retain recent plays in local history and optional Google Drive history sync so Session analysis survives reloads and moves with existing snapshots.

## [0.19.1] — 2026-09-13

### Changed

- Stop requesting or collecting equipped DX NET nameplate artwork. Existing saved and imported data that already contains a nameplate remains readable and renderable.
- Keep a Google Drive web connection across Studio reloads for the lifetime of the current tab session. The short-lived access token is cleared on expiry or disconnect and is never placed in persistent local storage.

## [0.19.0] — 2026-09-11

### Added

- Add a target Rating planner that builds a cutoff-aware sequence of achievement milestones from Full Records and reports the highest Rating reachable from known played charts.
- Recommend Rating gains across all resolved Full Records, including played charts outside the current B50, while keeping B15/B35 version eligibility explicit.
- Expand International catalog search with song and sheet IDs, level, difficulty, chart type, version, exact constant, and multiple sort orders.

### Changed

- Unify Studio panel buttons, form controls, disclosure headers, theme colors, spacing, and interaction feedback across Export, Progress, Full Records, Play queue, Catalog, and chart details.

### Fixed

- Apply the light theme text palette at the Studio root and preserve the selected appearance across React Strict Mode reloads.

## [0.18.1] — 2026-09-10

### Added

- Add an exact chart-constant filter to Level completion and display each known constant beside its chart level.
- Make the B50 chart dialog interactive: switch between collected difficulties in place, show the active chart, and close the dialog by clicking outside it.
- Streamline Studio navigation and common actions with a sticky desktop header, remembered section, always-visible export controls, a direct empty-state import action, collapsible display options, and progressive Full Records filters.

### Fixed

- Combine `maimai` and `maimai PLUS` into the real 真 plate scope and remove the nonexistent 真將 result. 真極, 真神, and 真舞舞 now use the combined totals from both releases.
- Recalculate normal plate progress from synchronized Full Records and version totals when available, so saved v0.18.0 snapshots receive the corrected 真 grouping without another collection.

## [0.18.0] — 2026-09-09

### Added

- Save Full Records and version totals with each local history snapshot and include them in Google Drive sync. Existing v1 cloud history remains readable, and a stored latest snapshot is upgraded without requiring another DX NET collection.
- Track best-score and chart Rating observations for every saved Full Records chart, including charts outside B50, from the first complete snapshot onward. Studio shows the exact start of Full Records coverage.
- Filter the International catalog by exact chart constant and show the constant beside each result.
- Switch plate progress to a MASTER-only practice view while keeping the normal BASIC-through-MASTER plate totals as the default.

### Changed

- Use the v2 history sync format with a shared Full Records pool. Unchanged chart observations are stored once and referenced by each snapshot, keeping long histories within the existing bounded sync payload.
- Prefer a complete Full Records copy when two devices hold the same collection time, preventing an older B50-only client copy from discarding richer history.

### Data limitation

- DX NET Full Records contains current best scores without first-play or score-update timestamps. Mai-Score therefore records observed best-score history from the first saved complete snapshot; it does not assign invented dates to earlier plays.

## [0.17.0] — 2026-09-08

### Added

- Recover once from DX NET application-session expiry code 200002 by refreshing the authenticated home page and retrying the interrupted request. Recovery is bounded, never attempts to enter credentials, and retains the existing sign-in guidance when DX NET still rejects the session.
- Add localized MASTER-only filtering, visual chart metrics, plate sorting, and an expandable list of unmatched Full Records charts in Studio.

### Fixed

- Preserve the catalog song whose title is U+3000 in Full Records and B50 parsing. Trimming this real title previously aborted the entire MASTER page as a layout error. Empty and ASCII-whitespace-only played titles still fail validation.
- Complete all required score requests before optional frame/nameplate requests, preventing optional collection pages from disturbing the shared score-collection session.
- Request authenticated pages with no-store, matching the user's successful BASIC fetch. Cache reuse is a suspected difference, not a confirmed root cause. Parser failures include structural counts and failures include the installed build version without player data.
- Detect DX NET application error pages even with HTTP 200. Report connection expiry code 200002 with sign-in/retry guidance instead of claiming the Full Records layout changed; retain other application error codes.
- Refresh the International catalog from 6,195 to 6,219 sheets. The six newly observed songs—STRAY, ZEUS, オールマスター, お返事まだカナ？おじさん構文！, クロノイデア, and 雑魚—now have BASIC through MASTER identities and constants.
- Upgrade Studio to Next.js 16.3.4 and the Extension test toolchain to Vitest 4.1.11, clearing the release dependency audit without a major-version migration.

### Verification

- The supplied MASTER record set previously produced 1,129 played records with six unmatched songs. Those six titles are now present in the bundled catalog; a fresh authenticated collection remains the release acceptance check for a zero-unmatched result and successful 200002 recovery.

## [0.16.2] — 2026-09-08

### Fixed

- Recognize Full Records song rows before checking for achievements, allowing a BASIC list with no played scores to continue to the other difficulties.
- Accept nested song-row wrappers, avoid duplicate rows, and prefer the achievement field over the DX score field. Unknown pages and invalid achievements still fail explicitly.

## [0.16.1] — 2026-09-07

### Fixed

- Serialize authenticated DX NET page requests and retry transient fetch/body failures once. Count optional frame/nameplate attempts in progress and keep decorative failures from aborting score collection.
- Preserve profile-page nameplate/frame URLs when optional collection pages fail; recognize equipped collection images independently of decorative wrapper classes.
- Retain Full Records combo/sync flags when the matching B50 record omits them.
- Render actual rank and FC/AP/FS labels when official badge images are unavailable, while respecting visibility switches in both exporters.
- Embed profile images during JSON import, reject non-image asset responses, and restore nameplate contrast.

### Added

- Click or keyboard-select any chart in the Export B50 preview to open observation history, the minimum achievement for +1 Rating, and 100%/100.5% gains. Hit areas follow all three export layouts; exported images remain static.

### Verification

- Regression tests cover request retry, optional-page failure, flag retention, missing-artwork fallbacks, layout hit areas, and the chart dialog.
- Real-account collection and equipped-nameplate markup still require confirmation on DX NET. No real player HTML is retained in fixtures.

## [0.16.0] — 2026-09-07

### Added

- Added an on-demand International chart catalog to Records with title, version, difficulty, goal, and completion-gap filters. The packaged catalog contains 6,195 charts from the source snapshot published on 2026-09-05.
- Added conservative catalog-to-score matching. Exact chart IDs take priority; ambiguous legacy title/type/difficulty matches stay unknown instead of being reported as unplayed.
- Added cross-difficulty song details, per-chart 100%/100.5% Rating targets, and B50 observation history for collected charts.
- Added a browser-local play queue with target achievements and notes. Its versioned data is validated before every read or write and is never uploaded or Drive-synced.
- Added selected-chart B50 simulation for catalog gaps. Results appear only with explicit B15/B35 eligibility, complete bucket membership, and a known chart constant.

### Changed

- Completion reports now distinguish completed, known below-target, unobserved, and ambiguous charts for SSS, SSS+, FC, and AP goals.
- Reworked the catalog, gap summary, simulator, and result rows for clearer desktop scanning and single-column mobile layouts.
- Updated the pinned International chart source to `2026-09-05T15:00:29.141287228+00:00` (SHA-256 `2d9ada482d178d9c43faa6f9316e68a15ab0fdf870aa11ca4f17f1f7fdb6065b`).

### Verification notes

- Catalog parity confirms equality with the fetched community source; it is not independent proof that SEGA's live International catalog is complete.
- The owner confirmed acceptance and authorized publication on 2026-09-07. Agent-run cloud-browser verification was blocked by Vercel Deployment Protection; this is not recorded as an automated browser pass.

## [0.15.0] — 2026-09-05

### Added

- Added a dedicated **Records** Studio tab for Full Records search, completion totals, and exact plate progress. Progress now stays focused on B50 Rating decisions and history.
- Studio now computes exact 極 / 将 / 神 / 舞舞 plate progress from collected Full Records when an adapter summary is unavailable.
- The Extension ships per-version, per-difficulty chart counts from its bundled catalog, so plate denominators include charts the player has never touched.
- Plate progress is grouped by version and leads with the closest plate instead of rendering one long flat list.

### Changed

- Simplified the Extension collection path into explicit **B50 only** and **B50 + Full Records** modes. The primary action now states the selected scope, and the result summary groups matching information under one data-health field.
- Moved Studio Export/Progress navigation into the persistent header and separated data management from transient status messages.
- Reorganized export controls into Appearance, Footer & metadata, grouped Visible content, and Output sections. JSON import, privacy, and destructive local-data removal now live in a dedicated Data menu.
- Removed the duplicate compact history list from Export. Progress is now the single place for history and rating analysis.
- Reordered Progress into numbered **Next plays**, **History**, and **Data details** sections so B50 recommendations and changes have a stable reading order.
- Moved plate progress out of Progress and into Records, alongside the Full Records data used to calculate it.
- Consolidated Upgrade targets, Potential entries, cutoff protection, and What-if into one **Next plays** workspace with four short action tabs instead of four competing panels.
- Collapsed source provenance into an advanced details control and added Records-specific search wording in all three languages.
- Replaced three equal-weight Progress metric cards with one B50 overview and a subordinate New B15 / Old B35 breakdown. Studio's dataset summary now shows snapshot time instead of repeating the official account Rating.

### Data notes

- Plate rules are transcribed from community sources and are **not verified in game**. They live in one table in `studio/lib/plates.ts`; correcting a rule is a data edit that requires no re-collection.
- A version is omitted rather than shown at a flattering percentage when its catalog totals are missing, and plate progress is withheld entirely from a B50-only document.
- Adapter-supplied plate summaries continue to take precedence over the computed fallback.

## [0.14.0] — 2026-08-10

### Added

- Added an explicit **Include Full Records (Beta)** option to the Extension. It reads the five International DX NET difficulty pages only after the player enables it.
- Full Records collection includes each played chart's achievement, displayed level, STD/DX type, FC/AP flag, and FS/FDX flag, then resolves constants, versions, chart IDs, and jacket IDs through the bundled catalog.
- Studio handoff, Mai-Score full JSON, and Rhythm Record JSON now carry the collected best-per-chart list. Rhythm Record keeps the exact B15/B35 grouping and omits grouping from all other charts.
- Added localized fetch progress and separate B50/Full Records matching totals in English, Traditional Chinese, and Japanese.

### Data and privacy notes

- Full Records is off by default and currently enabled only for the verified International connection. It makes five sequential, authenticated, same-origin requests and does not retain raw DX NET HTML or session credentials.
- The full chart list remains local to the latest Studio snapshot and is still excluded from compact local/Drive history.

## [0.13.0] — 2026-08-10

### Added

- Studio now validates and imports maimai `mai-score/rhythm-record/v1` Full Records files while extracting the explicit New B15 and Old B35 subset for image export.
- Full Records retain one best result per chart and power a searchable level-completion grid with SSS, SSS+, FC/AP, and FS/FDX totals.
- Exact `maimai-plate-progress` summaries from an adapter appear beside the completion data; Studio never guesses plate completion from B50.
- Added parser fixtures for malformed records, duplicate record IDs, unsupported games, invalid achievements, B50 grouping, best-result deduplication, and plate summaries.

### Data and privacy notes

- Full Records file import is local and user initiated. v0.13.0 does not scrape DX NET `/record/` pages without verified authenticated fixtures.
- The newest Full Records dataset remains in the browser's local snapshot. Compact B50 history and exact plate summaries can sync through Drive, but the full chart list is intentionally excluded from history sync.

## [0.12.1] — 2026-08-10

### Added

- Popup and Studio provenance now show the packaged chart-catalog date and sheet count.
- Full JSON and saved local/Drive snapshots retain the exact catalog source, timestamp, hash, and sheet count used for Rating resolution.
- A weekly GitHub Actions job synchronizes dxrating data, verifies the project, and opens or refreshes a reviewable data PR when the catalog changes.

### Changed

- Updated the international catalog from 5,865 to 6,195 sheets using dxrating data published on 2026-08-09.
- End-user mismatch guidance now points to updating Mai-Score or reporting the discrepancy instead of suggesting a developer-only npm command.

### Data notes

- The refreshed catalog adds 330 international sheets across 78 song titles compared with v0.12.0 and incorporates current constant, displayed-level, and version metadata.
- Authenticated DX NET collection remains the final check for upstream international-region changes before each data PR is merged.

## [0.12.0] — 2026-08-02

### Added

- Studio can retain DX NET's New/Old candidate sections separately from the official B50 and show reachable songs that can beat the current B15 or B35 cutoff.
- Achievement-rank, FC/AP, and FS/FDX artwork now have independent Visible content switches.

### Changed

- Achievement-rank artwork is larger and uses the open right side of each export card; combo and sync badges remain compact beside the jacket.
- The player-title switch is labelled **Title** instead of the misleading **Trophy**.
- Upgrade targets now present `Needed`, `To 100%`, and `To 100.5%` in that order.
- What-if now has a chart picker, milestone shortcuts, exact numeric input, a slider, and a more prominent B50 impact.
- Chart history now uses search plus a chart picker, selected-chart summary, and chronological observation cards.

### Removed

- Removed Progress-to-Export chart locating, highlighted export cards, and all **View in export** actions.

## [0.11.0] — 2026-08-02

### Added

- Official DX NET achievement-rank, FC/AP, and FS badge artwork in Extension and Studio exports, with a dedicated visibility option.
- Progress B15/B35 cutoff values and at-risk charts, plus direct navigation from Progress to the matching export card.
- An interactive achievement what-if simulator that recalculates chart Rating and B50 immediately.
- A real B50/B15/B35 timeline with date axes, pointer/keyboard inspection, and exact observation values.
- Searchable single-chart history and difficulty/level filters for upgrade targets.
- A versioned `maimai-plate-progress` summary contract and Studio plate-progress UI for future Full Records adapters.

### Changed

- Full Combo parsing now preserves FC and FC+ in addition to AP and AP+.
- Historical charts default to recent Rating improvement instead of title order.

### Data notes

- Plate completion cannot be derived from a 50-chart Rating Target snapshot. Studio explicitly asks for Full Records unless an adapter supplies exact plate-progress entries.

## [0.9.1] — 2026-08-02

### Changed

- B50 upgrade targets now show song jackets, larger target figures, the Rating gained at the next achievement threshold, and the total potential gain through 100.5%.
- Upgrade target cards label the next achievement threshold as **To**, making `To 100%` and `To 100.5%` easier to scan.

## [0.9.0] — 2026-08-02

### Added

- Studio now has a dedicated **Progress** view with B50, New B15, and Old B35 timelines built from locally saved or Drive-synced snapshots.
- Added practical achievement targets for charts already present in the current B50, including the next threshold, required achievement gain, and potential chart-rating gain.
- Added per-chart observed history, latest B50 membership changes, and explicit source, schema, observation time, import time, and rating-model provenance.

### Data notes

- Progress timestamps describe when a B50 snapshot was observed; they are not presented as individual play timestamps.
- Upgrade targets intentionally use only charts in the current B50. Candidate songs outside the official B50 are not available in a B50 snapshot and are not guessed.

## [0.8.0] — 2026-08-01

### Added

- Exports show the equipped trophy under the player name in its in-game rarity colour, and the equipped nameplate behind the name block. Both have their own visibility toggles.
- New **Accent reach** setting extends the accent colour from its own elements to card borders and, at the widest setting, to page and card surfaces.
- A single **Difficulty figure** setting replaces the separate chart-level and chart-constant switches: level, constant, both, or neither.
- Export style, watermark, and language now sync through Google Drive alongside history, so a phone and a desktop agree on how exports look. The later edit wins.
- The Extension reads the equipped nameplate from DX NET and passes it to Studio with the icon and frame.
- Studio can authorize Google Drive directly with Google Identity Services on mobile and extension-free browsers.
- Desktop Extension sync and Studio web sync share the existing `mai-score-history.json` app-data document and pull → merge → push behavior.
- Synced history now carries compact player metadata so future snapshots can restore the equipped icon and frame without storing large image data in Drive.
- Added explicit mobile, cross-device, account-choice, and token-expiry cases to the real-service test plan.

### Changed

- Appearance and Language in the Studio top bar are now an icon toggle and an icon-led dropdown instead of labelled fields.
- The chart constant renders as a bare `13.9` rather than `CONST 13.9`.
- Studio automatically opens the newest synchronized B50 in Live preview and restores public song jackets.
- Studio language is now a global control in the top bar rather than an export-style field.
- Google Drive now sits in the main Studio toolbar instead of occupying a separate row.
- Studio provides independent dark and light interface modes plus six curated export accent presets.
- Visible-content controls are now always exposed as high-contrast switch cards.
- Export timestamps now always use the device's local time zone.
- The export header separates the B50 total, New B15, and Old B35 into distinct score blocks without thousands separators.
- The Official Rating row and its visibility control have been removed from exported images.
- Google Drive controls are now a compact sync bar, with destructive and account-management actions moved into a secondary menu.
- Studio now uses the Milifix dark palette, ambient grid, subtle glass surfaces, and reduced-motion-safe transitions.

### Fixed

- Full-width song titles no longer run past the edge of their card. Both renderers measured text by counting characters, which treated a CJK glyph as no wider than an `i`.
- Fixed mobile Drive sync reporting successful history while leaving Live preview empty.
- Preview and downloaded exports now use the same B50 collection timestamp.
- Equipped frames now end above the New B15 section in every export layout instead of covering its label.

### Privacy

- Web OAuth access tokens are short-lived and kept only in page memory; they are never stored by Mai-Score or sent to the Studio server.

## [0.7.1] — 2026-07-30

### Changed

- Studio now always shows a Google Drive card with explicit unavailable, disconnected, checking, and connected states.
- **Connect Google Drive** in Studio opens an Extension-owned authorization window, preserving the `chrome.identity` user-gesture requirement without exposing OAuth tokens to the website.
- Studio refreshes Drive state after the authorization window closes or the user returns to the page.
- Sync, Disconnect, and Delete cloud history appear only after a confirmed connection.
- Direct Studio visits use the pinned official Extension ID, so an installed Mai-Score build can be detected without a previous B50 handoff.
- The account hint now clearly states that Chrome uses the current profile's Google account and that another account requires switching Chrome profiles before connecting.

### Fixed

- Added the missing Google authorization entry point to Studio.
- Prevented Studio from presenting cloud actions before it has verified both the Extension bridge and the Drive grant.
- Disconnect now remains visibly disconnected even if Google cannot confirm remote token revocation.

## [0.7.0] — 2026-07-29

### Added

- Mai-Score Studio at `mai-score.milifix.com` with live B50 preview and PNG/SVG export.
- Classic 5×10, Compact 5×10, and Landscape 10×5 layouts with Night, Light, and maimai themes.
- Timestamp, timezone, watermark, accent, frame, icon, cover, rating, achievement, level, and rank controls.
- Clearly labeled New B15 and Old B35 image regions with chart counts and subtotals.
- English, Traditional Chinese, and Japanese interfaces; English remains the default.
- Browser-local B50 snapshots and history with cross-collection differences.
- `mai-score/rhythm-record/v1` as a versioned cross-game record format and a connection registry for future game adapters.
- Optional experimental Google Drive `appDataFolder` history sync, explicit account-profile guidance, Disconnect, and separately confirmed cloud-history deletion.
- GitHub Actions verification for the Extension and Studio, plus installable preview artifacts on pull requests.

### Changed

- Studio now opens from a single-use Extension transfer token and receives embedded player/frame/cover assets without putting score data in the URL.
- Studio starts with an empty state rather than demo scores and restores the last local B50 when a one-time transfer expires.
- Direct PNG and JSON exports are grouped under a secondary selector while the primary flow opens Studio.
- B50 totals are recalculated from the highest 15 New and 35 Old chart ratings when importing data.
- Drive authorization is explicitly opt-in and remains disabled after Disconnect; background sync cannot silently reacquire access.

### Fixed

- Corrected maimai chart-rating coefficient boundaries and removed the incorrect AP/AP+ bonus.
- Excluded candidate sections after the official B15/B35 targets.
- Preserved authenticated frame, icon, and jacket images in Studio exports.
- Prevented language changes from overwriting the live Drive connection label.
- Made local-history deletion and cloud-history deletion disclose their exact, separate effects.

### Known limitations

- Google Drive sync is experimental and limited to approved OAuth test users until Google sensitive-scope verification and a production Web Store OAuth client are complete.
- The Japan-domestic adapter still needs validation against a real logged-in `maimaidx.jp` account.
- Chrome/Edge desktop is the supported Extension environment; mobile Chrome does not support desktop extensions.

## [0.6.0]

- Corrected core B50 rating calculations and added the packaged GitHub release workflow.
