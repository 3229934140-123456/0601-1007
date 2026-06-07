import { cn } from '@/lib/utils';

interface PieChartData {
  label: string;
  value: number;
  color: string;
}

export function PieChart({
  data,
  size = 200,
  thickness = 40,
  showLegend = true,
}: {
  data: PieChartData[];
  size?: number;
  thickness?: number;
  showLegend?: boolean;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const center = size / 2;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  const segments = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const dashLength = (percentage / 100) * circumference;
    const dashOffset = -offset;
    offset += dashLength;

    return (
      <circle
        key={index}
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={item.color}
        strokeWidth={thickness}
        strokeDasharray={`${dashLength} ${circumference - dashLength}`}
        strokeDashoffset={dashOffset}
        className="transition-all duration-700 ease-out"
        style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
      />
    );
  });

  return (
    <div className="flex items-center gap-6">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={thickness}
          />
          {segments}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800">{total.toLocaleString()}</span>
          <span className="text-xs text-slate-500">总量</span>
        </div>
      </div>

      {showLegend && (
        <div className="flex flex-col gap-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-slate-600">{item.label}</span>
              <span className="text-sm font-medium text-slate-800 ml-auto">
                {((item.value / total) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BarChart({
  data,
  height = 200,
  color = '#10b981',
  showValues = true,
}: {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
  showValues?: boolean;
}) {
  const maxValue = Math.max(...data.map((d) => d.value));

  return (
    <div className="w-full">
      <div className="flex items-end justify-around gap-4" style={{ height }}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * 100;
          return (
            <div key={index} className="flex-1 flex flex-col items-center">
              {showValues && (
                <span className="text-xs font-medium text-slate-600 mb-1">
                  {item.value.toLocaleString()}
                </span>
              )}
              <div
                className="w-full rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-700 ease-out hover:from-emerald-500 hover:to-emerald-300"
                style={{
                  height: `${barHeight}%`,
                  minHeight: '4px',
                }}
              />
              <span className="text-xs text-slate-500 mt-2 text-center">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GaugeChart({
  value,
  max = 100,
  label,
  size = 180,
  color = '#10b981',
}: {
  value: number;
  max?: number;
  label?: string;
  size?: number;
  color?: string;
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const radius = size / 2 - 10;
  const strokeWidth = 16;
  const center = size / 2;
  const startAngle = Math.PI;
  const endAngle = 0;
  const angleRange = startAngle - endAngle;

  const valueAngle = startAngle - (percentage / 100) * angleRange;

  const describeArc = (startAngle: number, endAngle: number) => {
    const startX = center + radius * Math.cos(startAngle);
    const startY = center + radius * Math.sin(startAngle);
    const endX = center + radius * Math.cos(endAngle);
    const endY = center + radius * Math.sin(endAngle);
    const largeArcFlag = Math.abs(endAngle - startAngle) > Math.PI ? 1 : 0;

    return `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${endX} ${endY}`;
  };

  return (
    <div className="relative" style={{ width: size, height: size / 2 + 30 }}>
      <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 10}`}>
        <path
          d={describeArc(startAngle, endAngle)}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <path
          d={describeArc(startAngle, valueAngle)}
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute bottom-4 left-0 right-0 text-center">
        <span className="text-3xl font-bold text-slate-800">
          {percentage.toFixed(0)}%
        </span>
        {label && <p className="text-xs text-slate-500 mt-1">{label}</p>}
      </div>
    </div>
  );
}

export function ComparisonBar({
  labels,
  values,
  colors,
  height = 32,
}: {
  labels: string[];
  values: number[];
  colors: string[];
  height?: number;
}) {
  const total = values.reduce((sum, v) => sum + v, 0);

  return (
    <div className="w-full">
      <div
        className="w-full flex rounded-lg overflow-hidden"
        style={{ height }}
      >
        {values.map((value, index) => (
          <div
            key={index}
            className="transition-all duration-500"
            style={{
              width: `${(value / total) * 100}%`,
              backgroundColor: colors[index],
            }}
          />
        ))}
      </div>
      <div className="flex justify-between mt-2">
        {labels.map((label, index) => (
          <div key={index} className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: colors[index] }}
            />
            <span className="text-xs text-slate-600">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
