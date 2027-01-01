"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import DevelopmentNotice from "./DevelopmentNotice";

export default function PlaygroundPage() {
  return (
    <div className="relative w-full h-full min-h-0">
      <div className="flex w-full absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <div className="flex-1 bg-primary/10 mx-6 rounded-lg">
          <DevelopmentNotice />
        </div>
      </div>
      <ResizablePanelGroup
        orientation="horizontal"
      >
        <ResizablePanel defaultSize="40%" minSize="25%">

        </ResizablePanel>

        <ResizableHandle withHandle className="bg-primary [&>div]:bg-primary" />

        <ResizablePanel defaultSize="60%" minSize="30%">

        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
