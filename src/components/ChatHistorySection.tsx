"use client";

import { useEffect, useState } from "react";
import { ChatSummary } from "@/types/chat";
import { Clock, MessageCircle, Plus } from "lucide-react";

interface ChatHistorySectionProps {
  selectedChatId?: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat?: () => void;
}
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

const getAuthData = () => {
  if (typeof window === "undefined") return { token: null, studentId: null };
  const token = localStorage.getItem("jwt");
  const studentId = localStorage.getItem("studentId");
  return { token, studentId };
};

export default function ChatHistorySection({
  selectedChatId,
  onSelectChat,
  onNewChat,
}: ChatHistorySectionProps) {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchChats = async () => {
      const { token } = getAuthData();
      if (!token) {
        console.warn("No hay JWT en localStorage; no se puede cargar historial.");
        return;
      }

      try {
        setIsLoading(true);

        // Asumimos un endpoint de listado:
        // GET /api/chat  (protegido por JWT)
        const res = await fetch(`${baseUrl}/api/chat`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Error al obtener historial de chats");

        const data = await res.json();
        const sessions = Array.isArray(data.data)
          ? data.data
          : data.sessions ?? [];

        const mapped: ChatSummary[] = sessions.map((s: any) => ({
          id: s.documentId ?? String(s.id),
          title: s.title ?? "Sesión sin título",
          createdAt: s.createdAt ?? new Date().toISOString(),
        }));

        setChats(mapped);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChats();
  }, []);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
    });
  };

  return (
    <aside className="w-full bg-emerald-500/90 rounded-3xl p-4 shadow-md flex flex-col gap-3 text-white">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Estudios anteriores
        </h2>

        {onNewChat && (
          <button
            type="button"
            onClick={onNewChat}
            className="p-1.5 rounded-full bg-emerald-700 hover:bg-emerald-800 transition"
            title="Nuevo chat"
          >
            <Plus className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="bg-emerald-600/70 rounded-2xl p-3 space-y-2 max-h-60 overflow-y-auto">
        {isLoading && (
          <p className="text-xs text-emerald-100">Cargando historial...</p>
        )}

        {!isLoading && chats.length === 0 && (
          <p className="text-xs text-emerald-100">
            Todavía no tienes chats guardados.
          </p>
        )}

        {chats.map((chat) => {
          const isActive = chat.id === selectedChatId;

          return (
            <button
              key={chat.id}
              type="button"
              onClick={() => onSelectChat(chat.id)}
              className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs text-left transition ${
                isActive
                  ? "bg-emerald-900/70"
                  : "bg-emerald-500/80 hover:bg-emerald-700/80"
              }`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-900/60 flex-shrink-0">
                  <MessageCircle className="w-3 h-3" />
                </div>
                <span className="truncate">{chat.title}</span>
              </div>
              <span className="text-[10px] text-emerald-100 flex-shrink-0 ml-2">
                {formatDate(chat.createdAt)}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
