"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/shared/icon";
import { Input } from "@/components/ui/input";

type AuthInputProps = Omit<ComponentProps<typeof Input>, "label"> & {
  icon?: IconName;
  label: ReactNode;
  labelAction?: ReactNode;
  showPasswordToggle?: boolean;
};

export function AuthInput({
  className = "",
  icon,
  id,
  label,
  labelAction,
  type = "text",
  wrapperClassName = "",
  showPasswordToggle = false,
  ...props
}: AuthInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [passwordVisible, setPasswordVisible] = useState(false);
  const inputType =
    type === "password" && showPasswordToggle && passwordVisible
      ? "text"
      : type;

  return (
    <div className={`grid gap-1.5 ${wrapperClassName}`}>
      <div className="flex items-center justify-between gap-4">
        <label className="text-xs font-medium text-slate-700" htmlFor={inputId}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        {icon ? (
          <Icon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            name={icon}
          />
        ) : null}
        <Input
          {...props}
          className={`border-2 px-4 py-3 ${icon ? "pl-12" : ""} ${showPasswordToggle ? "pr-11" : ""} ${className}`}
          id={inputId}
          type={inputType}
        />
        {showPasswordToggle ? (
          <button
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            onClick={() => setPasswordVisible((visible) => !visible)}
            type="button"
          >
            <Icon
              className="h-4 w-4"
              name={passwordVisible ? "eye-off" : "eye"}
            />
          </button>
        ) : null}
      </div>
    </div>
  );
}
