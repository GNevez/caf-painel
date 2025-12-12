"use client";

import { useState } from "react";
import { PostagensTab } from "@/components/correios/PostagensTab";
import { PrePostagemTab } from "@/components/correios/PrePostagemTab";
import { RastreamentoTab } from "@/components/correios/RastreamentoTab";
import { SuspenderEntregaTab } from "@/components/correios/SuspenderEntregaTab";
import { RotulosTab } from "@/components/correios/RotulosTab";
import { Toast } from "@/components/ui/Toast";
import { Package, Send, Search, Ban, FileText } from "lucide-react";

type TabType = "postagens" | "pre-postagem" | "rotulos" | "rastreamento" | "suspender";

const CorreiosPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>("postagens");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
    isVisible: boolean;
  }>({
    message: "",
    type: "success",
    isVisible: false,
  });

  const showToast = (message: string, type: "success" | "error" | "info") => {
    setToast({ message, type, isVisible: true });
  };

  const hideToast = () => {
    setToast((prev) => ({ ...prev, isVisible: false }));
  };

  const tabs = [
    { id: "postagens" as TabType, label: "Postagens", icon: Package },
    { id: "pre-postagem" as TabType, label: "Pré-Postagem", icon: Send },
    { id: "rotulos" as TabType, label: "Rótulos (API)", icon: FileText },
    { id: "rastreamento" as TabType, label: "Rastreamento", icon: Search },
    { id: "suspender" as TabType, label: "Suspender Entrega", icon: Ban },
  ];

  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-primary dark:text-white">
            Gerenciamento de Correios
          </h2>
          <p className="text-primary/60 dark:text-secondary/60 mt-1">
            Gerencie postagens, rastreamentos e entregas
          </p>
        </div>
      </header>

      {/* Abas */}
      <div className="mb-6 border-b border-primary/10 dark:border-secondary/10">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-accent text-accent"
                    : "border-transparent text-primary/60 dark:text-secondary/60 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Conteúdo das Abas */}
      <div className="min-h-[400px]">
        {activeTab === "postagens" && <PostagensTab showToast={showToast} />}
        {activeTab === "pre-postagem" && <PrePostagemTab showToast={showToast} />}
        {activeTab === "rotulos" && <RotulosTab showToast={showToast} />}
        {activeTab === "rastreamento" && <RastreamentoTab showToast={showToast} />}
        {activeTab === "suspender" && <SuspenderEntregaTab showToast={showToast} />}
      </div>

      {/* Toast de notificação */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </>
  );
};

export default CorreiosPage;
