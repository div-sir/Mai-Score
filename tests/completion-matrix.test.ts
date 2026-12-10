import { expect, it } from "vitest";
import type { SheetRecord } from "../src/lib/types";
import { buildCompletionMatrix } from "../studio/lib/completion-matrix";
import type { StudioChartRecord } from "../studio/lib/types";

it("groups by version, displayed level and difficulty and recalculates regional gaps", () => {
  const available: SheetRecord = {
    sheetId: "a", songId: "1", title: "Available", version: "CiRCLE", level: "13+",
    difficulty: "master", type: "dx", internalLevelValue: 13.8, imageName: ""
  };
  const sheets: SheetRecord[] = [
    available,
    { ...available, sheetId: "b", songId: "2", title: "US unavailable", usaUnavailable: true },
    { ...available, sheetId: "c", difficulty: "remaster", version: "PRiSM" }
  ];
  const records: StudioChartRecord[] = [{
    chartId: "a", title: available.title, type: "dx", difficulty: "master",
    displayedLevel: "13+", achievementRate: 100, comboFlag: "ap", syncFlag: "fsd+"
  }];
  const intl = buildCompletionMatrix(sheets, records, "ap", true);
  expect(intl.rows.map(row => row.version)).toEqual(["PRiSM", "CiRCLE"]);
  expect(intl.columns.map(column => column.key)).toEqual(["13+:master", "13+:remaster"]);
  expect(intl).toMatchObject({ totalCells: 2, completedCells: 0, remaining: 2 });
  expect(intl.rows[1].cells.get("13+:master")?.gaps[0].reason).toBe("unobserved");
  const usa = buildCompletionMatrix(sheets, records, "fdx", false, "master");
  expect(usa).toMatchObject({ totalCells: 1, completedCells: 1, remaining: 0 });
  expect(usa.rows[0].cells.get("13+:master")?.total).toBe(1);
});
