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
  const [file, setFile] = useState<File | null>(null);

  const codeExtensions = [".cpp", ".py", ".js", ".java", ".c", ".ts"];

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) {
      console.log(event.target.files[0]);
      setFile(event.target.files[0]);
    }
  }

  return (
    <div className="flex flex-1 justify-center items-center">
      <Empty className="border border-secondary">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Upload />
          </EmptyMedia>
          <EmptyTitle>Upload code file</EmptyTitle>
          <EmptyDescription>
            Select only code file extensions such as {codeExtensions.join(" ")}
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
                  accept={codeExtensions.join(" ")}
                  onChange={handleFileChange}
                />
              </label>
            }
          ></Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
