"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import DevelopmentNotice from "./DevelopmentNotice";
import CodeEditor from "./CodeEditor";

export default function PlaygroundPage() {
  return (
    <div className="relative w-full h-full min-h-0">
      <div className="mx-auto absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <DevelopmentNotice />
      </div>
      <ResizablePanelGroup
        orientation="horizontal"
      >
        <ResizablePanel defaultSize="40%" minSize="25%">
          <CodeEditor />
        </ResizablePanel>

        <ResizableHandle withHandle className="bg-primary [&>div]:bg-primary" />

        <ResizablePanel defaultSize="60%" minSize="30%">

        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
