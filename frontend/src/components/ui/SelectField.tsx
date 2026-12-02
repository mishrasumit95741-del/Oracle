import type { SelectHTMLAttributes } from "react";
import { cn } from "./cn";
import { Select, Label } from "./FormField";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function SelectField({ label, options, id, className, ...rest }: SelectFieldProps) {
  const selectId = id ?? rest.name;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <Label htmlFor={selectId} className="text-sm font-medium text-oracle-text">
          {label}
        </Label>
      ) : null}
      <Select
        id={selectId}
        className={cn(className)}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
