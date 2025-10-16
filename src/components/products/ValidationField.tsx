"use client";
import { useState, useEffect } from "react";
import { useProductValidation } from "@/hooks/useProductValidation";

interface ValidationFieldProps {
  value: string;
  fieldType: "sku" | "codigoExterno";
  label: string;
  placeholder?: string;
  className?: string;
  onChange: (value: string) => void;
  error?: string;
  readOnly?: boolean;
}

export function ValidationField({ 
  value, 
  fieldType, 
  label, 
  placeholder, 
  className, 
  onChange, 
  error,
  readOnly = false
}: ValidationFieldProps) {
  const { validateSKU, validateCodigoExterno, isValidating, validationErrors } = useProductValidation();
  const [localError, setLocalError] = useState<string>("");
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [isDeactivated, setIsDeactivated] = useState<boolean>(false); // 🔹 Novo estado para produtos desativados

  useEffect(() => {
    // 🔹 Não validar se estiver em modo de edição (readOnly)
    if (readOnly) {
      setLocalError("");
      setIsValid(null);
      setIsDeactivated(false);
      return;
    }

    const validateField = async () => {
      if (!value || value.trim().length < 2) {
        setLocalError("");
        setIsValid(null);
        setIsDeactivated(false);
        return;
      }

      try {
        const result = fieldType === "sku" 
          ? await validateSKU(value)
          : await validateCodigoExterno(value);

        if (result.exists) {
          console.log("🔍 ValidationField - Resultado completo:", result);
          console.log("🔍 ValidationField - result.isActive:", result.isActive, "tipo:", typeof result.isActive);
          setLocalError(result.message);
          setIsValid(false);
          // 🔹 Verifica se é produto desativado - lógica mais explícita
          const isDeactivatedProduct = result.isActive === false;
          setIsDeactivated(isDeactivatedProduct);
          console.log("🔍 ValidationField - isDeactivated calculado:", isDeactivatedProduct);
        } else {
          setLocalError("");
          setIsValid(true);
          setIsDeactivated(false);
        }
      } catch (error) {
        setLocalError("");
        setIsValid(null);
        setIsDeactivated(false);
      }
    };

    const timeoutId = setTimeout(validateField, 500); // Debounce de 500ms
    return () => clearTimeout(timeoutId);
  }, [value, fieldType, validateSKU, validateCodigoExterno, readOnly]);

  const displayError = error || localError;

  return (
    <div className="space-y-1">
      <label className="block text-sm font-light mb-1 text-primary dark:text-white">
        {label}
      </label>
      <div className="relative">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          className={`w-full rounded-lg border py-2 px-4 text-sm font-light focus:outline-none focus:ring-1 dark:bg-primary/10 dark:border-white/20 ${
            readOnly
              ? "border-gray-300 bg-gray-50 dark:bg-gray-800 dark:border-gray-600 cursor-not-allowed" // 🔹 Estilo para campos readOnly
              : isValid === true 
              ? "border-green-500 focus:border-green-500 focus:ring-green-500 bg-white" 
              : isValid === false 
              ? isDeactivated
                ? "border-orange-500 focus:border-orange-500 focus:ring-orange-500 bg-orange-50 dark:bg-orange-900/20" // 🔹 Laranja para produtos desativados
                : "border-red-500 focus:border-red-500 focus:ring-red-500 bg-white" // 🔹 Vermelho para produtos ativos
              : "border-primary/20 focus:border-accent focus:ring-accent bg-white"
          } ${className || ""}`}
        />
        {!readOnly && isValidating && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-accent"></div>
          </div>
        )}
        {!readOnly && isValid === true && !isValidating && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <svg className="h-4 w-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}
        {!readOnly && isValid === false && !isValidating && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {isDeactivated ? (
              // 🔹 Ícone de aviso para produtos desativados
              <svg className="h-4 w-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            ) : (
              // 🔹 Ícone de erro para produtos ativos
              <svg className="h-4 w-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>
        )}
      </div>
      {!readOnly && displayError && (
        <span className={`text-xs ${isDeactivated ? 'text-orange-600 dark:text-orange-400' : 'text-red-500'}`}>
          {displayError}
        </span>
      )}
      {!readOnly && isValid === true && !displayError && (
        <span className="text-green-500 text-xs">✓ Disponível</span>
      )}
    </div>
  );
}
