import { PLATE_DIFFICULTIES, PLATE_RULES } from "./plates";
import type { StudioChartRecord, StudioData } from "./types";

type Goal = "sss" | "fc" | "ap" | "fdx";
type TitleCondition =
  | { kind: "rating"; target: number }
  | { kind: Goal; song: string; difficulty: StudioChartRecord["difficulty"] | "all" | "any" }
  | { kind: "manual"; songs: readonly string[] };

interface CollectibleTitle {
  id: string;
  name: string;
  condition: TitleCondition;
}

const songTitle = (id: string, name: string, song: string, kind: Goal, difficulty: StudioChartRecord["difficulty"] | "all" | "any"): CollectibleTitle =>
  ({ id, name, condition: { kind, song, difficulty } });

// Selected conditions from https://manalogues.com/maindex/title and the
// International wiki. "All" below denotes the verified four base DX charts.
export const COLLECTIBLE_TITLES: readonly CollectibleTitle[] = [
  ...[1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 8500, 9000, 9500, 10000].map(target => ({
    id: `rating-${target}`,
    name: target === 8500 ? "にじれっくま" : `れーてぃんぐ${target}たっせい～！`,
    condition: { kind: "rating" as const, target }
  })),
  songTitle("rebirth-sss", "夢の終りは新たな始まり", "Re：End of a Dream", "sss", "master"),
  songTitle("bamboo-sss", "H -竹- H", "竹", "sss", "expert"),
  songTitle("chimera-fc", "ナーナナナーｗｗナーナナナーｗｗナーナーナーｗｗ", "Sound Chimera", "fc", "master"),
  songTitle("blows-up-ap", "Blows Up Everything", "Blows Up Everything", "ap", "all"),
  songTitle("oshama-ap", "Oshama Scramble!", "Oshama Scramble!", "ap", "all"),
  songTitle("bamboo-ap", "竹", "竹", "ap", "all"),
  songTitle("chimera-ap", "Sound Chimera", "Sound Chimera", "ap", "all"),
  songTitle("world-ap", "You Mean the World to Me", "You Mean the World to Me", "ap", "all"),
  songTitle("bamboo-fdx", "奥義[竹筒羊羹]", "竹", "fdx", "master"),
  // CiRCLE song conditions listed in the Chinese wiki's 稱號一覽.
  songTitle("yuusha-fdx", "君が未来で一人ぼっちにならないように", "勇者", "fdx", "any"),
  songTitle("hibari-fdx", "心ってモノを量って切って 売れば幸せですか？", "ヒバリ", "fdx", "any"),
  songTitle("rei-fdx", "“……そろそろお別れみたい”", "レーイレーイ", "fdx", "master"),
  songTitle("king-ap", "You are KING", "KING", "ap", "any"),
  songTitle("akatsuki-ap", "キミの代役は、他の誰にもできはしないから────", "アカツキアライヴァル", "ap", "any"),
  songTitle("shizuku-ap", "おもしれー女", "壱雫空", "ap", "any"),
  songTitle("caterpillar-ap", "いもむし先生", "Caterpillar Song", "ap", "any"),
  songTitle("mope-fdx", "※自主規制", "もぺもぺ", "fdx", "all"),
  { id: "nice-boat", name: "Nice boat.", condition: { kind: "manual", songs: ["もぺもぺ (DX)", "True Love Song"] } }
];

export const titleTextKey = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

const plateKind = { sss: "shou", fc: "kiwami", ap: "kami", fdx: "maimai" } as const;

export function evaluateTitles(data: StudioData) {
  const records = [...data.records, ...(data.fullRecords ?? []), ...(data.recentPlays ?? [])];
  const activeTitle = titleTextKey(data.player.title);
  return COLLECTIBLE_TITLES.map(title => {
    const condition = title.condition;
    if (activeTitle === titleTextKey(title.name)) return { ...title, earned: true, met: true };
    if (condition.kind === "manual") return { ...title, earned: false, met: false };
    if (condition.kind === "rating") {
      return { ...title, earned: false, met: data.player.rating >= condition.target };
    }
    const goal = PLATE_RULES.find(rule => rule.kind === plateKind[condition.kind])!;
    const song = titleTextKey(condition.song);
    const difficulties = condition.difficulty === "all" ? PLATE_DIFFICULTIES : [condition.difficulty];
    const matched = records.filter(record => record.type === "dx" && titleTextKey(record.title) === song);
    const met = condition.difficulty === "any" ? matched.some(goal.satisfied)
      : difficulties.every(difficulty => matched.some(record => record.difficulty === difficulty && goal.satisfied(record)));
    return { ...title, earned: false, met };
  });
}
