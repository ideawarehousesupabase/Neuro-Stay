import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
  limit,
} from "firebase/firestore";
import { db } from "./firebase";

export type UserRole = "Front Desk Staff" | "Hotel Manager" | "Operations Manager";

export type SessionUser = {
  name: string;
  email: string;
  role: UserRole;
};

type AuthCtx = {
  user: SessionUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<void>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);
const STORAGE_KEY = "loggedInUser";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  const persist = (u: SessionUser | null) => {
    setUser(u);
    if (typeof window === "undefined") return;
    if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    else localStorage.removeItem(STORAGE_KEY);
  };

  const login: AuthCtx["login"] = async (email, password) => {
    const normalized = email.trim().toLowerCase();
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("email", "==", normalized), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) throw new Error("No account found with that email.");
    const data = snap.docs[0].data() as {
      fullName: string;
      email: string;
      password: string;
      role: UserRole;
    };
    if (data.password !== password) throw new Error("Incorrect password.");
    persist({ name: data.fullName, email: data.email, role: data.role });
  };

  const register: AuthCtx["register"] = async ({ fullName, email, password, role }) => {
    const normalized = email.trim().toLowerCase();
    const usersRef = collection(db, "users");
    const existing = await getDocs(
      query(usersRef, where("email", "==", normalized), limit(1))
    );
    if (!existing.empty) throw new Error("An account with that email already exists.");
    await addDoc(usersRef, {
      fullName: fullName.trim(),
      email: normalized,
      password,
      role,
      createdAt: serverTimestamp(),
    });
  };

  const logout = () => persist(null);

  return (
    <Ctx.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
