"use client";

import { useEffect, useRef, useState } from "react";
import { StudyFile } from "../types/file";
import { Trash2, Upload } from "lucide-react";

function getFileType(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (["doc", "docx"].includes(ext ?? "")) return "doc";
  if (["txt", "md"].includes(ext ?? "")) return "txt";
  return "other";
}

export default function FileSection() {
  const [files, setFiles] = useState<StudyFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);


  useEffect(() => {
    const fetchFiles = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("/api/files");
        if (!res.ok) throw new Error("Error al obtener archivos");
        const data = await res.json();
        setFiles(
          data.files.map((f: any) => ({
            ...f,
            type: getFileType(f.name),
          }))
        );
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFiles();
  }, []);

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setIsUploading(true);
      const res = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Error al subir archivo");
      const data = await res.json();

      const newFile: StudyFile = {
        ...data.file,
        type: getFileType(data.file.name),
      };

      setFiles((prev) => [...prev, newFile]);
    } catch (err) {
      console.error(err);
      alert("Ocurrió un error al subir el archivo.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm(
      "¿Seguro que quieres eliminar este archivo?"
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/files/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Error al eliminar archivo");
      setFiles((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error(err);
      alert("No se pudo eliminar el archivo.");
    }
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const FileIcon = ({ type }: { type: StudyFile["type"] }) => {
    if (type === "pdf") return <span className="text-xl">📕</span>;
    if (type === "doc") return <span className="text-xl">📘</span>;
    if (type === "txt") return <span className="text-xl">📒</span>;
    return <span className="text-xl">📁</span>;
  };

  return (
    <aside className="w-full bg-orange-500/90 rounded-3xl p-4 shadow-md flex flex-col gap-3 text-white">
      <h2 className="text-sm font-semibold mb-1">Material de estudios</h2>

      <div className="bg-orange-600/70 rounded-2xl p-3 space-y-2 max-h-64 overflow-y-auto">
        {isLoading && (
          <p className="text-xs text-orange-100">Cargando archivos...</p>
        )}

        {!isLoading && files.length === 0 && (
          <p className="text-xs text-orange-100">
            Aún no has agregado material de estudio.
          </p>
        )}

        {files.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between bg-orange-500/80 rounded-xl px-3 py-2 text-xs"
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <FileIcon type={file.type} />
              <span className="truncate">{file.name}</span>
            </div>
            <button
              onClick={() => handleDelete(file.id)}
              className="p-1 rounded-full hover:bg-orange-700/80 transition"
              title="Eliminar"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={openFilePicker}
        disabled={isUploading}
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-700 px-3 py-2 text-xs font-medium hover:bg-orange-800 disabled:opacity-60 transition"
      >
        <Upload className="w-4 h-4" />
        {isUploading ? "Subiendo..." : "Agregar apuntes"}
      </button>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileChange}
      />
    </aside>
  );
}
