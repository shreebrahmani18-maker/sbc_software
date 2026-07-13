import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAuthToken } from "../api/client";

// Replaces the desktop app's static Global.cs class: UserID, CompanyID, YearID,
// YearFromDate/ToDate/FinancialYear, and the CompanyMaster fields shown at login.
export type CompanyInfo = {
  companyId: number;
  companyName: string;
  address1: string;
  address2: string;
  address3: string;
  pincode: string;
  phoneNumber: string;
  mobileNumber: string;
  mobileNumber1: string;
  mobileNumber2: string;
  cstTinNo: string;
  cstTinDate: string;
  gstTinNo: string;
  gstTinDate: string;
  ownerName: string;
};

export type SessionInfo = {
  userId: number;
  companyId: number;
  yearId: number;
  yearFromDate: string;
  yearToDate: string;
  financialYear: string;
};

type SessionState = {
  token: string | null;
  session: SessionInfo | null;
  company: CompanyInfo | null;
  isReady: boolean;
  login: (token: string, session: SessionInfo, company: CompanyInfo) => Promise<void>;
  logout: () => Promise<void>;
};

const SessionContext = createContext<SessionState | null>(null);

const STORAGE_KEY = "bc_session_v1";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          setToken(parsed.token);
          setSession(parsed.session);
          setCompany(parsed.company);
          setAuthToken(parsed.token);
        }
      })
      .finally(() => setIsReady(true));
  }, []);

  const login = async (newToken: string, newSession: SessionInfo, newCompany: CompanyInfo) => {
    setToken(newToken);
    setSession(newSession);
    setCompany(newCompany);
    setAuthToken(newToken);
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ token: newToken, session: newSession, company: newCompany })
    );
  };

  const logout = async () => {
    setToken(null);
    setSession(null);
    setCompany(null);
    setAuthToken(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  return (
    <SessionContext.Provider value={{ token, session, company, isReady, login, logout }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
