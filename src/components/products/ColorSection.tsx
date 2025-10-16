"use client";
import { ColorSelector } from "./ColorSelector";
import { ImageInput } from "./ImageInput";
import { Button } from "@/components/ui/button";

interface ColorSectionProps {
  index: number;
  data: any;
  onChange: (field: string, value: any) => void;
  onRemove: () => void;
  showRemove?: boolean;
  errors?: any;
}


export function ColorSection({
  index,
  data,
  onChange,
  onRemove,
  showRemove = true,
  errors,
}: ColorSectionProps) {
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-primary/20 pt-4 first:pt-0 first:border-t-0 dark:border-white/20">
      <div className="flex items-center gap-4">
        <div className="flex-grow space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ColorSelector
              value1={data.hex1 || ""}
              value2={data.hex2 || ""}
              onChange1={(hex) => onChange("hex1", hex)}
              onChange2={(hex) => onChange("hex2", hex)}
              onNomeChange={(nome) => onChange("nome", nome)}
              error1={errors?.hex1?.message}
              error2={errors?.hex2?.message}
            />
            <div>
              <label className="block text-sm font-light mb-1 text-primary dark:text-white">
                Estoque
              </label>
              <input
                className="w-full rounded-lg border border-primary/20 bg-white py-2 px-4 text-sm font-light focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:bg-primary/10 dark:border-white/20"
                type="number"
                min="0"
                value={data.estoque || ""}
                onChange={(e) => onChange("estoque", e.target.value)}
                placeholder="Quantidade em estoque"
              />
              {errors?.estoque && <span className="text-red-500 text-xs">{errors.estoque.message}</span>}
            </div>
          </div>
        </div>
        {showRemove && (
          <div className="flex-shrink-0 self-end pb-1">
            <button
              onClick={onRemove}
              className="p-2 text-primary/50 cursor-pointer hover:text-red-500 dark:text-white/50 dark:hover:text-red-500"
              type="button"
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
          </div>
        )}
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-light mb-2 text-primary dark:text-white">
          Imagens para esta combinação de cores (5 campos)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {data.imagens.map((img: any, i: number) => (
            <div key={i} className="space-y-1 relative">
              <ImageInput
                label={`${i + 1}`}
                onChangeFile={(file) =>
                  onChange(
                    "imagens",
                    data.imagens.map((imgItem: any, idx: number) =>
                      idx === i ? { file } : imgItem
                    )
                  )
                }
                showRemoveButton={true}
              />
              {errors?.imagens?.[i] && <span className="text-red-500 text-xs">{errors.imagens[i].message}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}