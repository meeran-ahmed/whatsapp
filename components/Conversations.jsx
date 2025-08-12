"use client";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { NAMEBOOK, initials } from "./ui/helpers";
dayjs.extend(relativeTime);

export default function Conversations({ selectedId, onSelect }) {
  const [loading, setLoading] = useState(false);
  const [convos, setConvos] = useState([]);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/conversations", { cache: "no-store" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Failed to load");
      setConvos(data.conversations || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return convos;
    return convos.filter((c) => {
      const name = NAMEBOOK[c.wa_id] || "";
      return (
        c.wa_id.toLowerCase().includes(term) ||
        name.toLowerCase().includes(term) ||
        (c.lastMessage || "").toLowerCase().includes(term)
      );
    });
  }, [q, convos]);

  // Handle avatar click ripple effect
  function handleAvatarClick(e, wa_id) {
    const avatar = e.currentTarget;
    const circle = document.createElement("span");
    const diameter = Math.max(avatar.clientWidth, avatar.clientHeight);
    const radius = diameter / 2;
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - avatar.getBoundingClientRect().left - radius}px`;
    circle.style.top = `${e.clientY - avatar.getBoundingClientRect().top - radius}px`;
    circle.classList.add("ripple");
    avatar.appendChild(circle);
    setTimeout(() => circle.remove(), 600);
    onSelect(wa_id);
  }

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Back button on mobile when a chat is selected */}
      {selectedId && (
        <div className="md:hidden px-2 py-2 border-b bg-white">
          <button
            onClick={() => onSelect(null)}
            className="text-gray-600 hover:text-gray-800 text-sm"
          >
            ← Back
          </button>
        </div>
      )}

      {/* Header */}
      <div className="px-4 py-3 border-b bg-emerald-600 text-white">
        <div className="font-semibold text-lg">WhatsApp Web Lite</div>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b bg-gray-50">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search chats"
          className="w-full px-3 py-2 rounded-full border bg-white outline-none focus:ring-2 focus:ring-emerald-300 text-sm"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50">{error}</div>
      )}

      {/* No chats */}
      {filtered.length === 0 && !loading && !error && (
        <div className="p-4 text-sm text-gray-500 text-center">
          No conversations.
        </div>
      )}

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.map((c) => {
          const isActive = selectedId === c.wa_id;
          const name = NAMEBOOK[c.wa_id] || c.wa_id;
          const at = c.lastAt ? dayjs(c.lastAt).fromNow() : "";
          return (
            <button
              key={c.wa_id}
              className={`w-full px-3 py-3 border-b flex items-center gap-3 hover:bg-gray-100 transition-colors ${
                isActive ? "bg-emerald-50" : ""
              }`}
              onClick={(e) => handleAvatarClick(e, c.wa_id)}
            >
              {/* Avatar wrapper with relative positioning */}
              <div className="relative w-12 h-12 rounded-full bg-emerald-200 flex items-center justify-center text-emerald-800 font-semibold text-base shrink-0 overflow-hidden">
                {initials(c.wa_id)}
              </div>

              {/* Chat text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <div className="font-medium truncate text-sm md:text-base">
                    {name}
                  </div>
                  <div className="text-xs text-gray-500 shrink-0 ml-2">
                    {at}
                  </div>
                </div>
                <div className="text-sm text-gray-600 truncate">
                  {c.lastMessage || "(no message)"}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Loading indicator */}
      <div className="px-4 py-2 text-xs text-gray-500 bg-gray-50">
        {loading ? "Refreshing…" : ""}
      </div>
    </div>
  );
}
