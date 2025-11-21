"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext"; // Asegúrate de importar tu contexto
import { MessageCircle, Plus, Loader2, Calendar } from "lucide-react";

// Definimos la interfaz basada en la respuesta de la API
interface ChatSession {
  id: number;
  documentId: string; // UUID Importante para la API de Strapi
  title: string;
  createdAt: string;
}

interface ChatHistorySectionProps {
  selectedChatId?: string | null;
  onSelectChat: (chatUUID: string) => void; // Especificamos que espera el UUID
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
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

  // Función para cargar chats
  const fetchChats = async () => {
    if (!token) return;

    try {
      setIsLoading(true);
      // Endpoint correcto: GET /api/chat
      const res = await fetch(`${baseUrl}/api/chat`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Error al obtener historial");

      const json = await res.json();
      // La API devuelve { data: [...] } o a veces directamente el array dependiendo de la config de Strapi
      const chatList = json.data || []; 
      
      // Ordenar por fecha (más reciente primero)
      const sortedChats = chatList.sort((a: ChatSession, b: ChatSession) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setChats(sortedChats);
    } catch (err) {
      console.error("Error fetching chats:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Cargar chats al montar o cambiar el token
  useEffect(() => {
    fetchChats();
  }, [token]);

  // Formato de fecha amigable
  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    
    // Si es hoy, mostrar hora
    if (d.toDateString() === new Date().toDateString()) {
      return d.toLocaleTimeString("es-MX", { hour: '2-digit', minute: '2-digit' });
    }
    
    return d.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
    });
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Botón de Nuevo Chat */}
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
          /* Lista de Chats */
          chats.map((chat) => {
            // Comparamos usando documentId (UUID) que es lo que usa Strapi v5/v4 para APIs públicas
            const isActive = chat.documentId === selectedChatId; 

            return (
              <button
                key={chat.documentId || chat.id} // Fallback a id si documentId falla
                onClick={() => onSelectChat(chat.documentId)} // Pasamos el UUID al padre
                className={`
                  w-full flex flex-col gap-1 rounded-lg px-3 py-3 text-left transition-all border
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
                </div>
                
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(chat.createdAt)}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}