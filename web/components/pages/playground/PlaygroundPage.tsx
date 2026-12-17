"use client";

import {
  ChangeEvent,
  DragEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export default function PlaygroundPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const engineFrameRef = useRef<HTMLIFrameElement>(null);
  const engineReadyRef = useRef(false);
  const pendingAnimationRef = useRef<string | null>(null);
  const requestControllerRef = useRef<AbortController | null>(null);
  const [fileName, setFileName] = useState("");
  const [language, setLanguage] = useState("Unknown");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasVisualization, setHasVisualization] = useState(false);

  const sendAnimationToEngine = useCallback((animation: string) => {
    engineFrameRef.current?.contentWindow?.postMessage(
      { type: "load-animation", json: animation },
      window.location.origin,
    );
    setStatus("Animation generated. Loading it in the visualizer...");
  }, []);

  useEffect(() => {
    const handleEngineMessage = (event: MessageEvent<unknown>) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== engineFrameRef.current?.contentWindow ||
        !isRecord(event.data)
      ) {
        return;
      }

      if (event.data.type === "engine-ready") {
        if (pendingAnimationRef.current) {
          engineReadyRef.current = true;
          sendAnimationToEngine(pendingAnimationRef.current);
        }
      } else if (event.data.type === "animation-loaded") {
        setStatus("Visualization ready.");
      } else if (event.data.type === "animation-error") {
        setError("The engine could not load the generated animation.");
        setStatus("");
      }
    };

    window.addEventListener("message", handleEngineMessage);
    return () => window.removeEventListener("message", handleEngineMessage);
  }, [sendAnimationToEngine]);

  const loadFile = async (file?: File) => {
    if (!file) return;

    requestControllerRef.current?.abort();
    const controller = new AbortController();
    requestControllerRef.current = controller;

    setError("");
    setStatus("Generating visualization...");
    setIsGenerating(true);
    setFileName(file.name);

    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    setLanguage(languageByExtension[extension] ?? "Text");

    try {
      if (file.size > 100_000) {
        throw new Error("Source files must be 100 KB or smaller.");
      }

      const code = await file.text();
      if (!code.trim()) {
        throw new Error("The selected file is empty.");
      }

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, code }),
        signal: controller.signal,
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const detail = isRecord(result)
          ? (result.detail ?? result.error)
          : null;
        throw new Error(
          typeof detail === "string"
            ? detail
            : "The generator could not process this file.",
        );
      }
      if (
        !isRecord(result) ||
        !isRecord(result.animation) ||
        Object.keys(result.animation).length === 0
      ) {
        throw new Error(
          "The generator returned an invalid animation response.",
        );
      }

      const animation = JSON.stringify(result.animation);
      pendingAnimationRef.current = animation;
      setHasVisualization(true);
      if (engineReadyRef.current) sendAnimationToEngine(animation);
      else setStatus("Animation generated. Waiting for the visualizer...");
    } catch (caughtError) {
      if (controller.signal.aborted) return;
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The source file could not be processed.",
      );
      setStatus("");
    } finally {
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setIsGenerating(false);
      }
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    void loadFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void loadFile(event.dataTransfer.files?.[0]);
  };

  const clearFile = () => {
    requestControllerRef.current?.abort();
    requestControllerRef.current = null;
    pendingAnimationRef.current = null;
    engineReadyRef.current = false;
    setHasVisualization(false);
    setFileName("");
    setLanguage("Unknown");
    setError("");
    setStatus("");
    setIsGenerating(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="h-full min-h-0 w-full"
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
            aria-busy={isGenerating}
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
          {status && (
            <p className="text-sm text-secondary" role="status">
              {status}
            </p>
          )}
        </div>
      </ResizablePanel>

      <ResizableHandle withHandle className="bg-primary [&>div]:bg-primary" />

      <ResizablePanel defaultSize="60%" minSize="30%">
        {hasVisualization ? (
          <iframe
            ref={engineFrameRef}
            title="SDL3 algorithm visualization"
            src="/engine/algolens-engine.html"
            className="h-full w-full border-0"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[#1e1e1e] px-8 text-center text-sm text-white/60">
            Upload a code file from the left panel to start the visualization.
          </div>
        )}
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
