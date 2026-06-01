"use client";

import { useCallback, useState } from "react";
import { FileSpreadsheet } from "lucide-react";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
}

export default function FileUpload({
  onFileSelect,
  accept = ".xlsx,.xls",
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setFileName(file.name);
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className={`relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 transition-colors ${
        dragActive
          ? "border-[#58CC02] bg-[#58CC02]/5"
          : "border-gray-300 hover:border-[#58CC02]"
      }`}
    >
      <input
        type="file"
        accept={accept}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
      <div className="text-center">
        <div className="flex justify-center mb-3"><FileSpreadsheet className="w-10 h-10 text-gray-400" /></div>
        {fileName ? (
          <p className="text-base font-medium text-gray-900">{fileName}</p>
        ) : (
          <>
            <p className="text-base font-medium text-gray-600">
              拖拽 Excel 文件到这里
            </p>
            <p className="mt-1 text-sm text-gray-400">
              或点击选择文件（.xlsx / .xls）
            </p>
          </>
        )}
      </div>
    </div>
  );
}
