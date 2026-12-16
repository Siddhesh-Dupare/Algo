
 "use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { FileCode2, Upload, X } from "lucide-react";

import {
  ResizablePanelGroup,
  ResizableHandle,
  ResizablePanel,
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";

const languageByExtension: Record<string, string> = {
  c: "C",
  cpp: "C++",
  cs: "C#",
  css: "CSS",
  go: "Go",
  html: "HTML",
  java: "Java",
  js: "JavaScript",
  jsx: "JavaScript",
  kt: "Kotlin",
  php: "PHP",
  py: "Python",
  rb: "Ruby",
  rs: "Rust",
  swift: "Swift",
  ts: "TypeScript",
  tsx: "TypeScript",
  vue: "Vue",
};

export default function PlaygroundPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [language, setLanguage] = useState("Unknown");
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const loadFile = (file?: File) => {
    if (!file) return;

    setError("");
    setFileName(file.name);

    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    setLanguage(languageByExtension[extension] ?? "Text");

  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    loadFile(event.target.files?.[0]);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    loadFile(event.dataTransfer.files?.[0]);
  };

  const clearFile = () => {
    setFileName("");
    setLanguage("Unknown");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="fixed inset-0 h-dvh w-dvw"
    >
      <ResizablePanel defaultSize="40%" minSize="25%">
        <div className="flex h-full flex-col gap-4 p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-secondary">
              Program uploader
            </p>
            <h1 className="mt-1 text-2xl font-semibold">Upload source code</h1>
          </div>

          <div
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex min-h-52 flex-1 flex-col items-center justify-center border border-dashed px-6 text-center transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-secondary/30 hover:border-secondary/60"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="*/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {fileName ? (
              <>
                <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10">
                  <FileCode2 className="size-7 text-primary" />
                </div>
                <p className="max-w-full truncate font-medium">{fileName}</p>
                <p className="mt-1 text-sm text-secondary">{language}</p>
                <div className="mt-5 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => inputRef.current?.click()}
                  >
                    Replace
                  </Button>
                  <Button type="button" variant="ghost" onClick={clearFile}>
                    <X />
                    Remove
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-secondary/10">
                  <Upload className="size-7 text-secondary" />
                </div>
                <p className="font-medium">Drop a source file here</p>
                <p className="mt-1 text-sm text-secondary">
                  or choose a file from your device
                </p>
                <Button
                  type="button"
                  className="mt-5"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload />
                  Choose file
                </Button>
              </>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>
      </ResizablePanel>

      <ResizableHandle withHandle className="bg-primary [&>div]:bg-primary" />

      <ResizablePanel defaultSize="60%" minSize="30%">
        <iframe
          title="SDL3 algorithm visualization"
          src="/engine/algolens-engine.html"
          className="h-full w-full border-0"
        />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
