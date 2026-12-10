import { parseCsv } from "./sdvx-helper";
import { titleTextKey } from "./title-checklist";

export const MAX_TITLE_IMPORT_BYTES = 2_000_000;

export function mergeTitleNames(...lists: readonly (readonly string[])[]): string[] {
  const names = new Map<string, string>();
  for (const list of lists) {
    for (const value of list) {
      const name = value.trim();
      if (name && name.length <= 500 && !/[\u0000-\u001f\u007f]/.test(name)) {
        const key = titleTextKey(name);
        if (!names.has(key)) names.set(key, name);
      }
    }
  }
  return [...names.values()];
}

export function parseTitleImport(filename: string, content: string): string[] {
  const text = content.replace(/^\uFEFF/, "").trim();
  const extension = filename.split(".").at(-1)?.toLowerCase();
  let titles: string[];
  switch (extension) {
    case "json": {
      const value = JSON.parse(text);
      const list = Array.isArray(value) ? value : value?.titles ?? value?.trophies;
      if (!Array.isArray(list)) throw new Error("Expected a title list");
      titles = list.flatMap(entry => {
        if (typeof entry === "string") return [entry];
        const name = entry?.name ?? entry?.title;
        return typeof name === "string" && entry.owned !== false && entry.unlocked !== false ? [name] : [];
      });
      break;
    }
    case "csv": {
      const [header = [], ...rows] = parseCsv(text);
      const columns = header.map(titleTextKey);
      const title = columns.findIndex(value => ["title", "trophy", "name", "稱號", "称号"].includes(value));
      const owned = columns.findIndex(value => ["owned", "unlocked", "獲得済み", "已取得"].includes(value));
      if (title < 0) throw new Error("Expected a title column");
      titles = rows.flatMap(row => {
        const included = owned < 0 || ["true", "1", "yes", "✓", "已取得", "獲得済み"].includes(titleTextKey(row[owned] ?? ""));
        return included && row[title] ? [row[title]] : [];
      });
      break;
    }
    case "html":
    case "htm": {
      // Template content is inert and is never attached to the page.
      const template = document.createElement("template");
      template.innerHTML = text;
      titles = [...template.content.querySelectorAll(".trophy_block .trophy_inner_block")]
        .filter(node => !node.closest("[hidden], .locked, [data-owned='false']"))
        .map(node => node.textContent ?? "");
      break;
    }
    case "txt":
      titles = text.split(/\r?\n/);
      break;
    default:
      throw new Error("Unsupported title file");
  }
  const result = mergeTitleNames(titles);
  if (!result.length || result.length > 5000) throw new Error("Invalid title count");
  return result;
}
