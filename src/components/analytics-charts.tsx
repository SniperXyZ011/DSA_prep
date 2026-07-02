"use client"

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Label
} from "recharts"

const DIFFICULTY_COLORS = {
  "Easy": "#00b8a3",    // LeetCode Easy Green
  "Medium": "#ffc01e",  // LeetCode Medium Yellow
  "Hard": "#ff375f",    // LeetCode Hard Red
}

export function LeetcodeDonutChart({ data, totalSolved, totalAlgos }: { data: any[], totalSolved: number, totalAlgos: number }) {
  return (
    <div className="h-[220px] w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
            stroke="none"
            cornerRadius={4}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={DIFFICULTY_COLORS[entry.name as keyof typeof DIFFICULTY_COLORS] || "#3f3f46"} />
            ))}
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) - 5}
                        className="fill-foreground text-2xl font-bold"
                      >
                        {totalSolved}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 15}
                        className="fill-muted-foreground text-xs"
                      >
                        / {totalAlgos} Solved
                      </tspan>
                    </text>
                  )
                }
              }}
            />
          </Pie>
          <Tooltip 
            formatter={(value: any) => [`${value} solved`, "Count"]}
            contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
            itemStyle={{ color: 'hsl(var(--foreground))' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}


