import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = 'primary' }) => {
    const colorClasses = {
        primary: 'text-primary bg-primary/10',
        secondary: 'text-secondary bg-secondary/10',
        accent: 'text-accent bg-accent/10',
        success: 'text-success bg-success/10',
        error: 'text-error bg-error/10',
    };

    return (
        <div className="card hover:border-primary/20 transition-all duration-300">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm text-text-secondary font-medium mb-1">{title}</p>
                    <h3 className="text-2xl font-bold text-text-primary">{value}</h3>

                    {trend && (
                        <div className="flex items-center gap-1 mt-2">
                            {trend === 'up' ? (
                                <span className="flex items-center text-xs font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full">
                                    <ArrowUpRight size={14} className="mr-0.5" /> {trendValue}
                                </span>
                            ) : (
                                <span className="flex items-center text-xs font-semibold text-error bg-error/10 px-2 py-0.5 rounded-full">
                                    <ArrowDownRight size={14} className="mr-0.5" /> {trendValue}
                                </span>
                            )}
                            <span className="text-[10px] text-text-secondary">vs last month</span>
                        </div>
                    )}
                </div>

                <div className={`p-3 rounded-xl ${colorClasses[color] || colorClasses.primary}`}>
                    <Icon size={24} />
                </div>
            </div>
        </div>
    );
};

export const Card = ({ children, title, className = '' }) => (
    <div className={`card ${className}`}>
        {title && <h3 className="text-lg font-bold mb-4 border-b border-slate-50 pb-2">{title}</h3>}
        {children}
    </div>
);

export const Badge = ({ children, variant = 'default' }) => {
    const variants = {
        default: 'bg-slate-100 text-slate-600',
        primary: 'bg-primary/10 text-primary',
        success: 'bg-success/10 text-success border border-success/20',
        warning: 'bg-accent/10 text-accent border border-accent/20',
        error: 'bg-error/10 text-error border border-error/20',
    };

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${variants[variant] || variants.default}`}>
            {children}
        </span>
    );
};

export const Button = ({ children, variant = 'primary', className = '', isLoading = false, ...props }) => {
    const variants = {
        primary: 'btn-primary',
        secondary: 'bg-secondary text-white hover:bg-secondary-dark px-4 py-2 rounded-lg transition-colors',
        outline: 'btn-outline',
        ghost: 'hover:bg-slate-100 text-slate-600 px-4 py-2 rounded-lg transition-colors',
        danger: 'bg-error text-white hover:bg-red-600 px-4 py-2 rounded-lg transition-colors',
    };

    return (
        <button
            className={`${variants[variant] || variants.primary} ${className} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''} flex items-center justify-center gap-2`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading && (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            )}
            {children}
        </button>
    );
};
