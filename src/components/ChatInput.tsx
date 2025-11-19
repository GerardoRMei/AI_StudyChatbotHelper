"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";

interface Props {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled }: Props) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full flex items-center gap-3"
    >
      <input
        type="text"
        placeholder="Pregúntame sobre qué dudas tengas"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
        className="flex-1 rounded-2xl px-4 py-3 text-sm outline-none"
        style={{
          backgroundColor: "#E7FFD7", // verde clarito del input
          color: "#123322",
        }}
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="flex items-center justify-center rounded-full p-3 disabled:opacity-60 disabled:cursor-not-allowed shadow-md"
        style={{
          backgroundColor: "#2163F4", // azul del botón
        }}
      >
        <Send className="w-4 h-4 text-white" />
      </button>
    </form>
  );
}