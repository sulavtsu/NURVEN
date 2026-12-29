"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  showStrength?: boolean;
  onValueChange?: (value: string) => void;
};

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  showStrength = false,
  onValueChange,
}: PasswordFieldProps) {
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(false);
  const checks = [
    value.length >= 8,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ];
  const strength = checks.filter(Boolean).length;
  const strengthLabel = ["Add at least 8 characters", "Weak", "Fair", "Good", "Strong"][strength];

  function updateValue(nextValue: string) {
    setValue(nextValue);
    onValueChange?.(nextValue);
  }

  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          className="field pr-12"
          type={visible ? "text" : "password"}
          name={name}
          autoComplete={autoComplete}
          minLength={8}
          value={value}
          onChange={(event) => updateValue(event.target.value)}
          required
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 grid w-12 place-items-center text-silver/55 transition hover:text-pearl"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      </div>
      {showStrength && (
        <div className="mt-3" aria-live="polite">
          <div className="flex gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className={`h-1 flex-1 transition-colors ${strength >= level ? "bg-signal" : "bg-white/10"}`}
              />
            ))}
          </div>
          <p className="mt-2 text-[11px] text-silver/50">{value ? `Password strength: ${strengthLabel}` : strengthLabel}</p>
        </div>
      )}
    </div>
  );
}
