"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: number;
  username: string;
  email: string;
};

type Student = {
  id: number; // ID numérico para la base de datos
  documentId: string; // UUID para Strapi
  first_name: string;
  last_name: string;
  email?: string;
};

interface AuthContextType {
  user: User | null;
  student: Student | null;
  token: string | null;
  login: (token: string, user: User, student: Student) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Solo leemos localStorage una vez al iniciar para persistencia
    const storedToken = localStorage.getItem("jwt");
    const storedStudent = localStorage.getItem("studentData");
    const storedUser = localStorage.getItem("userData");

    if (storedToken && storedStudent && storedUser) {
      setToken(storedToken);
      setStudent(JSON.parse(storedStudent));
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = (newToken: string, newUser: User, newStudent: Student) => {
    setToken(newToken);
    setUser(newUser);
    setStudent(newStudent);
    
    // Persistencia mínima necesaria
    localStorage.setItem("jwt", newToken);
    localStorage.setItem("studentData", JSON.stringify(newStudent));
    localStorage.setItem("userData", JSON.stringify(newUser));
    localStorage.setItem("studentId", String(newStudent.id)); 
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setStudent(null);
    localStorage.clear();
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, student, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
}