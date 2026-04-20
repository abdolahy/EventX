// Labelled input field with optional description and error message.
// Auto-generates IDs and wires aria-describedby so a11y is correct
// without manual plumbing.

import { useId } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { DSInput, type DSInputProps } from "./DSInput";

type DSFormFieldProps = DSInputProps & {
  id?: string;
  label: string;
  description?: string;
  error?: string;
  containerClassName?: string;
  labelClassName?: string;
};

export function DSFormField({
  id,
  label,
  description,
  error,
  required,
  containerClassName,
  labelClassName,
  ...inputProps
}: DSFormFieldProps) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  const messageId = `${inputId}-message`;

  return (
    <div data-slot="ds-form-field" className={cn("grid gap-1.5", containerClassName)}>
      <Label htmlFor={inputId} className={cn("text-sm font-medium", labelClassName)}>
        {label}
        {required ? <span className="ml-1 text-destructive">*</span> : null}
      </Label>

      <DSInput
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={description || error ? messageId : undefined}
        required={required}
        {...inputProps}
      />

      {error ? (
        <p id={messageId} className="text-xs text-destructive">
          {error}
        </p>
      ) : description ? (
        <p id={messageId} className="text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
