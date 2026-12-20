"use client";

import { ChangeEvent, useState } from "react";

import { LoaderCircle, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";

type UploaderProps = {
  onAnimationGenerated: (json: string) => void;
};

export default function Uploader({ onAnimationGenerated }: UploaderProps) {
  const codeExtensions = [".cpp", ".py", ".js", ".java", ".c", ".ts"];
  const [file, setFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null);
    setStatus("");
    setError("");
  }

  async function handleFileUpload() {
    if (!file || isGenerating) return;

    setIsGenerating(true);
    setStatus("Generating visualization. This may take a moment...");
    setError("");
    try {
      const code = await file.text();

      if (!code.trim()) {
        throw new Error("The selected file is empty.");
      }

      const response = await fetch("http://localhost:5000/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      });

      const result = await response.json();

      if (!response.ok) {
        const detail =
          typeof result?.errors === "string"
            ? result.errors
            : typeof result?.message === "string"
              ? result.message
              : "The generator could not process this file.";
        throw new Error(detail);
      }

      if (typeof result.generatedJson !== "string") {
        throw new Error("The generator returned an invalid response.");
      }

      onAnimationGenerated(result.generatedJson);
      setStatus("JSON generated. Loading visualization...");
    } catch (caughtError) {
      setStatus("");
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The file could not be processed.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="flex flex-1 justify-center items-center">
      <Empty className="border border-secondary rounded-md">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Upload />
          </EmptyMedia>
          <EmptyTitle>Upload code file</EmptyTitle>
          <EmptyDescription>
            {file ? (
              <p>{file.name}</p>
            ) : (
              <p>
                Select only code file extensions such as{" "}
                {codeExtensions.join(", ")}
              </p>
            )}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            className="rounded-md"
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <label>
                Choose File
                <input
                  className="hidden"
                  type="file"
                  accept={codeExtensions.join(",")}
                  onChange={handleFileChange}
                  disabled={isGenerating}
                />
              </label>
            }
          />

          {file && (
            <Button
              type="button"
              size="sm"
              onClick={handleFileUpload}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate JSON"
              )}
            </Button>
          )}
        </EmptyContent>
      </Empty>
      {status && (
        <p className="text-sm text-secondary" role="status" aria-live="polite">
          {status}
        </p>
      )}
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
