"use client";
import { useState } from "react";
import Conversations from "../components/Conversations";
import Chat from "../components/Chat";

export default function Home() {
  const [selected, setSelected] = useState(null);

  return (
    <main className="h-screen grid grid-cols-1 md:grid-cols-[320px,1fr] overflow-hidden">
      {/* Sidebar */}
      <div
        className={`
          border-r flex flex-col bg-white
          fixed inset-0 z-20 transform transition-transform duration-200
          ${selected ? "-translate-x-full" : "translate-x-0"}
          md:relative md:translate-x-0 md:inset-auto md:z-auto md:transform-none
        `}
      >
        <Conversations selectedId={selected} onSelect={setSelected} />
      </div>

      {/* Chat pane */}
      <div
        className={`
          flex flex-col bg-gray-50
          fixed inset-0 z-10 transform transition-transform duration-200
          ${selected ? "translate-x-0" : "translate-x-full"}
          md:relative md:translate-x-0 md:inset-auto md:z-auto md:transform-none
        `}
      >
        {/* Pass onBack so the back button in Chat works */}
        <Chat waId={selected} onBack={() => setSelected(null)} />
      </div>
    </main>
  );
}
