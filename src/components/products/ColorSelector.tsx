"use client";
import { useColors, Cor } from "@/hooks/useColors";
import { useState, useMemo } from "react";

interface ColorSelectorProps {
  value1: string;
  value2?: string;
  onChange1: (hex: string) => void;
  onChange2?: (hex: string) => void;
  onNomeChange?: (nome: string) => void;
  error1?: string;
  error2?: string;
  label1?: string;
  label2?: string;
  showSecondColor?: boolean;
}

export function ColorSelector({ 
  value1, 
  value2 = "", 
  onChange1, 
  onChange2, 
  onNomeChange,
  error1, 
  error2, 
  label1 = "Cor Principal",
  label2 = "Cor Secundária",
  showSecondColor = true
}: ColorSelectorProps) {
  const { cores, isLoading, error } = useColors();
  const [isOpen1, setIsOpen1] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);
  const [filter1, setFilter1] = useState("");
  const [filter2, setFilter2] = useState("");

  const selectedColor1 = cores.find(cor => cor.codigoHex === value1);
  const selectedColor2 = cores.find(cor => cor.codigoHex === value2);

  // Função para gerar nome da cor automaticamente
  const generateNomeCor = (hex1: string, hex2: string) => {
    // Se ainda está carregando as cores, não gerar nome
    if (isLoading || cores.length === 0) {
      return "";
    }
    
    if (!hex1) {
      return "";
    }
    
    const cor1 = cores.find(c => c.codigoHex === hex1);
    if (!cor1) {
      return "";
    }
    
    if (!hex2) {
      return cor1.nome;
    }
    
    const cor2 = cores.find(c => c.codigoHex === hex2);
    if (!cor2) {
      return cor1.nome;
    }
    
    return `${cor1.nome} / ${cor2.nome}`;
  };

  // Atualizar nome quando as cores mudarem
  const handleColor1Change = (hex: string) => {
    onChange1(hex);
    const nome = generateNomeCor(hex, value2);
    onNomeChange?.(nome);
  };

  const handleColor2Change = (hex: string) => {
    onChange2?.(hex);
    const nome = generateNomeCor(value1, hex);
    onNomeChange?.(nome);
  };

  // Filtrar cores baseado no input de busca
  const filteredCores1 = useMemo(() => {
    if (!filter1) return cores;
    return cores.filter(cor => 
      cor.nome.toLowerCase().includes(filter1.toLowerCase())
    );
  }, [cores, filter1]);

  const filteredCores2 = useMemo(() => {
    if (!filter2) return cores;
    return cores.filter(cor => 
      cor.nome.toLowerCase().includes(filter2.toLowerCase())
    );
  }, [cores, filter2]);

  if (error) {
    return (
      <div className="space-y-2">
        <div className="text-red-500 text-sm">Erro ao carregar cores</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Cor Principal */}
      <div className="space-y-2">
        <label className="block text-sm font-light text-primary dark:text-white">
          {label1}
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOpen1(!isOpen1)}
            className={`w-full flex items-center gap-3 rounded-lg border py-2 px-4 text-sm font-light focus:outline-none focus:ring-1 ${
              error1 
                ? "border-red-500 focus:border-red-500 focus:ring-red-500" 
                : "border-primary/20 focus:border-accent focus:ring-accent"
            } bg-white dark:bg-primary/10`}
          >
            <div 
              className="w-6 h-6 rounded-full border-2 border-gray-300 flex-shrink-0"
              style={{ backgroundColor: selectedColor1 ? `#${selectedColor1.codigoHex}` : '#f3f4f6' }}
            />
            <span className="text-primary dark:text-white">
              {selectedColor1 ? selectedColor1.nome : "Selecione uma cor"}
            </span>
            <span className="material-symbols-outlined ml-auto text-primary/50">
              {isOpen1 ? "expand_less" : "expand_more"}
            </span>
          </button>

          {isOpen1 && (
            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-primary border border-primary/20 rounded-lg shadow-lg max-h-60 overflow-hidden">
              {isLoading ? (
                <div className="p-4 text-center text-primary/60">
                  Carregando cores...
                </div>
              ) : (
                <div className="p-3">
                  {/* Input de filtro */}
                  <input
                    type="text"
                    placeholder="Filtrar por nome da cor..."
                    value={filter1}
                    onChange={(e) => setFilter1(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-primary/20 rounded-lg focus:outline-none focus:ring-1 focus:ring-accent dark:bg-primary/10 dark:border-white/20"
                  />
                  
                  {/* Lista de cores */}
                  <div className="mt-2 max-h-40 overflow-y-auto">
                    {filteredCores1.length === 0 ? (
                      <div className="p-3 text-center text-primary/60 text-sm">
                        Nenhuma cor encontrada
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {filteredCores1.map((cor) => (
                          <button
                            key={cor.id}
                            type="button"
                            onClick={() => {
                              handleColor1Change(cor.codigoHex);
                              setIsOpen1(false);
                              setFilter1("");
                            }}
                            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-primary/20 transition-colors text-left"
                          >
                            <div 
                              className="w-6 h-6 rounded-full border-2 border-gray-300 flex-shrink-0"
                              style={{ backgroundColor: `#${cor.codigoHex}` }}
                            />
                            <span className="text-sm text-primary dark:text-white">
                              {cor.nome}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        {error1 && (
          <span className="text-red-500 text-xs">{error1}</span>
        )}
      </div>

      {/* Cor Secundária */}
      {showSecondColor && (
        <div className="space-y-2">
          <label className="block text-sm font-light text-primary dark:text-white">
            {label2} (Opcional)
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsOpen2(!isOpen2)}
              className={`w-full flex items-center gap-3 rounded-lg border py-2 px-4 text-sm font-light focus:outline-none focus:ring-1 ${
                error2 
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500" 
                  : "border-primary/20 focus:border-accent focus:ring-accent"
              } bg-white dark:bg-primary/10`}
            >
              <div 
                className="w-6 h-6 rounded-full border-2 border-gray-300 flex-shrink-0"
                style={{ backgroundColor: selectedColor2 ? `#${selectedColor2.codigoHex}` : '#f3f4f6' }}
              />
              <span className="text-primary dark:text-white">
                {selectedColor2 ? selectedColor2.nome : "Selecione uma cor (opcional)"}
              </span>
              <span className="material-symbols-outlined ml-auto text-primary/50">
                {isOpen2 ? "expand_less" : "expand_more"}
              </span>
            </button>

            {isOpen2 && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-primary border border-primary/20 rounded-lg shadow-lg max-h-60 overflow-hidden">
                {isLoading ? (
                  <div className="p-4 text-center text-primary/60">
                    Carregando cores...
                  </div>
                ) : (
                  <div className="p-3">
                    {/* Input de filtro */}
                    <input
                      type="text"
                      placeholder="Filtrar por nome da cor..."
                      value={filter2}
                      onChange={(e) => setFilter2(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-primary/20 rounded-lg focus:outline-none focus:ring-1 focus:ring-accent dark:bg-primary/10 dark:border-white/20"
                    />
                    
                    {/* Lista de cores */}
                    <div className="mt-2 max-h-40 overflow-y-auto">
                      {filteredCores2.length === 0 ? (
                        <div className="p-3 text-center text-primary/60 text-sm">
                          Nenhuma cor encontrada
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {/* Opção "Nenhuma" */}
                          <button
                            type="button"
                            onClick={() => {
                              handleColor2Change("");
                              setIsOpen2(false);
                              setFilter2("");
                            }}
                            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-primary/20 transition-colors text-left"
                          >
                            <div className="w-6 h-6 rounded-full border-2 border-gray-300 bg-gray-100 flex-shrink-0" />
                            <span className="text-sm text-primary dark:text-white">
                              Nenhuma
                            </span>
                          </button>
                          
                          {filteredCores2.map((cor) => (
                            <button
                              key={cor.id}
                              type="button"
                              onClick={() => {
                                handleColor2Change(cor.codigoHex);
                                setIsOpen2(false);
                                setFilter2("");
                              }}
                              className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-primary/20 transition-colors text-left"
                            >
                              <div 
                                className="w-6 h-6 rounded-full border-2 border-gray-300 flex-shrink-0"
                                style={{ backgroundColor: `#${cor.codigoHex}` }}
                              />
                              <span className="text-sm text-primary dark:text-white">
                                {cor.nome}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {error2 && (
            <span className="text-red-500 text-xs">{error2}</span>
          )}
        </div>
      )}
    </div>
  );
}
