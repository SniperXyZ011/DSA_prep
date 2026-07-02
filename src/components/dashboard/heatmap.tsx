"use client"

import { cn } from "@/lib/utils"

export function Heatmap({ progressData = [] }: { progressData?: any[] }) {
  const weeks = 52 // 1 full year like Github
  const days = 7
  
  // Create a map of date string (YYYY-MM-DD) to activity count
  const activityMap = new Map<string, number>()
  progressData.forEach(p => {
    if (p.updated_at) {
      const dateStr = new Date(p.updated_at).toISOString().split('T')[0]
      activityMap.set(dateStr, (activityMap.get(dateStr) || 0) + 1)
    }
  })

  // Generate the last 24 weeks of grid data (ending on today)
  const heatmap = []
  const today = new Date()
  
  // Find the most recent Sunday (or just start from today - (24 weeks * 7 days))
  const endDate = new Date(today)
  
  // Calculate the start date (24 weeks ago)
  const startDate = new Date(endDate)
  startDate.setDate(startDate.getDate() - (weeks * days) + 1)

  let currentDate = new Date(startDate)
  
  for (let w = 0; w < weeks; w++) {
    const week = []
    for (let d = 0; d < days; d++) {
      const dateStr = currentDate.toISOString().split('T')[0]
      const count = activityMap.get(dateStr) || 0
      
      // Determine intensity based on count
      let intensity = 0
      if (count > 0) intensity = 1
      if (count > 2) intensity = 2
      if (count > 4) intensity = 3
      if (count > 6) intensity = 4
        
      week.push({ date: dateStr, intensity, count })
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1)
    }
    heatmap.push(week)
  }

  return (
    <div className="flex justify-center w-full pb-4">
      <div className="flex gap-[3px] overflow-x-auto max-w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {heatmap.map((week, wIndex) => (
          <div key={wIndex} className="flex flex-col gap-[3px]">
            {week.map((day, dIndex) => (
              <div
                key={`${wIndex}-${dIndex}`}
                className={cn(
                  "h-3 w-3 sm:h-[14px] sm:w-[14px] rounded-sm transition-all hover:scale-125 cursor-crosshair",
                  day.intensity === 0 && "bg-secondary/50",
                  day.intensity === 1 && "bg-green-900/60 dark:bg-green-900/40",
                  day.intensity === 2 && "bg-green-700/80 dark:bg-green-700/60",
                  day.intensity === 3 && "bg-green-600 dark:bg-green-600/80",
                  day.intensity === 4 && "bg-green-500 dark:bg-green-500"
                )}
                title={`${day.count} updates on ${day.date}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
