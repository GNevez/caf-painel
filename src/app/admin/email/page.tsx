"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useEmailMarketing } from "@/hooks/useEmailMarketing";
import {
  EmailMarketingDto,
  SegmentoCliente,
  SegmentoLabels,
  SegmentoIcons,
} from "@/interfaces/emailMarketing";

// Componente de Editor de Texto Rico
const RichTextEditor = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (editorRef.current && isClient && !editorRef.current.innerHTML && value) {
      editorRef.current.innerHTML = value;
    }
  }, [isClient, value]);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const execCommand = (command: string, val: string | undefined = undefined) => {
    document.execCommand(command, false, val);
    editorRef.current?.focus();
    handleInput();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "b" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      execCommand("bold");
    }
    if (e.key === "i" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      execCommand("italic");
    }
    if (e.key === "u" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      execCommand("underline");
    }
  };

  // Limpar editor quando value for vazio
  useEffect(() => {
    if (editorRef.current && value === "" && editorRef.current.innerHTML !== "") {
      editorRef.current.innerHTML = "";
    }
  }, [value]);

  if (!isClient) {
    return (
      <div className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary min-h-[200px] p-4">
        Carregando editor...
      </div>
    );
  }

  return (
    <div className="border border-primary/10 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 bg-primary/5 dark:bg-secondary/5 border-b border-primary/10">
        <button
          type="button"
          onClick={() => execCommand("bold")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Negrito (Ctrl+B)"
        >
          <span className="material-symbols-outlined text-lg">format_bold</span>
        </button>
        <button
          type="button"
          onClick={() => execCommand("italic")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Itálico (Ctrl+I)"
        >
          <span className="material-symbols-outlined text-lg">format_italic</span>
        </button>
        <button
          type="button"
          onClick={() => execCommand("underline")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Sublinhado (Ctrl+U)"
        >
          <span className="material-symbols-outlined text-lg">format_underlined</span>
        </button>
        <div className="w-px h-6 bg-primary/10 dark:bg-secondary/10 mx-1 self-center"></div>
        <button
          type="button"
          onClick={() => execCommand("justifyLeft")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Alinhar à esquerda"
        >
          <span className="material-symbols-outlined text-lg">format_align_left</span>
        </button>
        <button
          type="button"
          onClick={() => execCommand("justifyCenter")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Centralizar"
        >
          <span className="material-symbols-outlined text-lg">format_align_center</span>
        </button>
        <button
          type="button"
          onClick={() => execCommand("justifyRight")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Alinhar à direita"
        >
          <span className="material-symbols-outlined text-lg">format_align_right</span>
        </button>
        <div className="w-px h-6 bg-primary/10 dark:bg-secondary/10 mx-1 self-center"></div>
        <button
          type="button"
          onClick={() => execCommand("insertUnorderedList")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Lista com marcadores"
        >
          <span className="material-symbols-outlined text-lg">format_list_bulleted</span>
        </button>
        <button
          type="button"
          onClick={() => execCommand("insertOrderedList")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Lista numerada"
        >
          <span className="material-symbols-outlined text-lg">format_list_numbered</span>
        </button>
        <div className="w-px h-6 bg-primary/10 dark:bg-secondary/10 mx-1 self-center"></div>
        <button
          type="button"
          onClick={() => {
            const url = prompt("Digite a URL do link:");
            if (url) execCommand("createLink", url);
          }}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Inserir link"
        >
          <span className="material-symbols-outlined text-lg">link</span>
        </button>
        <button
          type="button"
          onClick={() => execCommand("removeFormat")}
          className="p-2 rounded hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
          title="Remover formatação"
        >
          <span className="material-symbols-outlined text-lg">format_clear</span>
        </button>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        className="min-h-[200px] p-4 bg-white dark:bg-primary text-primary dark:text-secondary focus:outline-none"
        style={{ minHeight: "200px" }}
        suppressContentEditableWarning
      />
    </div>
  );
};

const stripHtml = (html: string) => {
  if (typeof window === "undefined") return html;
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

const EmailMarketingPage = () => {
  const [titulo, setTitulo] = useState("");
  const [corpo, setCorpo] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [bannerLink, setBannerLink] = useState("");
  const [segmento, setSegmento] = useState<number>(0);
  const [showPreview, setShowPreview] = useState(false);

  const {
    isLoadingCounts,
    isLoadingPreview,
    isSending,
    previewHtml,
    result,
    error,
    getSegmentoCount,
    generatePreview,
    sendCampaign,
    clearState,
  } = useEmailMarketing();

  const handlePreview = async () => {
    if (!titulo.trim() || !stripHtml(corpo).trim()) {
      return;
    }

    const dto: EmailMarketingDto = {
      titulo,
      corpo,
      bannerUrl,
      bannerLink,
      segmento,
    };

    const success = await generatePreview(dto);
    if (success) {
      setShowPreview(true);
    }
  };

  const handleSend = async () => {
    if (!titulo.trim() || !stripHtml(corpo).trim()) {
      return;
    }

    const confirmMessage = `Tem certeza que deseja enviar este email para ${getSegmentoCount(
      segmento
    )} destinatários (${SegmentoLabels[segmento as SegmentoCliente]})?`;

    if (!confirm(confirmMessage)) {
      return;
    }

    const dto: EmailMarketingDto = {
      titulo,
      corpo,
      bannerUrl,
      bannerLink,
      segmento,
    };

    await sendCampaign(dto);
  };

  const handleClear = () => {
    setTitulo("");
    setCorpo("");
    setBannerUrl("");
    setBannerLink("");
    setSegmento(0);
    setShowPreview(false);
    clearState();
  };

  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h2 className="text-3xl font-bold">Email</h2>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulário */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-primary rounded-xl border border-primary/10 dark:border-secondary/10 p-6">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-accent">mail</span>
              Criar Campanha
            </h3>

            {/* Segmento */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                Destinatários
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[0, 1, 2].map((seg) => (
                  <button
                    key={seg}
                    onClick={() => setSegmento(seg)}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      segmento === seg
                        ? "border-accent bg-accent/10"
                        : "border-primary/10 dark:border-secondary/10 hover:border-accent/50"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`material-symbols-outlined text-xl ${
                          segmento === seg ? "text-accent" : "text-primary/50 dark:text-secondary/50"
                        }`}
                      >
                        {SegmentoIcons[seg as SegmentoCliente]}
                      </span>
                      <span className="font-medium text-sm">
                        {SegmentoLabels[seg as SegmentoCliente]}
                      </span>
                    </div>
                    <div className="text-2xl font-bold text-accent">
                      {isLoadingCounts ? (
                        <div className="animate-pulse bg-primary/10 dark:bg-secondary/10 h-8 w-16 rounded"></div>
                      ) : (
                        getSegmentoCount(seg)
                      )}
                    </div>
                    <div className="text-xs text-primary/50 dark:text-secondary/50">
                      destinatários
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Título */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Título do Email *
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-3 px-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                placeholder="Ex: Novidades da Chase a Flare!"
              />
            </div>

            {/* Corpo - Editor Rico */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Corpo do Email *
              </label>
              <RichTextEditor value={corpo} onChange={setCorpo} />
              <p className="text-xs text-primary/50 dark:text-secondary/50 mt-1">
                Use a barra de ferramentas para formatar o texto (negrito, itálico, listas, links, etc.)
              </p>
            </div>

            {/* Banner */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  URL da Imagem do Banner
                  <span className="text-primary/50 dark:text-secondary/50 font-normal ml-1">
                    (opcional)
                  </span>
                </label>
                <input
                  type="text"
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-3 px-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Link do Banner
                  <span className="text-primary/50 dark:text-secondary/50 font-normal ml-1">
                    (opcional)
                  </span>
                </label>
                <input
                  type="text"
                  value={bannerLink}
                  onChange={(e) => setBannerLink(e.target.value)}
                  className="w-full rounded-lg border border-primary/10 bg-white dark:bg-primary py-3 px-4 text-sm text-primary dark:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  placeholder="https://..."
                />
              </div>
            </div>

            {/* Erro */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <span className="material-symbols-outlined">error</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            {/* Resultado */}
            {result && (
              <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-2">
                  <span className="material-symbols-outlined">check_circle</span>
                  <span className="font-medium">Campanha enviada!</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div className="text-center p-3 bg-white dark:bg-primary rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {result.totalEnviados}
                    </div>
                    <div className="text-xs text-primary/50 dark:text-secondary/50">
                      Emails enviados
                    </div>
                  </div>
                  <div className="text-center p-3 bg-white dark:bg-primary rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {result.totalFalhas}
                    </div>
                    <div className="text-xs text-primary/50 dark:text-secondary/50">
                      Falhas
                    </div>
                  </div>
                </div>
                {result.erros.length > 0 && (
                  <div className="mt-3">
                    <details className="text-sm">
                      <summary className="cursor-pointer text-red-600 dark:text-red-400">
                        Ver erros ({result.erros.length})
                      </summary>
                      <ul className="mt-2 text-xs text-primary/70 dark:text-secondary/70 max-h-32 overflow-y-auto">
                        {result.erros.map((err, i) => (
                          <li key={i} className="py-1 border-b border-primary/10">
                            {err}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>
                )}
              </div>
            )}

            {/* Botões */}
            <div className="flex gap-3">
              <button
                onClick={handlePreview}
                disabled={isLoadingPreview || isSending}
                className="flex items-center gap-2 cursor-pointer rounded-lg bg-primary/10 dark:bg-secondary/10 px-6 py-3 font-medium text-primary dark:text-secondary hover:bg-primary/20 dark:hover:bg-secondary/20 disabled:opacity-50"
              >
                {isLoadingPreview ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary dark:border-secondary"></div>
                ) : (
                  <span className="material-symbols-outlined">visibility</span>
                )}
                Visualizar
              </button>
              <button
                onClick={handleSend}
                disabled={isLoadingPreview || isSending || !titulo.trim() || !stripHtml(corpo).trim()}
                className="flex items-center gap-2 cursor-pointer rounded-lg bg-accent px-6 py-3 font-medium text-primary hover:bg-accent/90 disabled:opacity-50"
              >
                {isSending ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                ) : (
                  <span className="material-symbols-outlined">send</span>
                )}
                {isSending ? "Enviando..." : "Enviar Campanha"}
              </button>
              <button
                onClick={handleClear}
                disabled={isLoadingPreview || isSending}
                className="flex items-center gap-2 cursor-pointer rounded-lg border border-primary/10 dark:border-secondary/10 px-6 py-3 font-medium text-primary/60 dark:text-secondary/60 hover:bg-primary/5 dark:hover:bg-secondary/5 disabled:opacity-50"
              >
                <span className="material-symbols-outlined">refresh</span>
                Limpar
              </button>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-primary rounded-xl border border-primary/10 dark:border-secondary/10 p-6 sticky top-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-accent">
                preview
              </span>
              Preview
            </h3>

            {showPreview && previewHtml ? (
              <div className="border border-primary/10 dark:border-secondary/10 rounded-lg overflow-hidden">
                <div className="bg-primary/5 dark:bg-secondary/5 px-4 py-2 border-b border-primary/10 dark:border-secondary/10">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  </div>
                </div>
                <div className="max-h-[600px] overflow-y-auto">
                  <iframe
                    srcDoc={previewHtml}
                    title="Email Preview"
                    className="w-full h-[500px] border-0"
                  />
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-primary/10 dark:border-secondary/10 rounded-lg p-8 text-center">
                <span className="material-symbols-outlined text-4xl text-primary/30 dark:text-secondary/30 mb-2 block">
                  mail
                </span>
                <p className="text-sm text-primary/50 dark:text-secondary/50">
                  Preencha os campos e clique em "Visualizar" para ver o preview
                  do email
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Preview Fullscreen */}
      {showPreview && previewHtml && (
        <div className="fixed inset-0 z-50 hidden">
          {/* Modal code here if needed */}
        </div>
      )}
    </>
  );
};

export default EmailMarketingPage;
