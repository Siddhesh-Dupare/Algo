"use client";

import Editor from "@monaco-editor/react";

export default function CodeEditor() {
  return (
    <div className="w-full h-full min-h-75">
      <Editor
        height="100%"
        language="python"
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false,
          automaticLayout: true, // Automatically resizes inside ResizablePanel!
        }}
      />
    </div>
  );
}
