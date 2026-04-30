import AppToast, { ToastType } from "@/components/AppToast";
import React, { createContext, useContext, useState } from "react";

interface ToastContextType {
  showToast: (title: string, message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toast, setToast] = useState({
    visible: false,
    title: "",
    message: "",
    type: "success" as ToastType,
  });

  const showToast = (
    title: string,
    message: string,
    type: ToastType = "success",
  ) => {
    // Ukrywamy poprzedniego na ułamek sekundy, żeby animacja zagrała od nowa
    setToast((prev) => ({ ...prev, visible: false }));
    setTimeout(() => {
      setToast({ visible: true, title, message, type });
    }, 100);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <AppToast
        {...toast}
        onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
};
