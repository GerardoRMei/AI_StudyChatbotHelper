"use client";

import React from "react";

export default function LoginPage() {
  const handleSubmit = (e: React.FormEvent) => {
    // TODO: conectar con tu endpoint de login
    history.pushState(null, "", "/chat");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 max-w-6xl mx-auto px-4 md:px-8 lg:px-12 py-10 lg:py-16 flex flex-col justify-between">
        <section className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
          <div className="w-full lg:w-1/2">
             <div className="mb-6 flex justify-center lg:justify-start">
                    <img
                        src="/logo.png"
                        alt="Logo"
                        className="w-24 md:w-28 lg:w-32 h-auto object-contain"
                    />
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
              <span className="block text-sky-500">ESTUDIA MÁS</span>
              <span className="block text-lime-500">FÁCIL CON TU PROPIO</span>
              <span className="block text-orange-500">ASISTENTE INTELIGENTE</span>
            </h1>
          </div>

          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="w-full max-w-md rounded-3xl shadow-xl border border-slate-100 px-8 py-8 md:px-10 md:py-10 bg-white">
              <div className="flex justify-center mb-4">
                <div className="flex justify-center mb-4">
                    <img
                        src="/logo.png"
                        alt="Logo"
                        className="w-16 md:w-20 h-auto object-contain"
                    />
                </div>
              </div>

              <h2 className="text-center text-2xl md:text-3xl font-bold mb-1 text-black">
                Vamos a estudiar
              </h2>
              <p className="text-center text-xs md:text-sm text-slate-500 mb-6">
                Inicia sesión con tu cuenta institucional para continuar
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="Ingresa tu correo electrónico"
                    className="w-full rounded-xl border text-black border-slate-300 px-3 py-2 text-sm md:text-base outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-shadow"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Contraseña
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    placeholder="Ingresa tu contraseña"
                    className="w-full rounded-xl border text-black border-slate-300 px-3 py-2 text-sm md:text-base outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-shadow"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full rounded-xl bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-semibold py-2.5 text-sm md:text-base transition-colors"
                >
                  Iniciar Sesión
                </button>
              </form>

              <p className="mt-4 text-center text-xs md:text-sm text-slate-600">
                ¿No tienes cuenta?{" "}
                <a
                  href="/signup"
                  className="font-semibold text-sky-500 hover:underline"
                >
                  Crear una cuenta
                </a>
              </p>
            </div>
          </div>
        </section>
        
        <section className="mt-12 md:mt-16 border-t border-slate-200 pt-8 md:pt-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-2xl md:text-3xl font-bold text-slate-900">
                10k+
              </p>
              <p className="mt-1 text-sm md:text-base text-slate-500">
                Estudiantes activos
              </p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-bold text-slate-900">
                80k+
              </p>
              <p className="mt-1 text-sm md:text-base text-slate-500">
                Soluciones encontradas
              </p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-bold text-slate-900">
                24/7
              </p>
              <p className="mt-1 text-sm md:text-base text-slate-500">
                Siempre disponible
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}