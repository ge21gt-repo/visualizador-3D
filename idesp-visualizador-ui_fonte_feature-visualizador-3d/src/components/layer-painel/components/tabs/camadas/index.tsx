import { ActivesBoard } from "./ativas";
import { Header } from "./header";

export function TabsBoard() {
  return (
    <div className="flex w-full h-full flex-col gap-3 py-4 text-Primary-600">
      <Header />
      <ActivesBoard />
    </div>
  );
}

TabsBoard.displayName = "TabsBoard";
