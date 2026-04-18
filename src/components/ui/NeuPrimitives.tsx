import React from "react";
import { motion, HTMLMotionProps } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NeuButtonProps extends HTMLMotionProps<"button"> {
  active?: boolean;
}

export function NeuButton({ className, active, children, ...props }: NeuButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(0, 255, 255, 0.2)" }}
      className={cn(
        "px-6 py-2 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all duration-300",
        "flex items-center justify-center gap-2 glass-card",
        active ? "bg-white/10 text-[var(--accent-cyan)] border-[var(--accent-cyan)]" : "hover:border-white/30",
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function NeuCard({ className, children, inset, ...props }: { 
  className?: string; 
  children: React.ReactNode; 
  inset?: boolean;
  [key: string]: any;
}) {
  return (
    <div 
      className={cn(
        "p-6 rounded-3xl",
        inset ? "glass-inset" : "glass-card",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
