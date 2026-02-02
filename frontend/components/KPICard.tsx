import { LucideIcon } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface KPICardProps {
    title: string;
    value: string | number;
    unit?: string;
    icon: LucideIcon;
    trend?: number;
    trendLabel?: string;
    className?: string;
    color?: 'green' | 'blue' | 'orange';
    delay?: number;
}

export function KPICard({ title, value, unit, icon: Icon, trend, trendLabel, className, color = 'green', delay = 0 }: KPICardProps) {
    const colorStyles = {
        green: "text-emerald-700 bg-emerald-50",
        blue: "text-sky-700 bg-sky-50",
        orange: "text-orange-700 bg-orange-50",
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
            className={cn("eco-card p-6 relative overflow-hidden group hover:bg-white", className)}
        >
            <div className="flex justify-between items-start mb-4">
                <div className={cn("p-3 rounded-2xl transition-transform group-hover:scale-110 duration-300", colorStyles[color])}>
                    <Icon className="w-6 h-6" />
                </div>
                {trend !== undefined && (
                    <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-semibold",
                        trend > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    )}>
                        {trend > 0 ? '+' : ''}{trend}%
                    </span>
                )}
            </div>

            <div>
                <h3 className="text-slate-500 font-medium text-sm mb-1">{title}</h3>
                <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-slate-800 font-serif tracking-tight">{value}</span>
                    {unit && <span className="text-sm font-medium text-slate-400">{unit}</span>}
                </div>
                {trendLabel && (
                    <p className="text-xs text-slate-400 mt-2">{trendLabel}</p>
                )}
            </div>
        </motion.div>
    );
}
