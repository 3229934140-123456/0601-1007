import { Sidebar } from './Sidebar';
import { useGameStore } from '@/store/gameStore';
import { cn } from '@/lib/utils';

interface GameLayoutProps {
  children: React.ReactNode;
}

export function GameLayout({ children }: GameLayoutProps) {
  const { isGameStarted } = useGameStore();

  if (!isGameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900">
        {children}
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-6 min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  color = 'emerald',
  className,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';
  className?: string;
}) {
  const colorClasses = {
    emerald: 'from-emerald-500 to-teal-600 text-emerald-600',
    amber: 'from-amber-500 to-orange-600 text-amber-600',
    rose: 'from-rose-500 to-red-600 text-rose-600',
    sky: 'from-sky-500 to-blue-600 text-sky-600',
    violet: 'from-violet-500 to-purple-600 text-violet-600',
  };

  return (
    <div className={cn('bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow', className)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-slate-500 text-sm font-medium">{title}</p>
        </div>
        {icon && (
          <div className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br text-white shadow-lg',
            colorClasses[color].split(' ').slice(0, 2).join(' ')
          )}>
            {icon}
          </div>
        )}
      </div>
      
      <div className="mb-1">
        <span className={cn('text-3xl font-bold font-mono', colorClasses[color].split(' ')[2])}>
          {value}
        </span>
      </div>
      
      {(subtitle || trend) && (
        <div className="flex items-center gap-2">
          {trend && (
            <span className={cn(
              'text-xs font-medium px-2 py-0.5 rounded-full',
              trend === 'up' && 'text-emerald-700 bg-emerald-100',
              trend === 'down' && 'text-rose-700 bg-rose-100',
              trend === 'neutral' && 'text-slate-600 bg-slate-100'
            )}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendValue}
            </span>
          )}
          {subtitle && (
            <span className="text-xs text-slate-400">{subtitle}</span>
          )}
        </div>
      )}
    </div>
  );
}

export function Card({
  children,
  className,
  title,
  subtitle,
  icon,
  actions,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className={cn('bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden', className)}>
      {(title || icon || actions) && (
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {icon && <span className="text-2xl">{icon}</span>}
            <div>
              {title && <h3 className="font-semibold text-slate-800">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled,
  className,
  icon,
}: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}) {
  const variants = {
    primary: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40',
    secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
    outline: 'border-2 border-slate-200 text-slate-700 hover:border-emerald-500 hover:text-emerald-600 bg-white',
    ghost: 'text-slate-600 hover:bg-slate-100',
    danger: 'bg-gradient-to-r from-rose-500 to-red-600 text-white hover:from-rose-600 hover:to-red-700',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-7 py-3.5 text-lg',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2',
        'disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = 'emerald',
  showLabel = false,
  size = 'md',
}: {
  value: number;
  max?: number;
  color?: 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  const colors = {
    emerald: 'from-emerald-400 to-teal-500',
    amber: 'from-amber-400 to-orange-500',
    rose: 'from-rose-400 to-red-500',
    sky: 'from-sky-400 to-blue-500',
    violet: 'from-violet-400 to-purple-500',
  };

  const heights = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  return (
    <div className="w-full">
      <div className={cn('w-full bg-slate-200 rounded-full overflow-hidden', heights[size])}>
        <div
          className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-500', colors[color])}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1 text-xs text-slate-500">
          <span>{value.toLocaleString()}</span>
          <span>{percentage.toFixed(1)}%</span>
        </div>
      )}
    </div>
  );
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
}: {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
}) {
  const variants = {
    default: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-rose-100 text-rose-700',
    info: 'bg-sky-100 text-sky-700',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return (
    <span className={cn(
      'inline-flex items-center font-medium rounded-full',
      variants[variant],
      sizes[size]
    )}>
      {children}
    </span>
  );
}
