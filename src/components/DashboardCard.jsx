export default function DashboardCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'blue',
  badge,
}) {
  const colorStyles = {
    blue: {
      bg: 'bg-blue-50 dark:bg-blue-500/10',
      text: 'text-[#2563EB] dark:text-blue-400',
      ring: 'ring-blue-500/15',
    },
    green: {
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
      text: 'text-[#16A34A] dark:text-emerald-400',
      ring: 'ring-emerald-500/15',
    },
    red: {
      bg: 'bg-red-50 dark:bg-red-500/10',
      text: 'text-[#DC2626] dark:text-red-400',
      ring: 'ring-red-500/15',
    },
    purple: {
      bg: 'bg-violet-50 dark:bg-violet-500/10',
      text: 'text-[#8B5CF6] dark:text-violet-400',
      ring: 'ring-violet-500/15',
    },
  };

  const styles = colorStyles[color] || colorStyles.blue;

  return (
    <div className="card p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] dark:text-white tracking-tight truncate">
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ring-1 ${styles.bg} ${styles.text} ${styles.ring}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || badge) && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 truncate">
            {subtitle}
          </span>
          {badge && (
            <span
              className={`px-2 py-0.5 rounded-full font-semibold shrink-0 ${styles.bg} ${styles.text}`}
            >
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
