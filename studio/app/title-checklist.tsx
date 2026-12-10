"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { evaluateTitles, titleTextKey } from "../lib/title-checklist";
import { MAX_TITLE_IMPORT_BYTES, mergeTitleNames, parseTitleImport } from "../lib/title-import";
import type { LanguageId, StudioData } from "../lib/types";

const groups = ["rating", "sss", "fc", "ap", "fdx", "manual"] as const;
const copy = {
  "zh-Hant": {
    title: "稱號獲取清單", search: "搜尋稱號或歌曲", pending: "只顯示未勾選",
    note: "收錄部分稱號。成績符合條件時會自動勾選，已在機台確認取得的稱號也可手動勾選。",
    met: "成績達標", equipped: "目前裝備", marked: "手動確認", all: "BASIC～MASTER", empty: "沒有符合的稱號",
    sameCredit: "同一局遊玩", storage: "無法儲存勾選，重新開啟後可能遺失。",
    labels: ["Rating 里程碑", "達成率", "Full Combo", "All Perfect", "Full Sync DX", "同局遊玩"]
  },
  ja: {
    title: "称号チェックリスト", search: "称号・曲名を検索", pending: "未チェックのみ",
    note: "一部の称号を収録しています。条件達成は成績から判定し、獲得済みの称号は手動でもチェックできます。",
    met: "条件達成", equipped: "装備中", marked: "手動確認", all: "BASIC～MASTER", empty: "該当する称号がありません",
    sameCredit: "同じクレジットでプレイ", storage: "チェックを保存できません。再表示時に失われる可能性があります。",
    labels: ["Rating 到達", "達成率", "Full Combo", "All Perfect", "Full Sync DX", "同一クレジット"]
  },
  en: {
    title: "Title checklist", search: "Search titles or songs", pending: "Show unchecked only",
    note: "Selected titles. Scores tick off matching requirements. You can also tick titles you have confirmed in game.",
    met: "Requirement met", equipped: "Equipped", marked: "Manually confirmed", all: "BASIC–MASTER", empty: "No matching titles",
    sameCredit: "Play in the same credit", storage: "Could not save checks. They may be lost when you reopen Studio.",
    labels: ["Rating milestones", "Achievement", "Full Combo", "All Perfect", "Full Sync DX", "Same-credit play"]
  }
};
const importCopy = {
  "zh-Hant": {
    button: "匯入已取得稱號", help: "支援 DX NET 稱號收藏頁 HTML、稱號清單 JSON、含稱號欄的 CSV，或每行一個稱號的 TXT。請選擇只包含已取得稱號的清單。",
    imported: "已匯入", other: "待補條件", any: "任一難度", failed: "無法匯入稱號，請檢查檔案格式與內容。",
    done: (count: number) => `新增 ${count} 個已取得稱號。`, remove: "移除匯入標記", busy: "匯入中…"
  },
  ja: {
    button: "獲得済み称号を読み込む", help: "DX NET の称号ページの HTML、称号リストの JSON、称号列のある CSV、1 行 1 件の TXT に対応します。獲得済みの称号リストを選んでください。",
    imported: "読み込み済み", other: "条件未登録", any: "難易度不問", failed: "読み込めませんでした。ファイル形式と内容を確認してください。",
    done: (count: number) => `${count} 件の獲得済み称号を追加しました。`, remove: "読み込み済みマークを外す", busy: "読み込み中…"
  },
  en: {
    button: "Import earned titles", help: "Use saved DX NET title collection HTML, a JSON title list, CSV with a title column, or TXT with one title per line. Choose a list of earned titles.",
    imported: "Imported", other: "Conditions not cataloged", any: "Any difficulty", failed: "Could not import titles. Check the file format and contents.",
    done: (count: number) => `Added ${count} earned titles.`, remove: "Remove imported check", busy: "Importing…"
  }
};

export default function TitleChecklist({ data, language }: { data: StudioData; language: LanguageId }) {
  const key = `mai-score:titles:v1:${titleTextKey(data.player.name)}`;
  return <Checklist key={key} storageKey={key} data={data} language={language} />;
}

function Checklist({ storageKey, data, language }: { storageKey: string; data: StudioData; language: LanguageId }) {
  const t = copy[language];
  const [marked, setMarked] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [pendingOnly, setPendingOnly] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const titles = useMemo(() => evaluateTitles(data), [data]);
  const i = importCopy[language];
  const fileInput = useRef<HTMLInputElement>(null);
  const [imported, setImported] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const importKey = `${storageKey}:imported`;

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(saved)) setMarked(saved.filter((id): id is string => typeof id === "string"));
      const savedImports: unknown = JSON.parse(localStorage.getItem(importKey) ?? "[]");
      if (Array.isArray(savedImports)) setImported(mergeTitleNames(savedImports.filter((name): name is string => typeof name === "string")));
    } catch {
      setStorageError(true);
    }
  }, [storageKey, importKey]);

  function saveImports(names: string[]) {
    setImported(names);
    try {
      localStorage.setItem(importKey, JSON.stringify(names));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || busy) return;
    setBusy(true);
    try {
      if (file.size > MAX_TITLE_IMPORT_BYTES) throw new Error("File too large");
      const next = mergeTitleNames(imported, parseTitleImport(file.name, await file.text()));
      if (next.length > 5000) throw new Error("Title limit exceeded");
      saveImports(next);
      setImportMessage(i.done(next.length - imported.length));
    } catch {
      setImportMessage(i.failed);
    } finally {
      setBusy(false);
    }
  }

  const importedKeys = new Set(imported.map(titleTextKey));
  const officialKeys = new Set(data.earnedTitles?.map(titleTextKey));
  const official = language === "zh-Hant" ? "DX NET 已取得" : language === "ja" ? "DX NET 獲得済み" : "Earned on DX NET";
  const knownKeys = new Set(titles.map(title => titleTextKey(title.name)));

  function toggle(id: string) {
    const next = marked.includes(id) ? marked.filter(value => value !== id) : [...marked, id];
    setMarked(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  const rows = titles.map(title => {
    const { condition } = title;
    const instruction = condition.kind === "rating"
      ? `Rating ≥ ${condition.target.toLocaleString(language)}`
      : condition.kind === "manual"
        ? `${condition.songs.join(" + ")} · ${t.sameCredit}`
        : `${condition.song} · DX · ${condition.difficulty === "all" ? t.all : condition.difficulty === "any" ? i.any : condition.difficulty.toUpperCase()} · ${condition.kind.toUpperCase()}`;
    const fromImport = importedKeys.has(titleTextKey(title.name));
    const fromDxNet = officialKeys.has(titleTextKey(title.name));
    return { ...title, instruction, fromImport, fromDxNet, checked: title.met || fromDxNet || fromImport || marked.includes(title.id) };
  });
  const shown = rows.filter(row => (!pendingOnly || !row.checked)
    && titleTextKey(`${row.name} ${row.instruction}`).includes(titleTextKey(query)));
  const uncataloged = mergeTitleNames(data.earnedTitles ?? [], imported).filter(name => !knownKeys.has(titleTextKey(name)));
  const shownUncataloged = pendingOnly ? [] : uncataloged.filter(name => titleTextKey(name).includes(titleTextKey(query)));
  const removeImport = (name: string) => saveImports(imported.filter(value => titleTextKey(value) !== titleTextKey(name)));

  return <details className="records-detail-panel title-checklist">
    <summary>{t.title} <small>{rows.filter(row => row.checked).length + uncataloged.length} / {rows.length + uncataloged.length}</small></summary>
    <div className="title-checklist-body">
      <p>{t.note} <a href="https://manalogues.com/maindex/title" target="_blank" rel="noreferrer">MaiDEX</a>
        {" · "}<a href="https://maimai.fandom.com/zh/wiki/稱號一覽#樂曲關連稱號" target="_blank" rel="noreferrer">樂曲關連稱號</a>
        {" · "}<a href="https://maimai.fandom.com/zh/wiki/各樂曲蒐藏物" target="_blank" rel="noreferrer">各樂曲蒐藏物</a>
        {" · "}<a href="https://maimai.fandom.com/zh/wiki/稱號一覽/非樂曲關連稱號" target="_blank" rel="noreferrer">非樂曲關連稱號</a>
      </p>
      <p>{i.help}</p>
      <div className="title-checklist-controls">
        <input ref={fileInput} type="file" accept=".json,.csv,.txt,.html,.htm" hidden onChange={importFile} />
        <button className="panel-secondary-button title-import-button" type="button" disabled={busy} onClick={() => fileInput.current?.click()}>{busy ? i.busy : i.button}</button>
        {importMessage && <p role="status">{importMessage}</p>}
      </div>
      <div className="title-checklist-controls">
        <input aria-label={t.search} placeholder={t.search} type="search" value={query} onChange={event => setQuery(event.target.value)} />
        <label><input type="checkbox" checked={pendingOnly} onChange={event => setPendingOnly(event.target.checked)} /> {t.pending}</label>
      </div>
      {storageError && <p role="status">{t.storage}</p>}
      {shown.length === 0 && shownUncataloged.length === 0 && <p role="status">{t.empty}</p>}
      {groups.map((group, index) => {
        const entries = shown.filter(row => row.condition.kind === group);
        if (!entries.length) return null;
        return <section key={group}>
          <h3>{t.labels[index]} <small>{entries.filter(row => row.checked).length} / {entries.length}</small></h3>
          <ul>{entries.map(row => <li key={row.id}>
            <label>
              <input type="checkbox" checked={row.checked} disabled={row.met || row.fromDxNet || (row.fromImport && busy)}
                onChange={() => row.fromImport ? removeImport(row.name) : toggle(row.id)} />
              <span><strong>{row.name}</strong><small>{row.instruction}</small></span>
              {row.checked && <small className="title-checklist-status">{row.earned ? t.equipped : row.fromDxNet ? official : row.fromImport ? i.imported : row.met ? t.met : t.marked}</small>}
            </label>
          </li>)}</ul>
        </section>;
      })}
      {shownUncataloged.length > 0 && <section>
        <h3>{i.other} <small>{shownUncataloged.length}</small></h3>
        <ul>{shownUncataloged.map(name => {
          const fromDxNet = officialKeys.has(titleTextKey(name));
          return <li key={titleTextKey(name)}>
          <label><input type="checkbox" checked disabled={busy || fromDxNet} aria-label={fromDxNet ? name : `${i.remove}: ${name}`} onChange={() => removeImport(name)} />
            <strong>{name}</strong><small className="title-checklist-status">{fromDxNet ? official : i.imported}</small>
          </label>
        </li>;
        })}</ul>
      </section>}
    </div>
  </details>;
}
