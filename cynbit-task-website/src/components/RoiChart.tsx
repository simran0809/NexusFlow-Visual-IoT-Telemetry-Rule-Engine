import { Currency } from '../data/cynbitData';
import { MonthlyProjectionPoint, formatMoney } from '../utils/estimator';

interface RoiChartProps {
  projection: MonthlyProjectionPoint[];
  currency: Currency;
  paybackMonths: number | null;
}

export function RoiChart({ projection, currency, paybackMonths }: RoiChartProps) {
  const width = 440;
  const height = 190;
  const pad = { top: 18, right: 16, bottom: 30, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxY = Math.max(
    ...projection.map((p) => Math.max(p.investment, p.cumulativeSavings)),
    1,
  ) * 1.12;

  const x = (month: number) => pad.left + (month / 12) * plotW;
  const y = (val: number) => pad.top + plotH - (val / maxY) * plotH;

  const savingsLine = projection
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${x(p.month).toFixed(1)} ${y(p.cumulativeSavings).toFixed(1)}`)
    .join(' ');

  const areaPath = `${savingsLine} L ${x(12).toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${x(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  const investmentY = y(projection[0].investment);
  const yTicks = [0, maxY * 0.5, maxY];

  const breakEvenMonth =
    paybackMonths !== null && paybackMonths > 0 && paybackMonths <= 12
      ? paybackMonths
      : null;

  return (
    <div className="rounded-2xl border border-outline-variant/40 bg-surface p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
          12-Month Break-Even Projection
        </p>
        <div className="flex items-center gap-3 text-xs font-medium text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            Savings
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-secondary" aria-hidden="true" />
            Investment
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`12-month projection chart showing cumulative savings reaching ${formatMoney(
          projection[12].cumulativeSavings,
          currency,
        )} against an estimated investment of ${formatMoney(projection[0].investment, currency)}.`}
      >
        <defs>
          <linearGradient id="cynbitSavingsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#006067" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#006067" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="#bdc9ca"
              strokeOpacity="0.45"
              strokeDasharray={idx === 0 ? undefined : '4 4'}
            />
            <text
              x={pad.left - 8}
              y={y(tick) + 4}
              textAnchor="end"
              fontSize="10"
              fill="#3e494a"
              fontWeight="600"
            >
              {formatMoney(tick, currency, true)}
            </text>
          </g>
        ))}

        {[0, 3, 6, 9, 12].map((m) => (
          <text
            key={m}
            x={x(m)}
            y={height - 10}
            textAnchor="middle"
            fontSize="10"
            fill="#3e494a"
            fontWeight="600"
          >
            M{m}
          </text>
        ))}

        <path d={areaPath} fill="url(#cynbitSavingsGrad)" />
        <path
          d={savingsLine}
          fill="none"
          stroke="#006067"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <line
          x1={pad.left}
          x2={width - pad.right}
          y1={investmentY}
          y2={investmentY}
          stroke="#12629d"
          strokeWidth="2"
          strokeDasharray="6 4"
        />

        {breakEvenMonth !== null && (
          <g>
            <circle
              cx={x(breakEvenMonth)}
              cy={investmentY}
              r="5.5"
              fill="#006067"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <rect
              x={Math.min(x(breakEvenMonth) - 34, width - pad.right - 74)}
              y={Math.max(investmentY - 28, 4)}
              width="70"
              height="20"
              rx="10"
              fill="#002022"
            />
            <text
              x={Math.min(x(breakEvenMonth) + 1, width - pad.right - 39)}
              y={Math.max(investmentY - 14.5, 17.5)}
              textAnchor="middle"
              fontSize="9.5"
              fill="#96f1fa"
              fontWeight="700"
            >
              Break-even
            </text>
          </g>
        )}

        <circle
          cx={x(12)}
          cy={y(projection[12].cumulativeSavings)}
          r="4"
          fill="#006067"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
