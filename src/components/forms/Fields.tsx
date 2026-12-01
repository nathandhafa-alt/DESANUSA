import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive";

function Wrap({ label, error, help, required, children, className }: { label?: string | undefined; error?: string | undefined; help?: string | undefined; required?: boolean | undefined; children: ReactNode; className?: string | undefined }) {
  return (
    <label className={cn("block", className)}>
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-foreground">
          {label}
          {required && <span className="text-destructive"> *</span>}
        </span>
      )}
      {children}
      {help && !error && <span className="mt-1 block text-xs text-muted-foreground">{help}</span>}
      {error && <span role="alert" className="mt-1 block text-xs font-medium text-destructive">{error}</span>}
    </label>
  );
}

interface Common {
  label?: string;
  error?: string | undefined;
  help?: string | undefined;
  wrapClassName?: string;
}

export const FormInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & Common>(
  ({ label, error, help, wrapClassName, className, required, ...props }, ref) => (
    <Wrap label={label} error={error} help={help} required={required} className={wrapClassName}>
      <input ref={ref} aria-invalid={!!error} className={cn(control, "h-11", className)} {...props} />
    </Wrap>
  ),
);
FormInput.displayName = "FormInput";

export const FormTextarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & Common>(
  ({ label, error, help, wrapClassName, className, required, rows = 4, ...props }, ref) => (
    <Wrap label={label} error={error} help={help} required={required} className={wrapClassName}>
      <textarea ref={ref} rows={rows} aria-invalid={!!error} className={cn(control, "py-2.5 leading-relaxed", className)} {...props} />
    </Wrap>
  ),
);
FormTextarea.displayName = "FormTextarea";

export interface Option {
  value: string;
  label: string;
}

export const FormSelect = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & Common & { options: (string | Option)[]; placeholder?: string }>(
  ({ label, error, help, wrapClassName, className, required, options, placeholder, ...props }, ref) => (
    <Wrap label={label} error={error} help={help} required={required} className={wrapClassName}>
      <select ref={ref} aria-invalid={!!error} className={cn(control, "h-11 cursor-pointer", className)} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const opt = typeof o === "string" ? { value: o, label: o } : o;
          return <option key={opt.value} value={opt.value}>{opt.label}</option>;
        })}
      </select>
    </Wrap>
  ),
);
FormSelect.displayName = "FormSelect";
