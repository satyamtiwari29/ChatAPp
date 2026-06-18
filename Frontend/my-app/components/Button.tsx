import React from "react";

interface ButtonProps {
  children: React.ReactNode;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}

export default function Button({
  children,
  type = "button",
  onClick,
  className = "",
  disabled = false
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full py-3 rounded-xl
        bg-gradient-to-r from-cyan-500 to-purple-600
        text-white font-semibold text-lg
        hover:scale-[1.02]
        active:scale-[0.98]
        transition-all duration-300
        shadow-lg hover:shadow-cyan-500/30
        ${className}
      `}
    >
      {children}
    </button>
  );
}