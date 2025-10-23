import React from "react";
import { IMaskInput } from "react-imask";

interface InputPrecoProps {
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
}

export const InputPreco: React.FC<InputPrecoProps> = ({
  value,
  onChange,
  prefix = "R$ ",
  suffix = "",
  placeholder = "R$ 0,00",
}) => {
  return (
    <IMaskInput
      mask={Number}
      radix=","
      scale={2} // 2 casas decimais
      thousandsSeparator="."
      padFractionalZeros={true}
      normalizeZeros={true}
      mapToRadix={["."]} // permite digitar ponto e converter para vírgula
      value={value}
      onAccept={(val: any) => onChange(val)}
      prefix={prefix}
      suffix={suffix}
      className="w-full rounded-lg border border-primary/20 bg-white py-2 px-4 text-sm font-light focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:bg-primary/10 dark:border-white/20"
      placeholder={placeholder}
    />
  );
};
