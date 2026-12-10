"use client";

import { useMemo, useRef, useState } from "react";
import type { Difficulty, SheetRecord } from "../../src/lib/types";
import type { CompletionGoal } from "../lib/catalog-completion";
import { buildCompletionMatrix, MATRIX_DIFFICULTIES } from "../lib/completion-matrix";
import type { LanguageId, StudioChartRecord } from "../lib/types";

const goals = { ap: "AP", sss: "SSS", sssPlus: "SSS+", fc: "FC", fdx: "FDX" } satisfies Record<CompletionGoal, string>;
const difficultyLabels = {
  basic: "BASIC", advanced: "ADVANCED", expert: "EXPERT", master: "MASTER", remaster: "Re:MASTER"
} satisfies Record<Difficulty, string>;

const copy = {
  "zh-Hant": {
    title: "版本 × 等級完成度", load: "載入完成度矩陣", loading: "載入曲庫中…", error: "曲庫載入失敗，請重試。",
    include: "包含美國未收錄曲目", goal: "達成目標", difficulty: "難度", all: "全部", version: "版本",
    completed: "格完成", remaining: "待補譜面", close: "關閉", achieved: "本格譜面皆達標。",
    below: "未達標", unobserved: "無已配對成績", ambiguous: "成績無法確認", more: "顯示更多",
    help: "✓ 代表整格達標，數字是尚無達標成績的譜面數。點格子查看明細，手機可左右滑動。"
  },
  ja: {
    title: "バージョン × レベル達成表", load: "達成表を読み込む", loading: "カタログを読み込み中…", error: "カタログの読み込みに失敗しました。",
    include: "米国未収録曲を含む", goal: "目標", difficulty: "難易度", all: "すべて", version: "バージョン",
    completed: "マス達成", remaining: "残り譜面", close: "閉じる", achieved: "このマスは全譜面達成済みです。",
    below: "目標未達", unobserved: "一致する成績なし", ambiguous: "成績を確認できません", more: "さらに表示",
    help: "✓ は全譜面達成、数字は達成を確認できていない譜面数です。マスを選択して詳細を表示できます。"
  },
  en: {
    title: "Version × level completion", load: "Load completion matrix", loading: "Loading catalog…", error: "Could not load the catalog. Try again.",
    include: "Include charts unavailable in the US", goal: "Goal", difficulty: "Difficulty", all: "All", version: "Version",
    completed: "cells complete", remaining: "Charts remaining", close: "Close", achieved: "All charts in this cell meet the goal.",
    below: "Below target", unobserved: "No matching score", ambiguous: "Score could not be verified", more: "Show more",
    help: "A check means every chart meets the goal. Numbers count charts without a qualifying score. Select a cell for details. Scroll sideways on mobile."
  }
};

export default function CompletionMatrix({ records, language }: { records: StudioChartRecord[]; language: LanguageId }) {
  const t = copy[language];
  const [catalog, setCatalog] = useState<SheetRecord[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [goal, setGoal] = useState<CompletionGoal>("ap");
  const [includeUsUnavailable, setIncludeUsUnavailable] = useState(true);
  const [difficulty, setDifficulty] = useState<Difficulty>();
  const [selected, setSelected] = useState<{ version: string; key: string }>();
  const [limit, setLimit] = useState(50);
  const dialog = useRef<HTMLDialogElement>(null);
  const matrix = useMemo(() => buildCompletionMatrix(catalog, records, goal, includeUsUnavailable, difficulty),
    [catalog, records, goal, includeUsUnavailable, difficulty]);
  const levels = new Map<string, number>();
  for (const column of matrix.columns) levels.set(column.level, (levels.get(column.level) ?? 0) + 1);
  const cell = selected && matrix.rows.find(row => row.version === selected.version)?.cells.get(selected.key);
  const column = selected && matrix.columns.find(item => item.key === selected.key);
  const number = (value: number) => value.toLocaleString(language);

  async function load() {
    setState("loading");
    try {
      const response = await fetch("/data/catalog.json");
      if (!response.ok) throw new Error("Catalog unavailable");
      const value = await response.json();
      if (value.schema !== "mai-score/catalog/v1" || value.region !== "intl" || !value.source?.usaAvailabilitySource
          || !Array.isArray(value.sheets) || !value.sheets.length || value.sheets.length !== value.source.sheets) {
        throw new Error("Invalid regional catalog");
      }
      const ids = new Set<string>();
      for (const sheet of value.sheets) {
        if (!sheet || typeof sheet.sheetId !== "string" || !sheet.sheetId || ids.has(sheet.sheetId)
            || typeof sheet.title !== "string" || typeof sheet.version !== "string"
            || typeof sheet.level !== "string" || !MATRIX_DIFFICULTIES.includes(sheet.difficulty)
            || !["std", "dx"].includes(sheet.type)) throw new Error("Invalid chart");
        ids.add(sheet.sheetId);
      }
      setCatalog(value.sheets);
      setState("ready");
    } catch {
      setState("error");
    }
  }

  return <details className="records-detail-panel completion-matrix">
    <summary>{t.title}</summary>
    <div className="completion-matrix-body">
      {state !== "ready" ? <>
        <button className="panel-primary-button" type="button" disabled={state === "loading"} onClick={() => void load()}>
          {state === "loading" ? t.loading : t.load}
        </button>
        {state === "error" && <p role="alert">{t.error}</p>}
      </> : <>
        <div className="completion-matrix-controls">
          <strong>{number(matrix.completedCells)} / {number(matrix.totalCells)} {t.completed}</strong>
          <label>{t.goal} <select value={goal} onChange={event => setGoal(event.target.value as CompletionGoal)}>
            {Object.entries(goals).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
          <label>{t.difficulty} <select value={difficulty ?? ""} onChange={event => setDifficulty((event.target.value || undefined) as Difficulty | undefined)}>
            <option value="">{t.all}</option>
            {MATRIX_DIFFICULTIES.map(value => <option key={value} value={value}>{difficultyLabels[value]}</option>)}
          </select></label>
          <label><input type="checkbox" checked={includeUsUnavailable} onChange={event => setIncludeUsUnavailable(event.target.checked)} /> {t.include}</label>
        </div>
        <p className="completion-matrix-help">{t.help}</p>
        <div className="completion-matrix-scroll" tabIndex={0} role="region" aria-label={t.title}>
          <table aria-label={t.title}>
            <thead>
              <tr><th rowSpan={2} scope="col">{t.version}</th>
                {[...levels].map(([level, count]) => <th key={level} colSpan={count} scope="colgroup">{level}</th>)}
                <th rowSpan={2} scope="col">{t.remaining}</th>
              </tr>
              <tr>{matrix.columns.map(item => <th key={item.key} scope="col" className={`matrix-${item.difficulty}`} title={difficultyLabels[item.difficulty]}>
                {difficultyLabels[item.difficulty][0]}
              </th>)}</tr>
            </thead>
            <tbody>{matrix.rows.map(row => <tr key={row.version}>
              <th scope="row">{row.version}</th>
              {matrix.columns.map(item => {
                const value = row.cells.get(item.key);
                return <td key={item.key}>{value && <button type="button"
                  className={`matrix-${item.difficulty}${value.gaps.length === 0 ? " matrix-complete" : ""}`}
                  aria-label={`${row.version} · ${item.level} ${difficultyLabels[item.difficulty]} · ${value.completed}/${value.total} ${goals[goal]}`}
                  onClick={() => {
                    setSelected({ version: row.version, key: item.key });
                    setLimit(50);
                    dialog.current?.showModal();
                  }}>{value.gaps.length === 0 ? "✓" : number(value.gaps.length)}</button>}</td>;
              })}
              <td>{number(row.remaining)}</td>
            </tr>)}</tbody>
            <tfoot><tr><th scope="row">{t.remaining}</th>
              {matrix.columns.map(item => <td key={item.key}>
                {number(matrix.rows.reduce((sum, row) => sum + (row.cells.get(item.key)?.gaps.length ?? 0), 0))}
              </td>)}
              <td>{number(matrix.remaining)}</td>
            </tr></tfoot>
          </table>
        </div>
      </>}
      <dialog ref={dialog} className="b50-chart-dialog completion-matrix-dialog" aria-label={t.title} onClick={event => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.current?.close();
      }}>
        <form method="dialog" className="b50-dialog-close"><button type="submit" aria-label={t.close} autoFocus>×</button></form>
        {cell && column && selected && <>
          <h2>{selected.version} · {column.level} {difficultyLabels[column.difficulty]}</h2>
          <p>{goals[goal]} · {number(cell.completed)} / {number(cell.total)} · {t.remaining} {number(cell.gaps.length)}</p>
          {cell.gaps.length === 0 ? <p>{t.achieved}</p> : <ul>
            {cell.gaps.slice(0, limit).map(({ chart, reason }) => <li key={chart.sheet.sheetId}>
              <strong>{chart.sheet.title}</strong>
              <small>{chart.sheet.type.toUpperCase()} · {reason === "below-target"
                ? `${t.below} · ${chart.score?.achievementRate.toFixed(4)}%${chart.score?.comboFlag ? ` · ${chart.score.comboFlag.toUpperCase()}` : ""}${chart.score?.syncFlag ? ` · ${chart.score.syncFlag.toUpperCase()}` : ""}`
                : t[reason]}</small>
            </li>)}
          </ul>}
          {cell.gaps.length > limit && <button className="panel-secondary-button" type="button" onClick={() => setLimit(value => value + 50)}>{t.more}</button>}
        </>}
      </dialog>
    </div>
  </details>;
}
