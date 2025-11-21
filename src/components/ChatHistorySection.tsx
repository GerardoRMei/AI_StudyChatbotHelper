"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { MessageCircle, Plus, Loader2, Calendar, Trash2 } from "lucide-react";

interface ChatSession {
  id: number;
  documentId: string;
  title: string;
  createdAt: string;
}

interface ChatHistorySectionProps {
  selectedChatId?: string | null;
  onSelectChat: (chatUUID: string) => void;
  onNewChat?: () => void;
}

export default function ChatHistorySection({
  selectedChatId,
  onSelectChat,
  onNewChat,
}: ChatHistorySectionProps) {
  const { token } = useAuth();
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

  const fetchChats = async () => {
    if (!token) return;

    try {
      setIsLoading(true);

      const res = await fetch(`${baseUrl}/api/chat`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Error al obtener historial");

      const json = await res.json();
      const chatList: ChatSession[] = json.data || [];

      const sortedChats = chatList.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setChats(sortedChats);
    } catch (err) {
      console.error("Error fetching chats:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteChat = async (chatUUID: string) => {
    if (!token) {
      alert("No se encontró sesión activa. Inicia sesión de nuevo.");
      return;
    }

    const confirmDelete = window.confirm(
      "¿Seguro que quieres eliminar esta sesión de chat?"
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`${baseUrl}/api/chat/${chatUUID}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 405) {
        console.warn(
          "El backend no tiene habilitado DELETE para /api/chat. Eliminando solo en la UI."
        );
      } else if (!res.ok) {
        throw new Error("Error al eliminar el chat");
      }

      setChats((prev) => prev.filter((chat) => chat.documentId !== chatUUID));

      if (selectedChatId === chatUUID) {
        onNewChat?.();
      }
    } catch (err) {
      console.error("Error deleting chat:", err);
      alert("No se pudo eliminar la sesión de chat.");
    }
  };

  // 1) Cargar historial al tener token
  useEffect(() => {
    if (!token) return;
    fetchChats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // 2) Re–cargar historial cuando cambie la sesión seleccionada (p.ej. se crea una nueva)
  useEffect(() => {
    if (!token) return;
    if (!selectedChatId) return; // si es null, no hace falta refetch aún
    fetchChats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChatId]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";

    if (d.toDateString() === new Date().toDateString()) {
      return d.toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return d.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
    });
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {onNewChat && (
        <button
          onClick={onNewChat}
          className="flex items-center justify-center gap-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nueva Sesión
        </button>
      )}

      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        {isLoading && chats.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-slate-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-xs">Cargando historial...</span>
          </div>
        ) : chats.length === 0 ? (
          <div className="text-center py-8 px-4">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <MessageCircle className="w-6 h-6 text-slate-300" />
            </div>
            <p className="text-sm text-slate-500 font-medium">No hay historial</p>
            <p className="text-xs text-slate-400 mt-1">
              Tus sesiones de estudio guardadas aparecerán aquí.
            </p>
          </div>
        ) : (
          chats.map((chat) => {
            const isActive = chat.documentId === selectedChatId;

            return (
              <div
                key={chat.documentId || chat.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectChat(chat.documentId)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onSelectChat(chat.documentId);
                  }
                }}
                className={`
                  w-full flex flex-col gap-1 rounded-lg px-3 py-3 text-left transition-all border cursor-pointer
                  ${
                    isActive
                      ? "bg-indigo-50 border-indigo-200 shadow-sm"
                      : "bg-white border-transparent hover:bg-slate-50 hover:border-slate-100"
                  }
                `}
              >
                <div className="flex items-start justify-between w-full gap-2">
                  <span
                    className={`text-sm font-medium line-clamp-1 ${
                      isActive ? "text-indigo-900" : "text-slate-700"
                    }`}
                  >
                    {chat.title || "Sesión sin título"}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteChat(chat.documentId);
                    }}
                    className="p-1 rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                    title="Eliminar sesión"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(chat.createdAt)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
