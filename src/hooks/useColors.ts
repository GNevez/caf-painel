"use client";
import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

export interface Cor {
  id: number;
  nome: string;
  codigoHex: string;
}

export function useColors() {
  const [cores, setCores] = useState<Cor[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCores = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiRequest.get("/api/Cor");
      setCores(response.data);
    } catch (err: any) {
      console.error("Erro ao buscar cores:", err);
      setError("Erro ao carregar cores");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCores();
  }, []);

  return {
    cores,
    isLoading,
    error,
    refetch: fetchCores,
  };
}
