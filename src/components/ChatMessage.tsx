"use client";

import { ChatMessage as ChatMessageType } from "../types/chat";
import clsx from "clsx";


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
          "max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-md",
          isUser
            ? "text-slate-900"
            : "text-white"
        )}
        style={{
          backgroundColor: isUser ? "#E7FFD7" : "#168799",
        }}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}
