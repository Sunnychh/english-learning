"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PartyPopper } from "lucide-react";
import FileUpload from "@/components/FileUpload";
import ImportPreview from "@/components/ImportPreview";
import { parseExcel, groupByUnit, type ParsedWord } from "@/lib/excel-parser";

type Step = "upload" | "preview" | "success";

export default function ImportPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [words, setWords] = useState<ParsedWord[]>([]);
  const [groups, setGroups] = useState<Record<string, ParsedWord[]>>({});
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    id: string;
    wordCount: number;
    unitCount: number;
  } | null>(null);

  const handleFileSelect = async (selectedFile: File) => {
    setError("");
    setFile(selectedFile);

    try {
      const buffer = await selectedFile.arrayBuffer();
      const parsed = parseExcel(buffer);

      if (parsed.length === 0) {
        setError("未解析到有效单词，请检查文件格式（需要 word/单词 和 definition/释义 列）");
        return;
      }

      const grouped = groupByUnit(parsed);
      setWords(parsed);
      setGroups(grouped);
      setName(selectedFile.name.replace(/\.(xlsx|xls)$/, ""));
      setStep("preview");
    } catch {
      setError("文件解析失败，请确认是有效的 Excel 文件");
    }
  };

  const handleConfirm = async () => {
    if (!file || !name.trim()) return;
    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("name", name.trim());

      const res = await fetch("/api/wordlists/import", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "导入失败");
        setLoading(false);
        return;
      }

      setResult(data);
      setStep("success");
    } catch {
      setError("导入失败，请重试");
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">导入词表</h1>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {step === "upload" && (
        <FileUpload onFileSelect={handleFileSelect} />
      )}

      {step === "preview" && (
        <ImportPreview
          words={words}
          groups={groups}
          name={name}
          onNameChange={setName}
          onConfirm={handleConfirm}
          onCancel={() => {
            setStep("upload");
            setWords([]);
            setGroups({});
          }}
          loading={loading}
        />
      )}

      {step === "success" && result && (
        <div className="text-center space-y-6">
          <div className="flex justify-center"><PartyPopper className="w-14 h-14 text-[#FF9600]" /></div>
          <h2 className="text-xl font-bold">导入成功！</h2>
          <p className="text-gray-500">
            共导入 {result.wordCount} 个单词，分 {result.unitCount} 个单元
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/wordlists/${result.id}`)}
              className="flex-1 rounded-lg bg-[#58CC02] px-4 py-3 font-semibold text-white hover:bg-[#4CAD02]"
            >
              查看词表
            </button>
            <button
              onClick={() => router.push("/wordlists")}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-600 hover:bg-gray-50"
            >
              返回列表
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
