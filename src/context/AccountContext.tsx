import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  ACCOUNT_STORAGE_KEY,
  DEFAULT_DASHBOARD_ACCOUNT,
  normalizeDashboardAccount,
  type DashboardAccount,
} from "@/lib/dashboard-account";

interface AccountContextValue {
  account: DashboardAccount;
  saveAccount: (account: DashboardAccount) => boolean;
  resetAccount: () => boolean;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState(DEFAULT_DASHBOARD_ACCOUNT);

  useEffect(() => {
    const readAccount = () => {
      try {
        const saved = window.localStorage.getItem(ACCOUNT_STORAGE_KEY);
        setAccount(saved ? normalizeDashboardAccount(JSON.parse(saved)) : DEFAULT_DASHBOARD_ACCOUNT);
      } catch {
        setAccount(DEFAULT_DASHBOARD_ACCOUNT);
      }
    };

    readAccount();
    const onStorage = (event: StorageEvent) => {
      if (event.key !== ACCOUNT_STORAGE_KEY) return;
      if (!event.newValue) {
        setAccount(DEFAULT_DASHBOARD_ACCOUNT);
        return;
      }
      try {
        setAccount(normalizeDashboardAccount(JSON.parse(event.newValue)));
      } catch {
        setAccount(DEFAULT_DASHBOARD_ACCOUNT);
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const saveAccount = useCallback((value: DashboardAccount) => {
    const normalized = normalizeDashboardAccount(value);
    try {
      window.localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      return false;
    }
    setAccount(normalized);
    return true;
  }, []);

  const resetAccount = useCallback(
    () => saveAccount({ ...DEFAULT_DASHBOARD_ACCOUNT }),
    [saveAccount],
  );

  return (
    <AccountContext.Provider value={{ account, saveAccount, resetAccount }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useDashboardAccount() {
  const context = useContext(AccountContext);
  if (!context) throw new Error("useDashboardAccount must be used inside AccountProvider.");
  return context;
}