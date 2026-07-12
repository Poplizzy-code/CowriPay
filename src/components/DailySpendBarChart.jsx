import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { formatCurrency } from "../utils/format.js";

export default function DailySpendBarChart({ data }) {
  const tickInterval = data.length > 10 ? Math.ceil(data.length / 6) : 0;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#E1E0D9" strokeDasharray="0" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 9, fill: "#898781" }}
          axisLine={{ stroke: "#C3C2B7" }}
          tickLine={false}
          interval={tickInterval}
        />
        <YAxis hide />
        <Tooltip formatter={(value) => formatCurrency(value)} labelStyle={{ color: "#1F2937" }} />
        <Bar dataKey="amount" fill="#0D2B55" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
