"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import Uploader from "./Uploader";

export default function PlaygroundPage() {
  const engineFrameRef = useRef<HTMLIFrameElement>(null);
  const engineReadyRef = useRef(false);
  const pendingAnimationRef = useRef<string | null>(null);
  const [animationJson, setAnimationJson] = useState<string | null>(null);
  const [engineStatus, setEngineStatus] = useState("");

  const sendAnimationToEngine = useCallback((json: string) => {
    engineFrameRef.current?.contentWindow?.postMessage(
      { type: "load-animation", json },
      window.location.origin,
    );
    setEngineStatus("Loading visualization...");
  }, []);

  useEffect(() => {
    const handleEngineMessage = (event: MessageEvent<unknown>) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== engineFrameRef.current?.contentWindow ||
        typeof event.data !== "object" ||
        event.data === null ||
        !("type" in event.data)
      ) {
        return;
      }

      if (event.data.type === "engine-ready") {
        engineReadyRef.current = true;
        if (pendingAnimationRef.current) {
          sendAnimationToEngine(pendingAnimationRef.current);
        }
      } else if (event.data.type === "animation-loaded") {
        setEngineStatus("Visualization ready.");
      } else if (event.data.type === "animation-error") {
        setEngineStatus("The engine could not load the generated JSON.");
      }
    };

    window.addEventListener("message", handleEngineMessage);
    return () => window.removeEventListener("message", handleEngineMessage);
  }, [sendAnimationToEngine]);

  const handleAnimationGenerated = (json: string) => {
    pendingAnimationRef.current = json;
    setAnimationJson(json);
    setEngineStatus("Starting visualizer...");
    if (engineReadyRef.current) sendAnimationToEngine(json);
  };

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="h-full min-h-0 w-full"
    >
      <ResizablePanel defaultSize="40%" minSize="25%">
        <UploaderHeader onAnimationGenerated={handleAnimationGenerated} />
      </ResizablePanel>

      <ResizableHandle withHandle className="bg-primary [&>div]:bg-primary" />

      <ResizablePanel defaultSize="60%" minSize="30%">
        {animationJson ? (
          <div className="relative h-full w-full bg-[#1e1e1e]">
            <iframe
              ref={engineFrameRef}
              title="SDL3 algorithm visualization"
              src="/engine/algolens-engine.html"
              className="h-full w-full border-0"
            />
            {engineStatus && (
              <p
                className="absolute bottom-3 left-3 rounded bg-black/70 px-3 py-1 text-xs text-white"
                role="status"
              >
                {engineStatus}
              </p>
            )}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center bg-[#1e1e1e] px-8 text-center text-sm text-white/60">
            Upload source code from the left panel to start the visualization.
          </div>
        )}
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

function UploaderHeader({
  onAnimationGenerated,
}: {
  onAnimationGenerated: (json: string) => void;
}) {
  return (
    <div className="flex h-full flex-col gap-4 p-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-secondary">
          Program Uploader
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Upload source code</h1>
      </div>
      <Uploader onAnimationGenerated={onAnimationGenerated} />
    </div>
  );
}
