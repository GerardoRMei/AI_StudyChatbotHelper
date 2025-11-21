"use client";

import { useEffect, useRef, useState } from "react";
import { StudyFile } from "../types/file";
import { Trash2, Upload } from "lucide-react";

type BackendStudyFile = StudyFile & {
  documentId?: string;
  summary?: string;
  url?: string;
  size?: number;
  chunksCount?: number;
};

function getFileType(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (["doc", "docx"].includes(ext ?? "")) return "doc";
  if (["txt", "md"].includes(ext ?? "")) return "txt";
  return "other";
}

const baseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

export default function FileSection() {
  const [files, setFiles] = useState<BackendStudyFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const getAuthData = () => {
    if (typeof window === "undefined") return { token: null, studentId: null };
    const token = localStorage.getItem("jwt");
    const studentId = localStorage.getItem("studentId");
    return { token, studentId };
  };

  useEffect(() => {
    const fetchFiles = async () => {
      const { token, studentId } = getAuthData();

      if (!token || !studentId) {
        console.warn(
          "No hay jwt o studentId en localStorage, no se pueden cargar archivos."
        );
        return;
      }

      try {
        setIsLoading(true);

        const res = await fetch(
          `${baseUrl}/api/documents/student/${studentId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) throw new Error("Error al obtener archivos");
        const data = await res.json();

        const docs = Array.isArray(data.data)
          ? data.data
          : data.documents ?? [];

        const mapped: BackendStudyFile[] = docs.map((d: any) => {
          const fileName =
            d.file?.name ?? d.title ?? "Documento sin título";

          return {
            id: d.documentId ?? String(d.id),
            name: fileName,
            type: getFileType(fileName),
            documentId: d.documentId,
            summary: d.summary,
            url: d.file?.url ? `${baseUrl}${d.file.url}` : undefined,
            size: d.file?.size,
            chunksCount: d.chunksCount,
          };
        });

        setFiles(mapped);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFiles();
  }, []);

  //Subir archivo → POST /api/documents/upload
  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const { token, studentId } = getAuthData();

    if (!token || !studentId) {
      alert("No se encontró sesión activa. Inicia sesión de nuevo.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", file.name);
    formData.append("student", studentId); // el backend lo espera como entero (en string aquí)

    try {
      setIsUploading(true);

      const res = await fetch(`${baseUrl}/api/documents/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) throw new Error("Error al subir archivo");
      const data = await res.json();

      const doc = data.data ?? data.document ?? data;

      const fileName =
        doc.file?.name ?? doc.title ?? file.name;

      const newFile: BackendStudyFile = {
        id: doc.documentId ?? String(doc.id),
        name: fileName,
        type: getFileType(fileName),
        documentId: doc.documentId,
        summary: doc.summary,
        url: doc.file?.url ? `${baseUrl}${doc.file.url}` : undefined,
        size: doc.file?.size,
        chunksCount: doc.chunksCount,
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

  //Eliminar archivo → DELETE /api/documents/{documentId}
  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm(
      "¿Seguro que quieres eliminar este archivo?"
    );
    if (!confirmDelete) return;

    const { token } = getAuthData();

    if (!token) {
      alert("No se encontró sesión activa. Inicia sesión de nuevo.");
      return;
    }

    try {
      const res = await fetch(`${baseUrl}/api/documents/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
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
