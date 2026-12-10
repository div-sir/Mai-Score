import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mergeTitleNames, parseTitleImport } from "../studio/lib/title-import";

afterEach(() => vi.unstubAllGlobals());

describe("earned title import", () => {
  it("reads JSON title lists and skips explicit unearned entries", () => {
    expect(parseTitleImport("titles.json", JSON.stringify({
      trophies: ["竹", { name: "Nice boat.", owned: true }, { title: "Locked", unlocked: false }]
    }))).toEqual(["竹", "Nice boat."]);
    expect(() => parseTitleImport("scores.json", '{"records":[]}')).toThrow();
  });

  it("handles quoted CSV fields and merges normalized names without duplicates", () => {
    const parsed = parseTitleImport("titles.csv", '\uFEFF稱號,已取得\r\n"Hello, world",1\r\nLocked,0');
    expect(mergeTitleNames(["竹"], parsed, parseTitleImport("titles.txt", "竹\n Ｎｉｃｅ boat.")))
      .toEqual(["竹", "Hello, world", "Ｎｉｃｅ boat."]);
    expect(mergeTitleNames(["Nice boat."], ["Ｎｉｃｅ　boat."])).toEqual(["Nice boat."]);
  });

  it("reads title boxes from saved HTML and ignores marked locked or hidden entries", () => {
    const { window } = new JSDOM();
    vi.stubGlobal("document", window.document);
    const html = `<div class="trophy_block"><div class="trophy_inner_block">竹</div></div>
      <div class="trophy_block locked"><div class="trophy_inner_block">Locked</div></div>
      <div class="trophy_block" hidden><div class="trophy_inner_block">Hidden</div></div>
      <script>throw new Error("must stay inert")</script>`;
    expect(parseTitleImport("titles.html", html)).toEqual(["竹"]);
    expect(() => parseTitleImport("login.html", "<p>Please sign in</p>")).toThrow();
    window.close();
  });
});
