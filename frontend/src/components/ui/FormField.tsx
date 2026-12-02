import type { ReactNode } from "react";
import { cn } from "./cn";

interface LabelProps {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
  required?: boolean;
}

export function Label({
  htmlFor,
  children,
  className,
  required = false,
}: LabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "text-sm font-medium text-oracle-text peer/label",
        required && "after:content-['*'] after:ml-0.5 after:text-oracle-danger",
        className
      )}
    >
      {children}
    </label>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-oracle-border bg-oracle-panel px-3 py-2 text-sm text-oracle-text placeholder-oracle-muted/60 transition-colors focus:outline-none focus:ring-1 focus:ring-oracle-primary disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "flex w-full min-h-[80px] rounded-md border border-oracle-border bg-oracle-panel px-3 py-2 text-sm text-oracle-text placeholder-oracle-muted/60 transition-colors focus:outline-none focus:ring-1 focus:ring-oracle-primary disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        "flex h-10 w-full rounded-md border border-oracle-border bg-oracle-panel px-3 py-2 text-sm text-oracle-text transition-colors focus:outline-none focus:ring-1 focus:ring-oracle-primary disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  children,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children}
      {hint ? (
        <p className="text-xs text-oracle-muted">{hint}</p>
      ) : null}
      {error ? (
        <p className="text-xs text-oracle-danger flex items-center gap-1">
          <span role="alert" aria-live="polite">
            {error}
          </span>
        </p>
      ) : null}
    </div>
  );
}
