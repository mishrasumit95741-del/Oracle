import type { InputHTMLAttributes } from "react";
import { cn } from "./cn";
import { Input, Label } from "./FormField";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | null;
}

export function TextField({ label, error, id, className, ...rest }: TextFieldProps) {
  const inputId = id ?? rest.name;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <Label htmlFor={inputId} className="text-sm font-medium text-oracle-text">
          {label}
        </Label>
      ) : null}
      <Input
        id={inputId}
        className={cn("pl-10", className)}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-oracle-danger flex items-center gap-1" role="alert" aria-live="polite">
          {error}
        </p>
      ) : null}
    </div>
  );
}
