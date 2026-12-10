export const MAX_EARNED_TITLES = 5000;

/** Optional because a missing or unreadable collection is not an empty one. */
export function parseEarnedTitles(value: unknown): string[] | undefined {
  if (!Array.isArray(value) || !value.length || value.length > MAX_EARNED_TITLES) return undefined;
  const titles = new Map<string, string>();
  for (const raw of value) {
    if (typeof raw !== "string") continue;
    const name = raw.trim();
    if (!name || name.length > 500 || /[\u0000-\u001f\u007f]/.test(name)) continue;
    const key = name.normalize("NFKC").replace(/\s+/g, " ").toLowerCase();
    if (!titles.has(key)) titles.set(key, name);
  }
  return titles.size ? [...titles.values()] : undefined;
}

export function readTitleCards(root: ParentNode): string[] | undefined {
  return parseEarnedTitles([...root.querySelectorAll(".trophy_block .trophy_inner_block")]
    .filter(node => !node.closest("[hidden], .locked, [data-owned='false'], [aria-hidden='true']"))
    .map(node => node.textContent ?? ""));
}

export function readDxNetEarnedTitles(document: Document): string[] | undefined {
  const main = document.querySelector(".main_wrapper");
  if (!main) return undefined;
  // Require collection-page evidence so a redirect to the profile cannot
  // report the equipped title as a successfully collected collection.
  const forms = [...main.querySelectorAll('form[action*="/collection/trophy/"], form[action*="/collection/title/"]')];
  const panels = forms.flatMap(form => {
    if (form.closest(".locked, [hidden], [data-owned='false']") || form.querySelector(":disabled")) return [];
    return readTitleCards(form) ?? [];
  });
  if (!panels.length) return undefined;
  const equipped = main.querySelector(".collection_setting_block");
  return parseEarnedTitles([...(equipped ? readTitleCards(equipped) ?? [] : []), ...panels]);
}
