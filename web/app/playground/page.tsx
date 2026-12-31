import DevelopmentNotice from "./DevelopmentNotice";
import Header from "@/components/pages/header/Header";
import PlaygroundPage from "@/components/pages/playground/PlaygroundPage";

export default function Playground() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <Header />
      <DevelopmentNotice />
      <div className="min-h-0 flex-1">
        <PlaygroundPage />
      </div>
    </div>
  );
}
