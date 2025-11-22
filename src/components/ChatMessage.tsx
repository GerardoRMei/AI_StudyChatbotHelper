"use client";

import { ChatMessage as ChatMessageType } from "../types/chat";
import clsx from "clsx";
import ReactMarkdown from "react-markdown";

interface Props {
  message: ChatMessageType;
}

export default function ChatMessage({ message }: Props) {
  const isUser = message.role === "user";

  return (
    <div
      className={clsx(
        "w-full mb-3 flex",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={clsx(
          "max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-md overflow-hidden", // Añadido overflow-hidden por seguridad
          isUser ? "text-slate-900" : "text-white"
        )}
        style={{
          backgroundColor: isUser ? "#E7FFD7" : "#168799",
        }}
      >
        {isUser ? (
          /* Renderizado simple para el usuario (mantiene saltos de línea) */
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          /* Renderizado Markdown para la IA */
          /* 'prose' da estilos automáticos a listas, h1, h2, etc. */
          <div className="prose prose-invert prose-sm max-w-none leading-normal">
            <ReactMarkdown
              components={{
                // Opcional: Personalizar enlaces para que se abran en nueva pestaña
                a: ({ node, ...props }) => (
                  <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-200 underline" />
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}