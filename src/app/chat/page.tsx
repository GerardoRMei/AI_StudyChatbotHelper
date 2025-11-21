"use client";

import { useState, useEffect } from "react";
import { ChatMessage as ChatMessageType } from "../../types/chat";
import ChatMessage from "../../components/ChatMessage";
import ChatInput from "../../components/ChatInput";
import FileSection from "../../components/FileSection";
import ChatHistorySection from "../../components/ChatHistorySection";
import { v4 as uuid } from "uuid";
import { useAuth } from "../../context/AuthContext"; // Importar Contexto

// --- Componentes de Iconos (Inline) ---
const MenuIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
);
const BookIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
);
const XIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
);

// --- UserBar Simplificado usando Contexto ---
function UserBar() {
  const { student, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  
  if (!student) return null;
  if(!user) return null;

  const displayName = student.first_name + " " + student.last_name || "Estudiante";
  const initials = displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-full hover:bg-slate-100 transition-colors"
      >
        <div className="hidden md:flex flex-col items-end mr-1">
          <span className="text-sm font-medium text-slate-700">{displayName}</span>
          <span className="text-[10px] text-slate-500">{user.email}</span>
        </div>
        <div className="flex items-center justify-center w-9 h-9 rounded-full bg-indigo-600 text-white text-sm font-medium shadow-sm ring-2 ring-white">
          {initials}
        </div>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 rounded-lg border border-slate-200 bg-white shadow-xl text-sm z-50 py-1 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-4 py-2 border-b border-slate-100 md:hidden">
            <p className="font-medium text-slate-800">{displayName}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            className="w-full text-left px-4 py-2 hover:bg-slate-50 text-red-600"
            onClick={() => { setOpen(false); logout(); }}
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}

// --- Componente Modal Genérico ---
function Modal({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
            <XIcon />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

// --- Página Principal ---
export default function ChatPage() {
  const { token, student, isLoading: isAuthLoading } = useAuth(); // Hook de Autenticación
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

  const [messages, setMessages] = useState<ChatMessageType[]>([
    { id: uuid(), role: "assistant", content: "¿Qué aprenderemos hoy?", createdAt: new Date() },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null); // Guarda el documentId (UUID)
  
  // UI States
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isMaterialsOpen, setMaterialsOpen] = useState(false);

  // Efecto para abrir sidebar en desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Handle Send ---
  const handleSend = async (text: string) => {
    if (!token || !student) {
      alert("No se ha detectado sesión activa.");
      return;
    }

    // 1. UI Optimista: Mostrar mensaje del usuario
    const userMessage: ChatMessageType = {
      id: uuid(),
      role: "user",
      content: text,
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      let sessionId = activeChatId;

      // 2. Si no hay sesión, crearla
      if (!sessionId) {
        // Endpoint: POST /api/chat
        // Payload: { title, student (number) }
        const createRes = await fetch(`${baseUrl}/api/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: text.substring(0, 30) + "...", // Título automático basado en el primer mensaje
            student: student.id, // Usamos el ID numérico del estudiante
          }),
        });

        if (!createRes.ok) throw new Error("No se pudo crear la sesión de chat");

        const created = await createRes.json();
        const sessionData = created.data ?? created;
        
        // IMPORTANTE: Guardamos el documentId (UUID) para las llamadas futuras
        // Strapi v5 usa documentId, v4 usa id. La doc dice documentId para mensajes.
        sessionId = sessionData.documentId || sessionData.uuid; 
        setActiveChatId(sessionId);
      }

      // 3. Enviar mensaje
      // Endpoint: POST /api/chat/message
      // Payload: { sessionId (UUID), message, role }
      if (!sessionId) throw new Error("Error crítico: No se obtuvo ID de sesión");

      const msgRes = await fetch(`${baseUrl}/api/chat/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sessionId: sessionId, // UUID String
          message: text,
          role: "user",
        }),
      });

      if (!msgRes.ok) throw new Error("Error al procesar el mensaje con IA");

      const msgData = await msgRes.json();

      // Extraer respuesta del asistente
      // La API retorna { assistantMessage: { content... } }
      const assistantContent =
        msgData.assistantMessage?.content ||
        msgData.data?.assistantMessage?.content ||
        "No pude generar una respuesta.";

      const assistantMessage: ChatMessageType = {
        id: uuid(),
        role: "assistant",
        content: assistantContent,
        createdAt: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: uuid(),
          role: "assistant",
          content: "😕 Ocurrió un error de conexión. Intenta de nuevo.",
          createdAt: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Handle Select Chat ---
  const handleSelectChat = async (chatUUID: string) => {
    if (!token) return;

    try {
      setIsLoading(true);
      setActiveChatId(chatUUID);
      
      // Cierra sidebar en móvil al seleccionar
      if (window.innerWidth < 768) setSidebarOpen(false);

      // Endpoint: GET /api/chat/{documentId}
      const res = await fetch(`${baseUrl}/api/chat/${chatUUID}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Error al cargar historial");

      const data = await res.json();
      const session = data.data ?? data;
      const rawMessages = session.chat_messages ?? session.messages ?? [];

      // Mapear mensajes de backend a frontend
      const loadedMessages: ChatMessageType[] = rawMessages.map((m: any) => ({
        id: m.documentId || String(m.id || uuid()),
        role: m.role,
        content: m.content,
        createdAt: m.createdAt ? new Date(m.createdAt) : new Date(),
      }));

      // Si está vacío, poner mensaje de bienvenida
      if (loadedMessages.length === 0) {
        loadedMessages.push({
          id: uuid(),
          role: "assistant",
          content: "Esta sesión existe pero no tiene mensajes previos.",
          createdAt: new Date(),
        });
      }

      setMessages(loadedMessages);
    } catch (err) {
      console.error("Error cargando chat:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([{
      id: uuid(),
      role: "assistant",
      content: "¿Qué aprenderemos hoy?",
      createdAt: new Date(),
    }]);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  // Render condicional si no hay autenticación
  if (isAuthLoading) return <div className="flex h-screen items-center justify-center">Cargando sesión...</div>;

  return (
    <main className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      {/* Sidebar */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-30 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out
          md:relative md:translate-x-0 w-80 flex flex-col
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:hidden!"}
        `}
      >
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <span className="font-bold text-lg text-slate-800 tracking-tight">Historial</span>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-500">
            <XIcon />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
           <ChatHistorySection
              selectedChatId={activeChatId}
              onSelectChat={handleSelectChat}
              onNewChat={handleNewChat}
            />
        </div>
      </aside>

      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/20 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Área Principal */}
      <section className="flex-1 flex flex-col min-w-0 bg-white md:bg-slate-50">
        <header className="h-16 bg-orange-100 border-b border-slate-200 flex items-center justify-between px-4 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 md:hidden"
            >
              <MenuIcon />
            </button>
            <h1 className="text-base font-semibold text-slate-800 hidden sm:block">
              {activeChatId ? "Sesión de Estudio" : "Nueva Sesión"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMaterialsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-sm font-medium transition-colors"
            >
              <BookIcon />
              <span className="hidden sm:inline">Materiales</span>
            </button>
            <div className="h-6 w-px bg-slate-200 mx-1"></div>
            <UserBar /> {/* Ya no necesita props, usa Context */}
          </div>
        </header>

        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
            <div className="max-w-3xl mx-auto w-full flex flex-col gap-6">
              {messages.length === 1 && messages[0].role === "assistant" ? (
                <div className="mt-20 flex flex-col items-center justify-center text-center animate-in fade-in duration-500">
                    <img src="/logo.png" alt="Logo" className="w-24 md:w-28 lg:w-32 h-auto object-contain" />
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">¿Qué aprenderemos hoy?</h2>
                  <p className="text-slate-500">Selecciona un material o comienza a escribir.</p>
                </div>
              ) : (
                messages.map((m) => <ChatMessage key={m.id} message={m} />)
              )}
              
              {isLoading && (
                <div className="flex items-center gap-2 text-sm text-slate-400 animate-pulse ml-2">
                   <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                   <div className="w-2 h-2 bg-slate-400 rounded-full animation-delay-200"></div>
                   <div className="w-2 h-2 bg-slate-400 rounded-full animation-delay-400"></div>
                   <span>Escribiendo...</span>
                </div>
              )}
              <div className="h-4"></div>
            </div>
          </div>

          <div className="p-4 bg-white border-t border-slate-200">
            <div className="max-w-3xl mx-auto">
              <ChatInput onSend={handleSend} disabled={isLoading} />
              <p className="text-center text-xs text-slate-400 mt-2">
                La IA puede cometer errores. Revisa la información importante.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Modal isOpen={isMaterialsOpen} onClose={() => setMaterialsOpen(false)} title="Material de Estudio">
        <FileSection />
      </Modal>
    </main>
  );
}