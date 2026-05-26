"use client";

import { useContext, createContext, ReactNode, useState, useEffect } from "react";

export interface IUserDetailsContext {
  name: string;
  id: string;
  plan: string;
}

interface AuthContextType {
  userDetails: IUserDetailsContext | null;
  setUserDetails: (user: IUserDetailsContext | null) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthContextProvider({ children }: { children: ReactNode }) {
  const [userDetails, setUserDetailsState] = useState<IUserDetailsContext | null>(null);

  // Load from localStorage on first render
  useEffect(() => {
    const stored = localStorage.getItem("userDetails");
    if (stored) {
      setUserDetailsState(JSON.parse(stored));
    }
  }, []);

  // Save to localStorage whenever userDetails changes
  function setUserDetails(user: IUserDetailsContext | null) {
    if (user) {
      localStorage.setItem("userDetails", JSON.stringify(user));
    } else {
      localStorage.removeItem("userDetails");
    }
    setUserDetailsState(user);
  }

  return (
    <AuthContext.Provider value={{ userDetails, setUserDetails }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthContextProvider");
  }
  return context;
}