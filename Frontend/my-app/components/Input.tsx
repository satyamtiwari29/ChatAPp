"use client";

import React from "react";

type InputProps = {
  label?: string;
  type?: string;
  placeholder?: string;
  value?: string;
  name?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
};

export default function Input({
  label,
  type = "text",
  placeholder,
  value,
  name,
  onChange,
  className = "",
  onKeyDown
}: InputProps) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm text-slate-300">{label}</label>
      )}

      <input
        type={type}
        placeholder={placeholder}
        value={value}
        name={name}
        onChange={onChange}
        onKeyDown={onKeyDown}
        className={`w-full bg-white/5 border border-white/10 outline-none rounded-xl px-4 py-3 text-white placeholder:text-slate-500 transition-all duration-300 focus:border-cyan-400 focus:shadow-[0_0_20px_rgba(34,211,238,0.3)] ${className}`}
      />
    </div>
  );
}