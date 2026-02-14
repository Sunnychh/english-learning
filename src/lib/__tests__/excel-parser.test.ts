import * as XLSX from "xlsx";
import { parseExcel, groupByUnit } from "../excel-parser";

function createExcelBuffer(
  data: Record<string, string>[],
): ArrayBuffer {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  return buf;
}

describe("parseExcel", () => {
  it("should parse English column names", () => {
    const buffer = createExcelBuffer([
      { word: "hello", definition: "你好", phonetic: "/həˈloʊ/" },
      { word: "world", definition: "世界" },
    ]);

    const result = parseExcel(buffer);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      word: "hello",
      definition: "你好",
      phonetic: "/həˈloʊ/",
      sentence: undefined,
      unit: undefined,
    });
  });

  it("should parse Chinese column names", () => {
    const buffer = createExcelBuffer([
      { 单词: "apple", 释义: "苹果", 音标: "/ˈæpl/" },
    ]);

    const result = parseExcel(buffer);
    expect(result).toHaveLength(1);
    expect(result[0].word).toBe("apple");
    expect(result[0].definition).toBe("苹果");
  });

  it("should filter out rows missing required fields", () => {
    const buffer = createExcelBuffer([
      { word: "hello", definition: "你好" },
      { word: "world", definition: "" },
      { word: "", definition: "测试" },
      { word: "test", definition: "测试" },
    ]);

    const result = parseExcel(buffer);
    expect(result).toHaveLength(2);
    expect(result[0].word).toBe("hello");
    expect(result[1].word).toBe("test");
  });
});

describe("groupByUnit", () => {
  it("should group by unit column when present", () => {
    const words = [
      { word: "a", definition: "1", unit: "Unit 1" },
      { word: "b", definition: "2", unit: "Unit 1" },
      { word: "c", definition: "3", unit: "Unit 2" },
    ];

    const groups = groupByUnit(words);
    expect(Object.keys(groups)).toEqual(["Unit 1", "Unit 2"]);
    expect(groups["Unit 1"]).toHaveLength(2);
    expect(groups["Unit 2"]).toHaveLength(1);
  });

  it("should auto-group when no unit column", () => {
    const words = Array.from({ length: 25 }, (_, i) => ({
      word: `word${i}`,
      definition: `def${i}`,
    }));

    const groups = groupByUnit(words, 10);
    expect(Object.keys(groups)).toEqual(["Unit 1", "Unit 2", "Unit 3"]);
    expect(groups["Unit 1"]).toHaveLength(10);
    expect(groups["Unit 2"]).toHaveLength(10);
    expect(groups["Unit 3"]).toHaveLength(5);
  });
});
