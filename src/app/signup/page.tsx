"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  // Estado para controlar el paso actual (1: Credenciales, 2: Datos Personales)
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  // Estado único para todos los datos del formulario
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    birthDate: "",
    gender: "",
    phone: "",
  });

  // Maneja los cambios en los inputs
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Avanzar al siguiente paso
  const handleNext = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // Aquí podrías añadir validación básica del paso 1 antes de avanzar
    if (formData.password !== formData.confirmPassword) {
      alert("Las contraseñas no coinciden");
      return;
    }
    if (!formData.email || !formData.password) {
      alert("Por favor completa los campos obligatorios");
      return;
    }
    setStep(2);
  };

  // Volver al paso anterior
  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    // NOTA: En Next.js las variables visibles en el cliente deben empezar con NEXT_PUBLIC_
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";
    
    try {
      const response = await fetch(`${baseUrl}/api/students/signup`, {
        method: "POST",
        headers: {
          "Authorization":"Bearer hmgOfEw2FANOgzFdRMRAtg==",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          first_name: formData.firstName,
          last_name: formData.lastName,
          date_of_birth: formData.birthDate,
          phone: formData.phone,
          gender: formData.gender
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Error en el registro");
      }

      console.log("Success:", data);
      alert("Registro exitoso");
      history.pushState(null, "", "/login");
      router.push("/login");
    } catch (error) {
      console.error("Error:", error);
      alert(error || "Ocurrió un error al intentar registrarse");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 max-w-6xl mx-auto py-10 lg:py-16 flex flex-col justify-between">
        <section className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-26">
          <div className="w-full lg:w-1/2">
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

          {/* Derecha: Tarjeta de Formulario */}
          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="w-full max-w-md rounded-3xl shadow-xl border border-slate-100 px-8 py-8 md:px-10 md:py-10 bg-white relative overflow-hidden">
              
              {/* Barra de progreso simple */}
              <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
                <div 
                  className={`h-full bg-sky-500 transition-all duration-500 ease-in-out ${step === 1 ? 'w-1/2' : 'w-full'}`}
                ></div>
              </div>

              {/* Cabecera de la tarjeta */}
              <div className="flex justify-center mb-4 mt-2">
                <img
                      src="/logo.png"
                      alt="Logo"
                      className="w-20 md:w-24 h-auto object-contain"
                  />
              </div>

              <h2 className="text-center text-2xl md:text-3xl font-bold mb-1 text-slate-900">
                {step === 1 ? "Crea tu cuenta" : "Sobre ti"}
              </h2>
              <p className="text-center text-xs md:text-sm text-slate-500 mb-6">
                {step === 1 
                  ? "Ingresa tus credenciales para comenzar" 
                  : "Cuéntanos un poco más de ti"}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* PASO 1: Credenciales */}
                {step === 1 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="space-y-1">
                      <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
                        Email
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="ejemplo@correo.com"
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 text-sm md:text-base outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
                        Contraseña
                      </label>
                      <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 text-sm md:text-base outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-700">
                        Confirma tu contraseña
                      </label>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 text-sm md:text-base outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-semibold py-3 text-sm md:text-base transition-colors shadow-lg shadow-sky-200"
                    >
                      Continuar <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* PASO 2: Información Personal */}
                {step === 2 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    
                    {/* Nombres y Apellidos en Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label htmlFor="firstName" className="block text-sm font-semibold text-slate-700">
                          Nombres
                        </label>
                        <input
                          id="firstName"
                          name="firstName"
                          type="text"
                          required
                          value={formData.firstName}
                          onChange={handleChange}
                          placeholder="Juan"
                          className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-lime-400 focus:border-lime-400 transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="lastName" className="block text-sm font-semibold text-slate-700">
                          Apellidos
                        </label>
                        <input
                          id="lastName"
                          name="lastName"
                          type="text"
                          required
                          value={formData.lastName}
                          onChange={handleChange}
                          placeholder="Pérez"
                          className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-lime-400 focus:border-lime-400 transition-all"
                        />
                      </div>
                    </div>

                    {/* Fecha de nacimiento y Género */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label htmlFor="birthDate" className="block text-sm font-semibold text-slate-700">
                            Fecha Nacimiento
                            </label>
                            <input
                            id="birthDate"
                            name="birthDate"
                            type="date"
                            required
                            value={formData.birthDate}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-lime-400 focus:border-lime-400 transition-all"
                            />
                        </div>

                        <div className="space-y-1">
                            <label htmlFor="gender" className="block text-sm font-semibold text-slate-700">
                            Género
                            </label>
                            <select
                                id="gender"
                                name="gender"
                                required
                                value={formData.gender}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-lime-400 focus:border-lime-400 transition-all bg-white"
                            >
                                <option value="" disabled>Selecciona</option>
                                <option value="male">Masculino</option>
                                <option value="female">Femenino</option>
                                <option value="other">Otro</option>
                            </select>
                        </div>
                    </div>

                    {/* Teléfono */}
                    <div className="space-y-1">
                      <label htmlFor="phone" className="block text-sm font-semibold text-slate-700">
                        Número de Teléfono
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+52 55 1234 5678"
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-lime-400 focus:border-lime-400 transition-all"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleBack}
                            className="w-1/3 flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold py-3 text-sm transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1" /> Atrás
                        </button>
                        <button
                            type="submit"
                            className="w-2/3 flex items-center justify-center gap-2 rounded-xl bg-lime-500 hover:bg-lime-600 active:bg-lime-700 text-white font-semibold py-3 text-sm transition-colors shadow-lg shadow-lime-200"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" /> Enviando...
                            </>
                          ) : (
                            <>
                              Registrarse <Check className="w-4 h-4" />
                            </>
                          )}
                        </button>
                    </div>
                  </div>
                )}
              </form>

              <p className="mt-6 text-center text-xs md:text-sm text-slate-600">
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