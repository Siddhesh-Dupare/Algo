import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import Uploader from "./Uploader";

export default function PlaygroundPage() {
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
          <Uploader />
        </div>
      </ResizablePanel>

      <ResizableHandle withHandle className="bg-primary [&>div]:bg-primary" />

      <ResizablePanel defaultSize="60%" minSize="30%" />
    </ResizablePanelGroup>
  );
}
