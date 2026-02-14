import * as XLSX from "xlsx";

export interface ParsedWord {
  word: string;
  definition: string;
  phonetic?: string;
  sentence?: string;
  unit?: string;
}

const COLUMN_MAP: Record<string, keyof ParsedWord> = {
  // 英文列名
  word: "word",
  definition: "definition",
  phonetic: "phonetic",
  sentence: "sentence",
  unit: "unit",
  // 中文列名
  单词: "word",
  释义: "definition",
  音标: "phonetic",
  例句: "sentence",
  单元: "unit",
};

function normalizeHeader(header: string): keyof ParsedWord | undefined {
  const lower = header.trim().toLowerCase();
  return COLUMN_MAP[lower] || COLUMN_MAP[header.trim()];
}

export function parseExcel(buffer: ArrayBuffer): ParsedWord[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);

  if (rawRows.length === 0) return [];

  // 映射列名
  const headers = Object.keys(rawRows[0]);
  const headerMap: Record<string, keyof ParsedWord> = {};
  for (const h of headers) {
    const mapped = normalizeHeader(h);
    if (mapped) headerMap[h] = mapped;
  }

  const words: ParsedWord[] = [];

  for (const row of rawRows) {
    const parsed: Partial<ParsedWord> = {};
    for (const [original, mapped] of Object.entries(headerMap)) {
      const value = row[original];
      if (value !== undefined && value !== null && String(value).trim()) {
        parsed[mapped] = String(value).trim();
      }
    }

    // 必填字段：word + definition
    if (parsed.word && parsed.definition) {
      words.push({
        word: parsed.word,
        definition: parsed.definition,
        phonetic: parsed.phonetic,
        sentence: parsed.sentence,
        unit: parsed.unit,
      });
    }
  }

  return words;
}

export function groupByUnit(
  words: ParsedWord[],
  defaultSize = 10
): Record<string, ParsedWord[]> {
  const hasUnit = words.some((w) => w.unit);

  if (hasUnit) {
    const groups: Record<string, ParsedWord[]> = {};
    for (const word of words) {
      const unitName = word.unit || "未分组";
      if (!groups[unitName]) groups[unitName] = [];
      groups[unitName].push(word);
    }
    return groups;
  }

  // 无 unit 列：自动分组
  const groups: Record<string, ParsedWord[]> = {};
  for (let i = 0; i < words.length; i++) {
    const unitIndex = Math.floor(i / defaultSize) + 1;
    const unitName = `Unit ${unitIndex}`;
    if (!groups[unitName]) groups[unitName] = [];
    groups[unitName].push(words[i]);
  }
  return groups;
}
