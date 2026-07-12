import { PieChart, Pie, Cell, Tooltip } from "recharts";
import { formatCurrency } from "../utils/format.js";

export default function SpendingDoughnut({ data, total }) {
  const hasData = total > 0;
  const chartData = hasData
    ? data.filter((d) => d.value > 0)
    : [{ name: "No spending yet", value: 1, color: "#E5E9F0" }];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[180px] h-[180px]">
        <PieChart width={180} height={180}>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={hasData ? 2 : 0}
            startAngle={90}
            endAngle={-270}
            stroke="#FFFFFF"
            strokeWidth={2}
            isAnimationActive={false}
          >
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          {hasData && <Tooltip formatter={(value) => formatCurrency(value)} />}
        </PieChart>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <p className="text-[11px] text-ink/50">Total Spent</p>
          <p className="text-sm font-bold text-navy text-center px-2">{formatCurrency(total)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 w-full px-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
            <span className="text-ink/70 truncate">{d.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
