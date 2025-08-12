"use client";
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import { NAMEBOOK, initials } from "./ui/helpers";

// Status tick component with colors for read/sent/delivered
function StatusTicks({ status }) {
  if (status === "read") return <span title="read" className="text-blue-500">✓✓</span>;
  if (status === "delivered") return <span title="delivered" className="text-gray-500">✓✓</span>;
  if (status === "sent") return <span title="sent" className="text-gray-500">✓</span>;
  return null;
}

export default function Chat({ waId, onBack }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const endRef = useRef(null);

  async function load() {
    if (!waId) return;
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`/api/messages?wa_id=${encodeURIComponent(waId)}`, { cache: "no-store" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Failed to load");
      setMessages(data.messages || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!text.trim() || !waId) return;
    const payload = { wa_id: waId, text: text.trim() };
    const tempId = `temp-${Date.now()}`;

    const tempMsg = {
      wa_id: waId,
      id: tempId,
      direction: "outbound",
      type: "text",
      text: payload.text,
      timestamp: new Date(),
      created_at: new Date(),
      status: "sent",
    };
    setMessages((prev) => [...prev, tempMsg]);
    setText("");

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Failed to send");
      await load();
    } catch (e) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setErr(e.message);
    }
  }

  if (!waId)
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
        Select a conversation
      </div>
    );

  const name = NAMEBOOK[waId] || "Unknown";

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Chat Header */}
      <div className="border-b px-4 py-3 flex items-center gap-3 bg-white sticky top-0 z-10 shadow-sm">
        {/* Back button for mobile */}
        <button
          onClick={() => onBack && onBack()}
          className="md:hidden text-gray-600 hover:text-gray-800 text-xl"
          title="Back"
        >
          ←
        </button>

        <div className="w-10 h-10 rounded-full bg-emerald-200 flex items-center justify-center text-emerald-800 font-semibold">
          {initials(waId)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium leading-tight truncate">{name}</div>
          <div className="text-xs text-gray-500 truncate">{waId}</div>
        </div>
        <div className="text-xs text-gray-500 whitespace-nowrap">
          {loading ? "Syncing…" : ""}
        </div>
      </div>

      {/* Error message */}
      {err && (
        <div className="px-4 py-2 text-sm text-red-600 border-b bg-red-50">
          {err}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-2">
        {/* Optional date separator */}
        <div className="date-separator">Today</div>

        {messages.map((m) => {
          const isOutbound = m.direction === "outbound";
          return (
            <div
              key={m.id || m._id}
              className={`flex ${isOutbound ? "justify-end" : "justify-start"} message-enter-active`}
            >
              <div
                className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-3 py-2 shadow-sm break-words ${
                  isOutbound
                    ? "bg-emerald-500 text-white rounded-br-sm"
                    : "bg-white text-gray-900 rounded-bl-sm"
                }`}
              >
                <div className="text-sm md:text-base whitespace-pre-wrap">
                  {m.text || ""}
                </div>
                <div
                  className={`text-[10px] mt-1 flex items-center gap-1 ${
                    isOutbound ? "text-emerald-100" : "text-gray-400"
                  }`}
                >
                  <span>
                    {m.timestamp ? dayjs(m.timestamp).format("h:mm A") : ""}
                  </span>
                  {isOutbound && <StatusTicks status={m.status} />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Message Input */}
      <form
        onSubmit={sendMessage}
        className="p-2 md:p-3 border-t flex items-center gap-2 bg-white sticky bottom-0"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message"
          className="flex-1 border rounded-full px-3 md:px-4 py-2 outline-none bg-white focus:ring-2 ring-emerald-300 text-sm md:text-base"
        />
        <button
          type="submit"
          className="send-btn h-10 px-4 md:px-5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!waId || !text.trim()}
          title="Send"
        >
          Send
        </button>
      </form>
    </div>
  );
}
