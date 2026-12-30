'use client';

import React, { useRef } from 'react';

export function OtpInput({
  value,
  onChange,
  length = 6,
  tone = 'light',
  disabled = false,
}: {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  tone?: 'light' | 'dark';
  disabled?: boolean;
}) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');

  function updateAt(idx: number, char: string) {
    const arr = Array.from({ length }, (_, i) => value[i] ?? '');
    arr[idx] = char;
    onChange(arr.join('').replace(/\D/g, '').slice(0, length));
  }

  function handleChange(idx: number, e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) {
      updateAt(idx, '');
      return;
    }
    if (raw.length > 1) {
      const next = (value.slice(0, idx) + raw).slice(0, length);
      onChange(next);
      const focusIdx = Math.min(next.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }
    updateAt(idx, raw);
    if (idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  }

  function handleKeyDown(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      e.preventDefault();
      updateAt(idx - 1, '');
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      e.preventDefault();
      inputsRef.current[idx + 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    inputsRef.current[Math.min(pasted.length, length - 1)]?.focus();
  }

  const boxClass =
    tone === 'dark'
      ? 'w-11 h-12 sm:w-12 sm:h-12 text-center text-lg font-mono font-bold rounded-xl border border-border bg-canvas text-ink focus:outline-none focus:border-marigold focus:ring-2 focus:ring-marigold/25 transition-all disabled:opacity-50'
      : 'w-11 h-12 sm:w-12 sm:h-12 text-center text-lg font-mono font-bold rounded-xl border border-border bg-sand/50 text-ink focus:bg-surface focus:outline-none focus:border-marigold focus:ring-2 focus:ring-marigold/20 transition-all disabled:opacity-50';

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-2.5" role="group" aria-label="One-time password digits">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          aria-label={`OTP digit ${idx + 1}`}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(idx, e)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.currentTarget.select()}
          className={boxClass}
        />
      ))}
    </div>
  );
}
