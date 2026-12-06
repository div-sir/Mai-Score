import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gunzipSync, gzipSync } from "node:zlib";

const SOURCE = "https://raw.githubusercontent.com/gekichumai/dxrating/main/packages/dxdata/dxdata.json";
const USA_HIDDEN_SOURCE = "https://raw.githubusercontent.com/zetaraku/arcade-songs-fetch/b3396c0765f1047acd7727e84974cf86b0f18426/data/maimai/usa-hidden-songs.json";
// The International release trails Japan. Update this only after SEGA launches
// the named version on the International service; individual future-version
// charts may be flagged intl upstream before that rollout happens.
const INTERNATIONAL_VERSION = "CiRCLE PLUS";
const [response, usaResponse] = await Promise.all([fetch(SOURCE), fetch(USA_HIDDEN_SOURCE)]);
if (!response.ok) throw new Error(`dxdata download failed: ${response.status}`);
if (!usaResponse.ok) throw new Error(`USA availability download failed: ${usaResponse.status}`);
const usaHidden = new Set(await usaResponse.json());
const previousSheets = JSON.parse(gunzipSync(await readFile("public/data/sheets.json.gz")));
const previousById = new Map(previousSheets.map(sheet => [sheet.sheetId, sheet]));
// Confirmed International removals. Regional flags can change in bulk when
// the source refreshes Japan; keep previously cataloged charts pending review.
const intlRemoved = new Set(["Burn My Soul"]);
const sourceText = await response.text();
const dxdata = JSON.parse(sourceText);
const difficulties = new Set(["basic", "advanced", "expert", "master", "remaster"]);
// DX NET International can receive a chart before dxdata's regional flag is
// updated. Keep evidence-backed availability fixes here so a later catalog
// refresh does not silently remove them; once upstream flips the flag this is
// harmless because each source sheet is still emitted only once.
const intlAvailabilityOverrides = new Map([
  ["魔理沙は大変なものを盗んでいきました\u0000dx", {}],
  ["Intergalactic Bound\u0000dx", {}],
  ["LEMON MELON COOKIE\u0000dx", {}],
  ["バッド・ダンス・ホール\u0000dx", {}],
  ["Cryogenic\u0000dx", {}],
  ["純情アルメリア\u0000dx", {}],
  ["運命線上のアリア\u0000dx", {}],
  ["Absolute Queen\u0000dx", {}],
  // Performai International announcements for Nov 27 and Dec 4, 2026.
  ...[
    "私たちは、花になる", "色彩過剰のダイアリーミュージック", "イレギュラーマン", "ちっちゃな私",
    "Here the Our MIRAI!", "2代目閻魔", "シスターに懺悔を", "オトヒメモリー☆ウタゲーション",
    "歌え踊れや桃源郷！", "OV3RCLOCK"
  ].map(title => [`${title}\u0000dx`, { version: INTERNATIONAL_VERSION }]),
  // Observed on International DX NET on 2026-10-29. Upstream currently
  // labels this MAGiCAL, so pin it to the active International release until
  // the regional metadata catches up.
  ["魔法仕掛けのファンタジア\u0000dx", { version: INTERNATIONAL_VERSION }]
]);
const versionOrder = new Map(dxdata.versions.map(({ version }, index) => [version, index]));
const internationalVersionOrder = versionOrder.get(INTERNATIONAL_VERSION);
if (internationalVersionOrder === undefined) throw new Error(`Unknown International version: ${INTERNATIONAL_VERSION}`);
const sheets = [];

for (const song of dxdata.songs) {
  if (intlRemoved.has(song.title)) continue;
  for (const sheet of song.sheets) {
    const availabilityOverride = intlAvailabilityOverrides.get(`${song.title}\u0000${sheet.type}`);
    const override = sheet.regionOverrides?.intl ?? {};
    const effectiveVersion = availabilityOverride?.version ?? override.version ?? sheet.version;
    const availableInternationally = (sheet.regions?.intl
      || availabilityOverride !== undefined)
      && (versionOrder.get(effectiveVersion) ?? Number.POSITIVE_INFINITY) <= internationalVersionOrder;
    if (!availableInternationally || !difficulties.has(sheet.difficulty) || !["std", "dx"].includes(sheet.type)) continue;
    const songId = String(song.songId);
    const sheetId = [songId, sheet.type, sheet.difficulty].join("__dxrt__");
    const previous = previousById.get(sheetId);
    previousById.delete(sheetId);
    sheets.push({
      sheetId,
      songId,
      title: song.title,
      type: sheet.type,
      difficulty: sheet.difficulty,
      level: override.level ?? previous?.level ?? sheet.level,
      internalLevelValue: override.levelValue ?? override.internalLevelValue
        ?? sheet.multiverInternalLevelValue?.[INTERNATIONAL_VERSION]
        ?? previous?.internalLevelValue
        ?? sheet.internalLevelValue,
      version: effectiveVersion,
      imageName: song.imageName,
      ...(usaHidden.has(song.title) || (sheet.regions?.intl && sheet.regions?.usa === false)
        ? { usaUnavailable: true } : {})
    });
  }
}
for (const sheet of previousById.values()) {
  if (!intlRemoved.has(sheet.title)) {
    sheets.push(usaHidden.has(sheet.title) ? { ...sheet, usaUnavailable: true } : sheet);
  }
}

sheets.sort((a, b) => a.title.localeCompare(b.title, "ja") || a.type.localeCompare(b.type) || a.difficulty.localeCompare(b.difficulty));
await mkdir("public/data", { recursive: true });
await mkdir("src/data", { recursive: true });
const compressedSheets = gzipSync(JSON.stringify(sheets), { level: 9 });
// zlib writes the host OS into byte 9 of the gzip header. Normalizing it to
// "unknown" keeps the generated catalog byte-for-byte identical on macOS and
// the Linux GitHub Actions runner.
compressedSheets[9] = 0xff;
await writeFile("public/data/sheets.json.gz", compressedSheets);
await writeFile("src/data/source.json", `${JSON.stringify({
  source: SOURCE,
  region: "intl",
  version: INTERNATIONAL_VERSION,
  usaAvailabilitySource: USA_HIDDEN_SOURCE,
  updateTime: dxdata.updateTime,
  sha256: createHash("sha256").update(sourceText).digest("hex"),
  sheets: sheets.length
}, null, 2)}\n`);
console.log(`Wrote ${sheets.length} International ${INTERNATIONAL_VERSION} sheets (${dxdata.updateTime}).`);
