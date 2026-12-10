import { JSDOM } from "jsdom";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import PlayQueuePanel from "../studio/app/play-queue";
import CatalogPanel from "../studio/app/catalog";
import ChartDetail from "../studio/app/chart-detail";
import RecordsDashboard from "../studio/app/records";
import TitleChecklist from "../studio/app/title-checklist";
import CompletionMatrix from "../studio/app/completion-matrix";
import { emptyQueue, parseQueue, QUEUE_KEY } from "../studio/lib/play-queue";
import type { StudioData } from "../studio/lib/types";

let dom: JSDOM;
let root: Root;
let host: HTMLDivElement;
const record = { title: "Test song", type: "dx" as const, difficulty: "master" as const, displayedLevel: "14", achievementRate: 99 };
beforeEach(() => {
  dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://studio.example" });
  vi.stubGlobal("window", dom.window);
  vi.stubGlobal("document", dom.window.document);
  vi.stubGlobal("localStorage", dom.window.localStorage);
  vi.stubGlobal("React", React);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); dom.window.close(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
async function render() { await act(async () => root.render(React.createElement(PlayQueuePanel, { records: [record], language: "en" }))); }

it("opens matrix cell details and recomputes completion when US exclusions are enabled", async () => {
  const sheet = { sheetId: "played", title: record.title, type: "dx", difficulty: "master", level: "14", version: "CiRCLE" };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({
    schema: "mai-score/catalog/v1", region: "intl",
    source: { sheets: 2, usaAvailabilitySource: "fixture" },
    sheets: [sheet, { ...sheet, sheetId: "hidden", title: "Hidden song", usaUnavailable: true }]
  }) }));
  await act(async () => root.render(React.createElement(CompletionMatrix, {
    records: [{ ...record, chartId: "played", comboFlag: "ap" }], language: "en"
  })));
  await act(async () => host.querySelector<HTMLButtonElement>(".panel-primary-button")!.click());
  const tbody = host.querySelector("tbody")!;
  const dialog = host.querySelector("dialog")!;
  Object.defineProperty(dialog, "showModal", { value: () => dialog.setAttribute("open", "") });
  expect(tbody.querySelector("button")?.textContent).toBe("1");
  await act(async () => tbody.querySelector("button")!.click());
  expect(dialog.open).toBe(true);
  expect(dialog.textContent).toContain("Hidden song");
  expect(dialog.textContent).toContain("No matching score");
  dialog.removeAttribute("open");
  await act(async () => host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click());
  expect(tbody.querySelector("button")?.textContent).toBe("✓");
});

it("restores manual title checks for the same player when reopened", async () => {
  const data: StudioData = {
    schema: "mai-score/v1", exportedAt: "2026-12-06T00:00:00Z",
    player: { name: "Test", title: "", rating: 1000 }, records: [],
    b15Rating: 0, b35Rating: 0, b50Rating: 0
  };
  const mount = () => act(async () => root.render(React.createElement(TitleChecklist, { data, language: "en" })));
  const checkFor = (name: string) => [...host.querySelectorAll("li label")]
    .find(label => label.querySelector("strong")?.textContent === name)!
    .querySelector<HTMLInputElement>("input")!;
  await mount();
  expect(checkFor("れーてぃんぐ1000たっせい～！").checked).toBe(true);
  expect(checkFor("Nice boat.").checked).toBe(false);
  await act(async () => checkFor("Nice boat.").click());
  await act(async () => root.render(null));
  await mount();
  expect(checkFor("Nice boat.").checked).toBe(true);
});

it("checks DX NET titles even when scores do not prove their unlock conditions", async () => {
  const data: StudioData = {
    schema: "mai-score/v1", exportedAt: "2026-12-09T00:00:00Z",
    player: { name: "Test", title: "", rating: 0 }, records: [],
    earnedTitles: ["You are KING", "Uncataloged title"],
    b15Rating: 0, b35Rating: 0, b50Rating: 0
  };
  await act(async () => root.render(React.createElement(TitleChecklist, { data, language: "en" })));
  for (const title of data.earnedTitles!) {
    const label = [...host.querySelectorAll("li label")].find(item => item.querySelector("strong")?.textContent === title);
    expect(label?.querySelector("input")?.checked).toBe(true);
    expect(label?.textContent).toContain("Earned on DX NET");
  }
});

it("switches Records plate progress to the USA catalog", async () => {
  const sheet = {
    sheetId: "available", songId: "1", title: record.title, type: "dx", difficulty: "master",
    level: "14", version: "PRiSM", internalLevelValue: 14
  };
  const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({
    schema: "mai-score/catalog/v1", region: "intl",
    source: { sheets: 2, usaAvailabilitySource: "fixture" },
    sheets: [sheet, { ...sheet, sheetId: "hidden", songId: "2", title: "Hidden", usaUnavailable: true }]
  }) });
  vi.stubGlobal("fetch", fetcher);
  const data: StudioData = {
    schema: "mai-score/v1", exportedAt: "2026-12-04T00:00:00Z",
    player: { name: "Test", title: "", rating: 0 }, records: [],
    fullRecords: [{ ...record, chartId: "available", version: "PRiSM", achievementRate: 100 }],
    versionTotals: [{ version: "PRiSM", basic: 0, advanced: 0, expert: 0, master: 2, remaster: 0 }],
    b15Rating: 0, b35Rating: 0, b50Rating: 0
  };
  await act(async () => root.render(React.createElement(RecordsDashboard, {
    data, history: [], language: "en", assets: { covers: {} }
  })));
  expect(host.querySelector(".plate-grid")?.textContent).toContain("1 / 2");
  for (const label of ["将", "極", "神", "舞舞"]) {
    expect(host.querySelector(".plate-grid")?.textContent).toContain(label);
  }
  const select = [...host.querySelectorAll("select")].find(input => input.querySelector('option[value="usa"]'))!;
  await act(async () => {
    select.value = "usa";
    select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
  expect(fetcher).toHaveBeenCalledWith("/data/catalog.json");
  const results = host.querySelector(".plate-grid")?.textContent;
  expect(results).toContain("将1 / 1");
  expect(results).toContain("極0 / 1");
  expect(results).toContain("神0 / 1");
  expect(results).toContain("舞舞0 / 1");
});
it("loads catalog on demand and requires explicit International comparison", async () => {
  const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ schema: "mai-score/catalog/v1", region: "intl", source: { sheets: 1, updateTime: "2026-08-09" }, sheets: [{ sheetId: "one", songId: "one", title: record.title, type: "dx", difficulty: "master", level: "14", internalLevelValue: 14, version: "A" }] }) });
  vi.stubGlobal("fetch", fetcher);
  await act(async () => root.render(React.createElement(CatalogPanel, { records: [record], language: "en" })));
  expect(fetcher).not.toHaveBeenCalled();
  expect(host.querySelector("button")!.classList.contains("panel-primary-button")).toBe(true);
  await act(async () => host.querySelector<HTMLButtonElement>("button")!.click());
  expect(host.textContent).toContain("Test song");
  expect(host.textContent).not.toContain("99.0000%");
  await act(async () => host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click());
  expect(host.textContent).toContain("99.0000%");
  expect(host.textContent).toContain("1Below target");
  const range = [...host.querySelectorAll("select")].find(s => [...s.options].some(o => o.value === "below-target"))!;
  await act(async () => { range.value = "below-target"; range.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
  expect(host.querySelectorAll("li")).toHaveLength(1);
  await act(async () => host.querySelector<HTMLButtonElement>("li button")!.click());
  expect(host.textContent).toContain("Needs explicit B15/B35 eligibility");
  await act(async () => { range.value = "unobserved"; range.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
  expect(host.querySelectorAll("li")).toHaveLength(0);
});
it("reports unavailable catalog without fabricating charts", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
  await act(async () => root.render(React.createElement(CatalogPanel, { records: [], language: "en" })));
  await act(async () => host.querySelector<HTMLButtonElement>("button")!.click());
  expect(host.querySelector('[role="alert"]')!.textContent).toContain("Load failed");
  expect(host.querySelectorAll("li")).toHaveLength(0);
});
it("filters the International catalog by chart constant", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({
    schema: "mai-score/catalog/v1", region: "intl",
    source: { sheets: 2, updateTime: "2026-09-09" },
    sheets: [
      { sheetId: "high", songId: "high", title: "High constant", type: "dx", difficulty: "master", level: "13+", internalLevelValue: 13.7, version: "A" },
      { sheetId: "low", songId: "low", title: "Low constant", type: "std", difficulty: "expert", level: "12", internalLevelValue: 12, version: "B" }
    ]
  }) }));
  await act(async () => root.render(React.createElement(CatalogPanel, { records: [], language: "en" })));
  await act(async () => host.querySelector<HTMLButtonElement>("button")!.click());
  const constant = host.querySelector<HTMLSelectElement>('select[aria-label="Chart constant"]')!;
  await act(async () => { constant.value = "13.7"; constant.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
  expect(host.textContent).toContain("High constant");
  expect(host.textContent).not.toContain("Low constant");
  expect(host.textContent).toContain("13.7");
});
it("combines advanced catalog filters, song ID search and sorting", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({
    schema: "mai-score/catalog/v1", region: "intl", source: { sheets: 3, updateTime: "2026-09-11" },
    sheets: [
      { sheetId: "alpha-dx-master", songId: "100", title: "Alpha", type: "dx", difficulty: "master", level: "13+", internalLevelValue: 13.7, version: "New" },
      { sheetId: "beta-std-expert", songId: "200", title: "Beta", type: "std", difficulty: "expert", level: "12", internalLevelValue: 12.4, version: "Old" },
      { sheetId: "gamma-dx-master", songId: "300", title: "Gamma", type: "dx", difficulty: "master", level: "14", internalLevelValue: 14, version: "Old" }
    ]
  }) }));
  await act(async () => root.render(React.createElement(CatalogPanel, { records: [], language: "en" })));
  await act(async () => host.querySelector<HTMLButtonElement>("button")!.click());
  const difficulty = host.querySelector<HTMLSelectElement>('select[aria-label="Difficulty"]')!;
  const type = host.querySelector<HTMLSelectElement>('select[aria-label="Chart type"]')!;
  const version = host.querySelector<HTMLSelectElement>('select[aria-label="Version"]')!;
  await act(async () => {
    difficulty.value = "master"; difficulty.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    type.value = "dx"; type.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    version.value = "Old"; version.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
  expect(host.textContent).toContain("Gamma");
  expect(host.textContent).not.toContain("Alpha");
  expect(host.textContent).not.toContain("Beta");
  await act(async () => host.querySelector<HTMLButtonElement>(".catalog-reset")!.click());
  const search = host.querySelector<HTMLInputElement>('input[type="search"]')!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value")!.set!.call(search, "200");
    search.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    search.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
  expect(host.textContent).toContain("Beta");
  expect(host.textContent).not.toContain("Gamma");
});
it("opens collected sibling difficulties and labels saved best observations", async () => {
  const sibling = { ...record, difficulty: "expert" as const, displayedLevel: "12", achievementRate: 100.5 };
  const otherType = { ...record, type: "std" as const, difficulty: "expert" as const, achievementRate: 100 };
  const history = [{ generatedAt: "2026-08-01T00:00:00.000Z", savedAt: "2026-08-01T00:01:00.000Z", source: "test", language: "en" as const, playerName: "P", officialRating: 0, b50Rating: 290, records: [{ ...record, chartRating: 290, bucket: "b15" as const }] }];
  await act(async () => root.render(React.createElement(ChartDetail, { record, records: [record, sibling, otherType], history, language: "en" })));
  const details = host.querySelector("details")!;
  await act(async () => { Object.defineProperty(details, "open", { configurable: true, value: true }); details.dispatchEvent(new dom.window.Event("toggle")); });
  expect(host.textContent).toContain("MASTERLv 1499.0000%");
  expect(host.textContent).toContain("EXPERTLv 12100.5000%");
  expect(host.textContent).not.toContain("100.0000%");
  expect(host.textContent).toContain("Observed best history");
  expect(host.textContent).toContain("99.0000%290 RA");
});
async function submit() { await act(async () => host.querySelector("form")!.dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }))); }
async function selectChart() {
  const select = host.querySelector("select")!;
  await act(async () => { select.value = select.options[1].value; select.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
}
it("saves, edits, removes and reloads a browser-local goal", async () => {
  await render();
  expect(host.querySelector<HTMLButtonElement>('button[type="submit"]')!.classList.contains("panel-primary-button")).toBe(true);
  await selectChart();
  await submit();
  expect(parseQueue(localStorage.getItem(QUEUE_KEY)).goals).toHaveLength(1);
  expect(host.textContent).toContain("Saved in this browser");
  await act(async () => root.unmount());
  root = createRoot(host);
  await render();
  expect(host.querySelectorAll("li")).toHaveLength(1);
  const buttons = host.querySelector("li")!.querySelectorAll("button");
  expect(buttons[0].classList.contains("panel-secondary-button")).toBe(true);
  expect(buttons[1].classList.contains("panel-danger-button")).toBe(true);
  await act(async () => buttons[0].click());
  expect(host.querySelector("select")!.value).toBe(JSON.stringify(["Test song", "dx", "master"]));
  await submit();
  expect(parseQueue(localStorage.getItem(QUEUE_KEY)).goals).toHaveLength(1);
  await act(async () => buttons[1].click());
  expect(parseQueue(localStorage.getItem(QUEUE_KEY))).toEqual(emptyQueue());
});
it("preserves malformed data and disables writes", async () => {
  localStorage.setItem(QUEUE_KEY, "broken-json");
  await render();
  expect(host.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
  expect(host.textContent).toContain("Cannot read or save");
  expect(localStorage.getItem(QUEUE_KEY)).toBe("broken-json");
});
it("reports quota failure without displaying a saved goal", async () => {
  await render();
  await selectChart();
  vi.spyOn(dom.window.Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Quota"); });
  await submit();
  expect(host.textContent).toContain("Cannot read or save");
  expect(host.textContent).not.toContain("Saved in this browser");
  expect(host.querySelectorAll("li")).toHaveLength(0);
});
it("preserves another tab's goal when saving", async () => {
  await render();
  localStorage.setItem(QUEUE_KEY, JSON.stringify({ ...emptyQueue(), goals: [{ chartKey: "another-chart", target: 100, note: "other tab" }] }));
  await selectChart();
  await submit();
  expect(parseQueue(localStorage.getItem(QUEUE_KEY)).goals).toHaveLength(2);
});

it("switches plate progress to a clearly labelled MASTER-only view", async () => {
  const { default: RecordsDashboard } = await import("../studio/app/records");
  dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  dom.window.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new dom.window.Event("close")); };
  const master = { ...record, title: "Master target", version: "A", internalLevelValue: 14, comboFlag: "fc" as const };
  const expert = { ...record, title: "Expert target", difficulty: "expert" as const, version: "A", internalLevelValue: 13.7 };
  const data: StudioData = {
    schema: "mai-score/v1", exportedAt: "2026-09-09T00:00:00.000Z",
    player: { name: "P", title: "", rating: 0 }, records: [], fullRecords: [master, expert],
    versionTotals: [{ version: "A", basic: 1, advanced: 1, expert: 1, master: 1, remaster: 0 }],
    plateProgress: [
      { kind: "kiwami", version: "A", completed: 1, total: 4 },
      { kind: "shou", version: "A", completed: 0, total: 4 },
      { kind: "kami", version: "A", completed: 0, total: 4 },
      { kind: "maimai", version: "A", completed: 0, total: 4 }
    ],
    b15Rating: 0, b35Rating: 0, b50Rating: 0
  };
  await act(async () => root.render(React.createElement(RecordsDashboard, { data, assets: { covers: {} }, history: [], language: "en" })));
  expect(host.querySelector(".records-reset")!.classList.contains("is-placeholder")).toBe(true);
  expect(host.querySelectorAll('.difficulty-range-filter input[type="range"]')).toHaveLength(2);
  const masterOnly = [...host.querySelectorAll<HTMLButtonElement>(".records-quick-filters>button")].find(button => button.textContent === "MASTER only")!;
  await act(async () => masterOnly.click());
  expect(masterOnly.getAttribute("aria-pressed")).toBe("true");
  expect(host.querySelector(".completion-grid")!.textContent).toContain("Master target");
  expect(host.querySelector(".completion-grid")!.textContent).not.toContain("Expert target");
  await act(async () => host.querySelector<HTMLButtonElement>(".records-reset")!.click());
  expect(host.querySelector(".records-reset")!.classList.contains("is-placeholder")).toBe(true);
  const constant = host.querySelector<HTMLSelectElement>('.records-filters select[aria-label="Constant"]')!;
  await act(async () => { constant.value = "14"; constant.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
  expect(host.querySelector(".records-advanced-filters summary")!.textContent).toContain("1");
  expect(host.querySelector(".records-reset")!.textContent).toContain("Reset filters1");
  const completionGrid = host.querySelector(".completion-grid")!;
  expect(completionGrid.textContent).toContain("Master targetDX · MASTER · 14 · 14.0");
  expect(completionGrid.textContent).not.toContain("Expert target");
  await act(async () => host.querySelector<HTMLButtonElement>(".completion-card")!.click());
  expect(host.querySelector<HTMLDialogElement>(".record-chart-dialog")!.open).toBe(true);
  expect(host.textContent).toContain("Song details");
  expect(host.querySelector(".plate-grid")!.textContent).toContain("1 / 4");
  const toggle = host.querySelector<HTMLInputElement>(".plate-master-only input")!;
  await act(async () => toggle.click());
  expect(host.querySelector(".plate-grid")!.textContent).toContain("1 / 1");
  expect(host.textContent).toContain("actual plates still require BASIC–MASTER");
});

it("switches collected difficulties in the chart dialog and closes it from the backdrop", async () => {
  const { default: B50Preview } = await import('../studio/app/b50-preview');
  const { renderStudioSvg } = await import('../studio/lib/render');
  const { DEFAULT_OPTIONS } = await import('../studio/lib/types');
  const chart = { ...record, internalLevelValue: 14, achievementRate: 99, chartRating: 291, imageName: 'test-cover', bucket: 'b15' as const };
  const sibling = { ...record, difficulty: 'expert' as const, displayedLevel: '12', internalLevelValue: 12, achievementRate: 100, chartRating: 259, imageName: 'test-cover' };
  const data = { schema:'mai-score/v1', exportedAt:'2026-09-07T00:00:00Z', player:{name:'Test',title:'',rating:291}, records:[chart], fullRecords:[chart,sibling], b15Rating:291,b35Rating:0,b50Rating:291 };
  const assets = { covers: { 'test-cover': 'data:image/png;base64,AA==' } };
  dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  dom.window.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new dom.window.Event('close')); };
  await act(async () => root.render(React.createElement(B50Preview, {data,assets,history:[],language:'en',rendered:renderStudioSvg(data,DEFAULT_OPTIONS,'en'),previewUrl:'data:image/svg+xml,<svg/>'})));
  await act(async () => host.querySelector<HTMLButtonElement>('.b50-chart-hit')!.click());
  expect(host.querySelector('dialog')!.open).toBe(true);
  expect(host.textContent).toContain('At least +1 Rating');
  expect(host.querySelector('.achievement-orbit')).not.toBeNull();
  expect(host.querySelector('.b50-dialog-hero .upgrade-cover img')?.getAttribute('src')).toBe(assets.covers['test-cover']);
  expect(host.querySelectorAll('.b50-target-grid article').length).toBeGreaterThan(0);
  expect(host.textContent).toContain('Observed best history');
  expect(host.textContent).toContain('This does not mean it was unplayed');
  const expert = [...host.querySelectorAll<HTMLButtonElement>('.difficulty-card')].find(button => button.textContent?.includes('EXPERT'))!;
  await act(async () => expert.click());
  expect(host.textContent).toContain('Full Records · DX');
  expect(expert.isConnected).toBe(false);
  expect(host.querySelector<HTMLButtonElement>('button.difficulty-expert')?.getAttribute('aria-pressed')).toBe('true');
  expect(host.textContent).toContain('Chart Rating gain');
  const dialog = host.querySelector<HTMLDialogElement>('dialog')!;
  dialog.getBoundingClientRect = () => ({ left: 100, right: 500, top: 100, bottom: 500, width: 400, height: 400, x: 100, y: 100, toJSON: () => ({}) });
  await act(async () => dialog.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, clientX: 50, clientY: 50 })));
  expect(dialog.open).toBe(false);
  expect(host.querySelector('#b50-chart-title')).toBeNull();
});
