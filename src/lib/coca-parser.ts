import * as XLSX from "xlsx";
import path from "path";

export interface CocaWord {
  word: string;
  phonetic: string;
  definition: string;
  rank: number;
  tags: string[];
}

export function parseCocaExcel(): CocaWord[] {
  const filePath = path.join(
    process.cwd(),
    "src",
    "data",
    "coca_20000_words.xlsx"
  );
  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws, {
    header: 1,
  }) as unknown[][];

  // Find header row and column indices dynamically
  const header = rows[0] as string[];
  const colWord = header.findIndex((h) => h === "单词");
  const colPhonetic = header.findIndex((h) => h === "音标");
  const colDef = header.findIndex((h) => h === "释义");
  // 词频 column name contains a newline
  const colRank = header.findIndex(
    (h) => typeof h === "string" && h.replace(/\s+/g, "").includes("词频")
  );
  const colTag = header.findIndex((h) => h === "Tag");

  const results: CocaWord[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const word = String(row[colWord] ?? "").trim();
    const definition = String(row[colDef] ?? "").trim();
    if (!word || !definition) continue;

    results.push({
      word,
      phonetic: String(row[colPhonetic] ?? "").trim(),
      definition,
      rank: Number(row[colRank]) || i,
      tags: String(row[colTag] ?? "")
        .split(/\s+/)
        .filter(Boolean),
    });
  }

  return results;
}
