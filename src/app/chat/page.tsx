"use client";

import { useState } from "react";
import { ChatMessage as ChatMessageType } from "../../types/chat";
import ChatMessage from "../../components/ChatMessage";
import ChatInput from "../../components/ChatInput";
import FileSection from "../../components/FileSection";
import ChatHistorySection from "../../components/ChatHistorySection";
import { v4 as uuid } from "uuid";

type User = {
  name: string;
  email: string;
};

const mockUser: User = {
  name: "Juan Pérez",
  email: "a01234567@tec.mx",
};

function UserBar({ user }: { user: User }) {
  const [open, setOpen] = useState(false);

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 hover:bg-slate-100 transition-colors shadow-sm"
      >
        <div className="flex items-center justify-center w-9 h-9 rounded-full bg-sky-500 text-white text-sm font-semibold">
          {initials}
        </div>
        <div className="hidden sm:flex flex-col items-start">
          <span className="text-xs font-medium text-slate-800">
            {user.name.split(" ")[0]}
          </span>
          <span className="text-[10px] text-slate-500 truncate max-w-[120px]">
            {user.email}
          </span>
        </div>
        <span className="text-xs text-slate-400">▼</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white shadow-lg text-sm z-20">
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="font-medium text-slate-800">{user.name}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-slate-700"
            onClick={() => {
              // TODO: aquí conectas con tu backend de logout
              console.log("Cerrar sesión (frontend only)");
            }}
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      id: uuid(),
      role: "assistant",
      content: "¿Qué aprenderemos hoy?",
      createdAt: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const handleSend = async (text: string) => {
    const userMessage: ChatMessageType = {
      id: uuid(),
      role: "user",
      content: text,
      createdAt: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: activeChatId ?? undefined,
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) throw new Error("Error en el servidor");
      const data = await res.json();

      const assistantMessage: ChatMessageType = {
        id: uuid(),
        role: "assistant",
        content: data.reply,
        createdAt: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (data.chatId && !activeChatId) {
        setActiveChatId(data.chatId);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: uuid(),
          role: "assistant",
          content:
            "😕 Ocurrió un error al hablar con el modelo. Intenta de nuevo en un momento.",
          createdAt: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectChat = async (chatId: string) => {
    try {
      setIsLoading(true);
      setActiveChatId(chatId);

      const res = await fetch(`/api/chats/${chatId}`);
      if (!res.ok) throw new Error("Error al cargar el chat");

      const data = await res.json();
      const loadedMessages: ChatMessageType[] = data.messages.map((m: any) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: new Date(m.createdAt),
      }));

      setMessages(loadedMessages);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([
      {
        id: uuid(),
        role: "assistant",
        content: "¿Qué aprenderemos hoy?",
        createdAt: new Date(),
      },
    ]);
  };

    return (
  <main
    className="min-h-screen flex flex-col"
    style={{
      backgroundColor: "#E3BEE8", 
    }}
  >
    <header className="w-full px-6 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-semibold text-neutral-900"></h1>
      </div>
    </header>

    {}
    <section className="flex-1 flex px-8 pb-8 gap-8">
      {}
      <div className="basis-1/4 flex flex-col gap-4">
        {}
        <div
          className="flex-1 rounded-3xl p-1 shadow-md flex"
          style={{ backgroundColor: "#C36A11" }}
        >
          <div className="flex-1 rounded-[28px]">
            <FileSection />
          </div>
        </div>

        <div
          className="flex-1 rounded-3xl p-1 shadow-md flex"
          style={{ backgroundColor: "#2FAA41" }}
        >
          <div className="flex-1 rounded-[28px]">
            <ChatHistorySection
              selectedChatId={activeChatId}
              onSelectChat={handleSelectChat}
              onNewChat={handleNewChat}
            />
          </div>
        </div>
      </div>


      <div className="basis-3/4 flex">
        <div
          className="w-full flex flex-col rounded-[40px] overflow-hidden"
          style={{
            background: "linear-gradient(135deg,#F5B5C8,#E1A6C4)", 
            padding: "18px",
          }}
        >

          <div
            className="flex flex-col rounded-[32px] flex-1 shadow-lg overflow-hidden"
            style={{ backgroundColor: "#116F7B" }}
          >
            <div className="flex items-center justify-between px-6 py-3 border-b border-white/15 bg-white/5">
              <div className="flex flex-col">
                <span className="text-[11px] uppercase tracking-wide text-teal-100">
                  Chat de estudio
                </span>
                <span className="text-sm font-semibold text-white">
                  {activeChatId ? "Continuando tu sesión" : "Nuevo chat"}
                </span>
              </div>
              <UserBar user={mockUser} />
            </div>

            <div className="flex-1 overflow-y-auto px-10 py-8">
              {messages.length === 1 && messages[0].role === "assistant" ? (
                <div className="h-full flex flex-col items-center justify-center gap-4">
                  <h2 className="text-3xl md:text-4xl font-bold text-white text-center">
                    ¿Qué aprenderemos hoy?
                  </h2>
                </div>
              ) : (
                messages.map((m) => (
                  <ChatMessage key={m.id} message={m} />
                ))
              )}
              {isLoading && (
                <div className="text-xs text-slate-100 mt-3">
                  El asistente está pensando...
                </div>
              )}
            </div>

            <div className="px-6 pb-5 pt-2">
              <ChatInput onSend={handleSend} disabled={isLoading} />
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
);
}
