"use client";

import React from "react";

export default function SignUpPage() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: conectar con tu endpoint de registro
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 max-w-6xl mx-auto px-4 md:px-8 lg:px-12 py-10 lg:py-16 flex flex-col justify-between">
        {/* Zona superior: mensaje + tarjeta de registro */}
        <section className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
          {/* Izquierda: logo grande + copy (espacio para marca) */}
          <div className="w-full lg:w-1/2">
            {/* Espacio para la MARCA / logo grande */}
            <div className="mb-6 flex justify-center lg:justify-start">
                    <img
                        src="/logo.png"
                        alt="Logo"
                        className="w-24 md:w-28 lg:w-32 h-auto object-contain"
                    />
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
              <span className="block text-sky-500">UN PASO MÁS</span>
              <span className="block text-lime-500">PARA CONOCER</span>
              <span className="block text-lime-500">A TU</span>
              <span className="block text-orange-500">ASISTENTE</span>
              <span className="block text-orange-500">INTELIGENTE</span>
            </h1>
          </div>

          {/* Derecha: tarjeta de registro */}
          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="w-full max-w-md rounded-3xl shadow-xl border border-slate-100 px-8 py-8 md:px-10 md:py-10 bg-white">
              {/* Espacio para logo pequeño dentro de la tarjeta */}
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
                Vamos a conocerte
              </h2>
              <p className="text-center text-xs md:text-sm text-slate-500 mb-6">
                Rellena los datos del formulario para crear tu cuenta
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Grupo con borde punteado (email + contraseña) */}
                <div className="rounded-2xl border-2 border-dashed border-purple-300/70 p-4 space-y-4">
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
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm md:text-base outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-shadow"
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
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm md:text-base outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-shadow"
                    />
                  </div>
                </div>

                {/* Confirmación de contraseña */}
                <div className="space-y-1">
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Confirma tu contraseña
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    placeholder="Confirma tu contraseña"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm md:text-base outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-shadow"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full rounded-xl bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-semibold py-2.5 text-sm md:text-base transition-colors"
                >
                  Registrarse
                </button>
              </form>

              <p className="mt-4 text-center text-xs md:text-sm text-slate-600">
                ¿Ya tienes cuenta?{" "}
                <a
                  href="/login"
                  className="font-semibold text-sky-500 hover:underline"
                >
                  Inicia sesión
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}