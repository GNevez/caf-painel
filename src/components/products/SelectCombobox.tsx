"use client";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface SelectComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: { 
    value: string; 
    label: string;
    image?: string;
    stock?: number;
    product?: any;
  }[];
  placeholder?: string;
  className?: string;
}

export function SelectCombobox({
  value,
  onChange,
  options,
  placeholder,
  className,
}: SelectComboboxProps) {
  const [open, setOpen] = useState(false);

  const selectedOption = options.find(option => option.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen} >
      <PopoverTrigger asChild >
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between rounded-lg border-2 border-accent/30 bg-white py-2 px-4 text-sm font-light focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent hover:bg-accent/10 hover:border-accent/50 transition-all duration-200",
            className
          )}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Imagem do produto selecionado */}
            {selectedOption?.image && (
              <div className="flex-shrink-0 w-8 h-8 rounded-md overflow-hidden bg-gray-100">
                <img
                  src={selectedOption.image}
                  alt={selectedOption.label}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
            
            {/* Texto do produto */}
            <span className="text-primary truncate">
              {selectedOption ? selectedOption.label : placeholder || "Selecione..."}
            </span>
            
            {/* Estoque do produto selecionado */}
            {selectedOption?.stock !== undefined && (
              <span className="text-xs text-primary/60 flex-shrink-0">
                ({selectedOption.stock})
              </span>
            )}
          </div>
          
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 border-2 border-accent/30 rounded-lg bg-white !text-primary" align="start">
        <Command>
          <CommandInput 
            placeholder="Buscar..." 
            className="h-9 border-none focus:ring-0" 
          />
          <CommandList>
            <CommandEmpty>Nenhuma opção encontrada.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  onSelect={() => {
                    onChange(option.value === value ? "" : option.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "cursor-pointer hover:bg-accent/10 transition-colors duration-150 flex items-center gap-3 p-3",
                    value === option.value && "bg-accent/20"
                  )}
                >
                  <Check
                    className={cn(
                      "h-4 w-4 flex-shrink-0",
                      value === option.value ? "opacity-100 text-primary" : "opacity-0"
                    )}
                  />
                  
                  {/* Imagem do produto */}
                  {option.image && (
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={option.image}
                        alt={option.label}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  
                  {/* Informações do produto */}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-primary truncate">
                      {option.label}
                    </div>
                    {option.stock !== undefined && (
                      <div className="text-xs text-primary/60 mt-1">
                        Estoque: {option.stock} unidades
                      </div>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}