"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext"; // Ajusta la ruta

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth(); // Usamos el contexto
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return alert("Completa todos los campos.");

    setIsLoading(true);

    try {
      const response = await fetch(`${baseUrl}/api/students/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Error al iniciar sesión");
      }

      // Pasamos los datos al contexto global
      // La API retorna: { jwt, user, student }
      if (data.jwt && data.student && data.user) {
        login(data.jwt, data.user, data.student);
        console.log("Login exitoso, redirigiendo...");
        router.push("/chat");
      } else {
        throw new Error("Respuesta de servidor incompleta");
      }

    } catch (error: any) {
      console.error("Login error:", error);
      alert(error?.message || "Error en el inicio de sesión.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // ... (Mismo JSX de tu diseño original, sin cambios visuales)
    <div className="min-h-screen bg-white flex flex-col">
       {/* Mantener el resto de tu JSX original aquí exactamente igual */}
       <main className="flex-1 flex flex-col">
        <section className="flex-1 max-w-6xl mx-auto px-4 md:px-8 lg:px-10 py-10 lg:py-16 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16">
          <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left gap-8">
            <div className="w-56 md:w-64">
              <div className="mb-6 flex justify-center lg:justify-start">
                <img
                    src="/logo.png"
                    alt="Logo"
                    className="w-24 md:w-28 lg:w-32 h-auto object-contain"
                />
              </div>
            </div>

            {/* Texto ESTUDIA MÁS FÁCIL… */}
            <div className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
              <p className="text-sky-500">ESTUDIA MÁS</p>
              <p className="text-sky-500">FÁCIL</p>
              <p className="text-lime-500">CON TU PROPIO</p>
              <p className="text-orange-500">ASISTENTE</p>
              <p className="text-orange-500">INTELIGENTE</p>
            </div>
          </div>

          <div className="w-full lg:w-[420px]">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_18px_45px_rgba(15,23,42,0.16)] px-6 py-7 md:px-8 md:py-8">
              <div className="flex flex-col items-center mb-6">
                <div className="h-12 w-20 mb-3 flex items-center justify-center">
                  <img src="/logo.png" alt="Logo pequeño" className="max-h-full max-w-full object-contain"/>
                </div>
                <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">Vamos a estudiar</h1>
                <p className="mt-2 text-xs md:text-sm text-slate-500 text-center">Inicia sesión con tu cuenta institucional para continuar</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label htmlFor="email" className="block text-xs md:text-sm font-semibold text-slate-800">Email</label>
                    <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm md:text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-400" placeholder="Ingresa tu correo electrónico" />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="password" className="block text-xs md:text-sm font-semibold text-slate-800">Contraseña</label>
                    <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm md:text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-400" placeholder="Ingresa tu contraseña" />
                  </div>
                <button type="submit" disabled={isLoading} className="w-full rounded-lg bg-sky-400 text-white py-2.5 md:py-3 text-sm md:text-base font-semibold shadow-sm hover:bg-sky-500 disabled:opacity-70 transition-colors">
                  {isLoading ? "Iniciando..." : "Iniciar sesión"}
                </button>
                <p className="mt-2 text-xs md:text-sm text-center text-slate-500">
                  ¿No tienes cuenta?{" "}
                  <a
                    href="/signup"
                    className="font-semibold text-sky-500 hover:underline"
                  >
                    Crear una cuenta
                  </a>
                </p>
              </form>
            </div>
          </div>
        </section>
      </main>
       <section className="border-t border-slate-100 bg-slate-50/60">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-10 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-2xl md:text-3xl font-semibold text-slate-900">
              10k+
            </p>
            <p className="mt-1 text-xs md:text-sm text-slate-600">
              Estudiantes activos
            </p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-semibold text-slate-900">
              80k+
            </p>
            <p className="mt-1 text-xs md:text-sm text-slate-600">
              Soluciones encontradas
            </p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-semibold text-slate-900">
              24/7
            </p>
            <p className="mt-1 text-xs md:text-sm text-slate-600">
              Siempre disponible
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}