"use client";

import { useState } from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import DevelopmentNotice from "./DevelopmentNotice";
import CodeEditor from "./CodeEditor";
import Simulation from "./Simulation";

export default function PlaygroundPage() {
  const [code, setCode] = useState("");

  async function handleExecute() {
    try {
      const response = await fetch("http://localhost:5000/api/trace", {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ code })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.errors);
      }

        console.log(result);
    } catch (error: unknown) {
      console.log(`Failed to execute ${error}`);
    }
  }

  return (
    <div className="relative w-full h-full min-h-0 overflow-hidden">
      <div className="mx-auto absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <DevelopmentNotice />
      </div>

      <ResizablePanelGroup
        orientation="horizontal"
      >
        <ResizablePanel defaultSize="40%" minSize="25%" className="relative">
          <CodeEditor onCodeChange={setCode} />
          <div className="absolute text-foreground bottom-25 right-15 z-10">
            <button
              onClick={handleExecute}
              className="rounded-sm bg-secondary hover:brightness-110 px-4 py-2 cursor-pointer">
              Execute
            </button>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle className="bg-primary [&>div]:bg-primary" />

        <ResizablePanel defaultSize="60%" minSize="30%">
          <Simulation />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
