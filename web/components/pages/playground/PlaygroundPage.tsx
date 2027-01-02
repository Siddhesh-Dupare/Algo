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

  function handleExecute() {
    console.log(code);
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
