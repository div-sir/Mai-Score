import { describe, expect, it } from "vitest";
import { evaluateTitles } from "../studio/lib/title-checklist";
import type { StudioChartRecord, StudioData } from "../studio/lib/types";

function snapshot(fullRecords: StudioChartRecord[] = [], title = ""): StudioData {
  return {
    schema: "mai-score/v1", exportedAt: "2026-12-06T00:00:00Z",
    player: { name: "Player", title, rating: 8500 }, records: [], fullRecords,
    b15Rating: 0, b35Rating: 0, b50Rating: 10000
  };
}

describe("title checklist", () => {
  it("uses official player Rating and recognizes the equipped title", () => {
    const result = evaluateTitles(snapshot([], "Nice boat."));
    expect(result.find(row => row.id === "rating-8500")?.met).toBe(true);
    expect(result.find(row => row.id === "rating-9000")?.met).toBe(false);
    expect(result.find(row => row.id === "nice-boat")?.earned).toBe(true);
    expect(evaluateTitles(snapshot()).find(row => row.id === "nice-boat")?.met).toBe(false);
  });

  it("checks every required DX difficulty and recognizes AP+ and FDX+", () => {
    const scores = (["basic", "advanced", "expert", "master"] as const).map(difficulty => ({
      title: "竹", type: "dx" as const, difficulty, displayedLevel: "", achievementRate: 100.5,
      comboFlag: "ap+" as const, syncFlag: "fdx+" as const
    }));
    const almost = evaluateTitles(snapshot([...scores.slice(0, 3), { ...scores[3], type: "std" }]));
    expect(almost.find(row => row.id === "bamboo-ap")?.met).toBe(false);
    expect(almost.find(row => row.id === "bamboo-fdx")?.met).toBe(false);
    const done = evaluateTitles(snapshot(scores));
    expect(done.find(row => row.id === "bamboo-ap")?.met).toBe(true);
    expect(done.find(row => row.id === "bamboo-fdx")?.met).toBe(true);
  });
});
