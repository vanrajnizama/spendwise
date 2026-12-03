import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  autoComplete?: string;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  id = 'login-password',
  label = 'Password',
  value,
  onChange,
  onBlur,
  placeholder = 'Enter your password',
  error,
  disabled = false,
  autoComplete = 'current-password',
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>

      <div className="relative">
        <Lock
          aria-hidden="true"
          className="w-[17px] h-[17px] text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
        />

        <input
          id={id}
          name="password"
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full pl-11 pr-12 py-3.5 rounded-full bg-white/95 text-sm text-[#142B36] placeholder-[#94A3B8] border shadow-[0_2px_10px_-4px_rgba(20,43,54,0.08)] transition-all duration-200 focus:outline-none focus:ring-4 disabled:opacity-60 disabled:cursor-not-allowed ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
              : 'border-[#DCE8E1] hover:border-[#BDD6C9] focus:border-[#16A878] focus:ring-[#16A878]/15'
          }`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#64748B] hover:text-[#142B36] hover:bg-[#EDF6F1] transition-colors focus:outline-none focus:ring-2 focus:ring-[#16A878]/40"
        >
          {visible ? <Eye className="w-[17px] h-[17px]" /> : <EyeOff className="w-[17px] h-[17px]" />}
        </button>
      </div>

      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-rose-600 pl-4">
          {error}
        </p>
      )}
    </div>
  );
};
