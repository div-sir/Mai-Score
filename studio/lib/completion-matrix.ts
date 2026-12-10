import type { Difficulty, SheetRecord } from "../../src/lib/types";
import { catalogCompletion, type CompletionGoal } from "./catalog-completion";
import { joinCatalogRecords, type CatalogRecord } from "./catalog-records";
import type { StudioChartRecord } from "./types";

export const MATRIX_DIFFICULTIES = ["basic", "advanced", "expert", "master", "remaster"] as const;
const versions = [
  "maimai", "maimai PLUS", "GreeN", "GreeN PLUS", "ORANGE", "ORANGE PLUS", "PiNK", "PiNK PLUS",
  "MURASAKi", "MURASAKi PLUS", "MiLK", "MiLK PLUS", "FiNALE", "maimaiでらっくす", "maimaiでらっくす PLUS",
  "Splash", "Splash PLUS", "UNiVERSE", "UNiVERSE PLUS", "FESTiVAL", "FESTiVAL PLUS", "BUDDiES",
  "BUDDiES PLUS", "PRiSM", "PRiSM PLUS", "CiRCLE", "CiRCLE PLUS"
];
const versionOrder = new Map(versions.map((version, index) => [version, index]));

export function buildCompletionMatrix(
  sheets: readonly SheetRecord[],
  scores: readonly StudioChartRecord[],
  goal: CompletionGoal,
  includeUsUnavailable: boolean,
  difficulty?: Difficulty
) {
  const columns = new Map<string, { key: string; level: string; difficulty: Difficulty }>();
  const groups = new Map<string, Map<string, CatalogRecord[]>>();
  for (const chart of joinCatalogRecords(sheets, scores)) {
    const sheet = chart.sheet;
    if ((!includeUsUnavailable && sheet.usaUnavailable) || (difficulty && sheet.difficulty !== difficulty)) continue;
    const key = `${sheet.level}:${sheet.difficulty}`;
    columns.set(key, { key, level: sheet.level, difficulty: sheet.difficulty });
    const row = groups.get(sheet.version) ?? new Map<string, CatalogRecord[]>();
    const charts = row.get(key) ?? [];
    charts.push(chart);
    row.set(key, charts);
    groups.set(sheet.version, row);
  }

  const orderedColumns = [...columns.values()].sort((a, b) =>
    Number.parseFloat(a.level) - Number.parseFloat(b.level) || a.level.localeCompare(b.level)
    || MATRIX_DIFFICULTIES.indexOf(a.difficulty) - MATRIX_DIFFICULTIES.indexOf(b.difficulty));
  const rows = [...groups].sort(([a], [b]) =>
    (versionOrder.get(a) ?? versions.length) - (versionOrder.get(b) ?? versions.length) || a.localeCompare(b)
  ).map(([version, values]) => {
    const cells = new Map([...values].map(([key, charts]) => [key, catalogCompletion(charts, goal)]));
    return { version, cells, remaining: [...cells.values()].reduce((sum, cell) => sum + cell.gaps.length, 0) };
  });
  const cells = rows.flatMap(row => [...row.cells.values()]);
  return {
    columns: orderedColumns,
    rows,
    totalCells: cells.length,
    completedCells: cells.filter(cell => cell.gaps.length === 0).length,
    remaining: rows.reduce((sum, row) => sum + row.remaining, 0)
  };
}
