import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MappingResult } from '@/types/emissions';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { BarChart3 } from 'lucide-react';

interface EmissionsChartProps {
  results: MappingResult[];
}

const CHART_COLORS = [
  'hsl(158, 64%, 32%)',
  'hsl(142, 76%, 36%)',
  'hsl(38, 92%, 50%)',
  'hsl(200, 80%, 45%)',
  'hsl(270, 50%, 55%)',
  'hsl(340, 65%, 47%)',
  'hsl(25, 95%, 53%)',
  'hsl(180, 60%, 40%)',
];

export function EmissionsChart({ results }: EmissionsChartProps) {
  // Sort by emissions descending and take top 8 for visualization
  const sortedData = [...results]
    .sort((a, b) => b.calculatedEmissions - a.calculatedEmissions)
    .slice(0, 8)
    .map((r, i) => ({
      name: r.userActivity.length > 25 ? r.userActivity.slice(0, 25) + '...' : r.userActivity,
      fullName: r.userActivity,
      emissions: r.calculatedEmissions,
      confidence: r.confidenceScore,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));

  // Pie chart data
  const totalEmissions = results.reduce((sum, r) => sum + r.calculatedEmissions, 0);
  const pieData = sortedData.map(d => ({
    name: d.name,
    value: Math.round((d.emissions / totalEmissions) * 100),
    emissions: d.emissions,
    color: d.color,
  }));

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: typeof sortedData[0] }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium text-foreground text-sm">{data.fullName || data.name}</p>
          <p className="text-primary font-mono text-lg font-semibold">
            {data.emissions.toLocaleString()} kg CO₂e
          </p>
          {data.confidence && (
            <p className="text-xs text-muted-foreground">
              Confidence: {data.confidence}%
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Bar Chart */}
      <Card className="gradient-card shadow-card">
        <CardHeader>
          <CardTitle className="font-display flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Emission Hotspots
          </CardTitle>
          <CardDescription>
            Top contributors to total emissions by activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sortedData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 5, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                <XAxis 
                  type="number" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickFormatter={(value) => `${value.toLocaleString()}`}
                />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  width={150}
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tick={{ fill: 'hsl(var(--foreground))' }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.5)' }} />
                <Bar 
                  dataKey="emissions" 
                  radius={[0, 6, 6, 0]}
                  maxBarSize={40}
                >
                  {sortedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Pie Chart */}
      <Card className="gradient-card shadow-card">
        <CardHeader>
          <CardTitle className="font-display">Emission Distribution</CardTitle>
          <CardDescription>
            Percentage breakdown of emissions by activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, value }) => `${value}%`}
                  labelLine={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number, _name: string, props: { payload: typeof pieData[0] }) => [
                    `${props.payload.emissions.toLocaleString()} kg CO₂e (${value}%)`,
                    props.payload.name
                  ]}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
