"use client"; 
import { useEffect } from "react";
import toast from "react-hot-toast";

type ToastType = "success" | "error" | "warning" | "info";

export function useFlashMessages() {
  useEffect(() => {
    const message = sessionStorage.getItem("flash_message");
    const type = sessionStorage.getItem("flash_type") as ToastType | null;

    if (message && type) {
      switch (type) {
        case "success":
          toast.success(message);
          break;
        case "error":
          toast.error(message);
          break;
        case "warning":
          toast(message, { icon: "⚠️" });
          break;
        case "info":
          toast(message, { icon: "ℹ️" });
          break;
        default:
          toast(message);
      }
      
      sessionStorage.removeItem("flash_message");
      sessionStorage.removeItem("flash_type");
    }

  }, []);
}
