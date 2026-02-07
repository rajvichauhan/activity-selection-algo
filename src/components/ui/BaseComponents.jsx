import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Button = ({ children, onClick, variant = 'primary', className, disabled, ...props }) => {
    const baseStyles = "px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
        primary: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:-translate-y-0.5",
        secondary: "bg-surface border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white hover:border-slate-600",
        danger: "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40 hover:-translate-y-0.5",
        ghost: "text-slate-400 hover:text-white hover:bg-white/5",
    };

    return (
        <button
            onClick={onClick}
            className={twMerge(baseStyles, variants[variant], className)}
            disabled={disabled}
            {...props}
        >
            {children}
        </button>
    );
};

export const Input = ({ label, ...props }) => {
    return (
        <div className="flex flex-col gap-1.5 w-full">
            {label && <label className="text-xs font-medium text-slate-400 uppercase tracking-wider ml-1">{label}</label>}
            <input
                className="w-full bg-surface/50 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                {...props}
            />
        </div>
    );
};
