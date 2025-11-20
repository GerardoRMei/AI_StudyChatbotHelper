"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [isLoading,setIsLoading] = useState(false);
  

  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL  || "http://localhost:3000";
  const handleSubmit = async(e: React.FormEvent) => {
      e.preventDefault();

      if(!email || !password) {
        alert("Por favor, completa todos los campos.");
        return;
      }

      setIsLoading(true);

      try{
        const response = await fetch(`${baseUrl}/api/students/login`, {
          method: "POST",
          headers: {
            "Authorization": "Bearer hmgOfEw2FANOgzFdRMRAtg==",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }); 
        
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            data?.error?.message ||
            "Error al iniciar sesión"
        );
      }

      if(typeof window !== "undefined") {
        if(data?.jwt){
          localStorage.setItem("authToken", data.jwt);
        }
        if(data?.student){
          localStorage.setItem("studentData", JSON.stringify(data.student));
        }
        if(data?.user){
          localStorage.setItem("userData", JSON.stringify(data.user));
        } 
      }

      console.log("login success:", data);
      alert("Inicio de sesión exitoso.");

      history.pushState(null, "", "/chat");
      router.push("/chat");

    } catch (error:any) {
      console.error("login error:", error);
      alert(error?.message || "Error en el inicio de sesión.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 max-w-6xl mx-auto px-4 md:px-8 lg:px-12 py-10 lg:py-16 flex flex-col justify-between">
        <section className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
          {/* Columna izquierda: formulario */}
          <div className="w-full lg:w-1/2">
            {/* Placeholder para el logo, igual que en signup */}
            <div className="mb-8 flex justify-center lg:justify-start">
              <div className="h-10 w-32 rounded-md bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
               <img
                      src="/logo.png"
                      alt="Logo"
                      className="w-20 md:w-24 h-auto object-contain"
                  />
              </div>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
              Inicia sesión
            </h1>
            <p className="text-sm md:text-base text-slate-600 mb-6">
              Accede a tu asistente de estudio personalizado.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700"
                >
                  Correo institucional
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm md:text-base shadow-sm 
                              text-slate-700 placeholder:text-slate-400
                              focus:outline-none focus:ring-2 focus:ring-slate-900"
                  placeholder="a0XXXXXXX@tec.mx"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Contraseña
                </label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm md:text-base shadow-sm 
                            text-slate-700 placeholder:text-slate-400
                            focus:outline-none focus:ring-2 focus:ring-slate-900"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-slate-900 text-white py-2.5 md:py-3 text-sm md:text-base font-medium shadow-sm hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? "Iniciando sesión..." : "Entrar"}
              </button>
            </form>

            <p className="mt-4 text-xs md:text-sm text-slate-500">
              ¿Aún no tienes cuenta?{" "}
              <a
                href="/signup"
                className="font-semibold text-slate-900 hover:underline"
              >
                Regístrate aquí
              </a>
            </p>
          </div>

          {/* Columna derecha: beneficios */}
          <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-end text-center lg:text-right gap-6">
            <div className="max-w-md">
              <h2 className="text-2xl md:text-3xl font-semibold text-slate-900">
                Tu copiloto de estudio,
                <br className="hidden md:block" /> siempre contigo.
              </h2>
              <p className="mt-3 text-sm md:text-base text-slate-600">
                Sube tus apuntes, genera resúmenes y practica con preguntas
                inteligentes basadas en tus propios materiales.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
              <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-left">
                <p className="text-lg md:text-xl font-semibold text-slate-900">
                  +{`100`}
                </p>
                <p className="text-xs md:text-sm text-slate-500">
                  Horas de estudio ahorradas
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-left">
                <p className="text-lg md:text-xl font-semibold text-slate-900">
                  24/7
                </p>
                <p className="text-xs md:text-sm text-slate-500">
                  Siempre disponible
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}