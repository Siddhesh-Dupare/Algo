"use client";

import { ChangeEvent, useState } from "react";

import { Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";

export default function Uploader() {
  const codeExtensions = [".cpp", ".py", ".js", ".java", ".c", ".ts"];
  const [file, setFile] = useState<File | null>(null);
  const [generatedJson, setGeneratedJson] = useState("");

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) {
      console.log(event.target.files[0].text());
      setFile(event.target.files[0]);
    }
  }

  async function handleFileUpload() {
    if (!file) return;

    try {
      const code = await file.text();

      if (!code.trim()) {
        throw new Error("The selected file is empty.");
      }

      const response = await fetch("http://localhost:5000/api/generate", {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error('The generatoe could not process this file');
      }

      setGeneratedJson(result.generatedJson);
      console.log(generatedJson);
    } catch (caughtError) {
      console.log(`Error in the frontend ${caughtError}`);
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
            <p>Select only code file extensions such as {codeExtensions.join(", ")}</p>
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
                />
              </label>
            } />

            {file && (
              <Button
                type="button"
                size="sm"
                onClick={handleFileUpload}
              >
                Generate JSON
              </Button>
            )}
        </EmptyContent>
      </Empty>
    </div>
  );
}
