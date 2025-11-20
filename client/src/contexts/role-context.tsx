import { createContext, useContext, useState, useEffect } from "react";

export type RoleType = "cdl" | "pdl" | "pmo" | "admin";

type RoleContextType = {
  role: RoleType;
  setRole: (role: RoleType) => void;
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<RoleType>(() => {
    const stored = localStorage.getItem("user-role");
    return (stored as RoleType) || "cdl";
  });

  const setRole = (newRole: RoleType) => {
    setRoleState(newRole);
    localStorage.setItem("user-role", newRole);
  };

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within RoleProvider");
  }
  return context;
}
