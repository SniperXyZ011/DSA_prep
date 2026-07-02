import { getTiers } from "@/lib/data/topics"
import { LeetcodeDonutChart } from "@/components/analytics-charts"
import { Progress } from "@/components/ui/progress"

export default async function AnalyticsPage() {
  const tiers = await getTiers()

  let totalAlgos = 0
  let totalSolved = 0

  const statusCounts = {
    "Mastered": 0,
    "Practicing": 0,
    "Learning": 0,
    "Needs Revision": 0,
    "Not Started": 0
  }
  
  const diffData = {
    "Easy": { solved: 0, total: 0 },
    "Medium": { solved: 0, total: 0 },
    "Hard": { solved: 0, total: 0 }
  }

  const tierProgress: any[] = []

  tiers.forEach(tier => {
    let tierCompleted = 0
    let tierTotal = 0
    
    tier.categories.forEach(cat => {
      cat.algorithms.forEach(algo => {
        tierTotal++
        totalAlgos++
        tierCompleted += algo.completion

        const isSolved = algo.status === "Mastered" || algo.completion === 100
        if (isSolved) {
           totalSolved++
        }

        if (statusCounts[algo.status as keyof typeof statusCounts] !== undefined) {
          statusCounts[algo.status as keyof typeof statusCounts]++
        }

        const diff = algo.difficulty as keyof typeof diffData
        if (diffData[diff]) {
          diffData[diff].total++
          if (isSolved) {
            diffData[diff].solved++
          }
        }
      })
    })
    
    tierProgress.push({
      id: tier.id,
      title: tier.title,
      progress: tierTotal > 0 ? Math.round(tierCompleted / tierTotal) : 0,
      totalAlgos: tierTotal
    })
  })

  const donutData = [
    { name: "Easy", value: diffData["Easy"].solved },
    { name: "Medium", value: diffData["Medium"].solved },
    { name: "Hard", value: diffData["Hard"].solved }
  ]
  
  const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }))

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Detailed insights into your learning velocity and topic mastery.
        </p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col">
          <div className="p-6 pb-2 border-b border-border/50">
            <h3 className="text-lg font-semibold leading-none tracking-tight">Solved Problems</h3>
            <p className="text-sm text-muted-foreground mt-1">Breakdown by difficulty</p>
          </div>
          <div className="p-6 flex flex-col sm:flex-row gap-6 items-center flex-1">
            <div className="flex-1 w-full">
              <LeetcodeDonutChart data={donutData} totalSolved={totalSolved} totalAlgos={totalAlgos} />
            </div>
            <div className="flex flex-col gap-3 w-full sm:w-[150px]">
              <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[#00b8a3] font-medium">Easy</span>
                  <span className="text-xs font-semibold">{diffData["Easy"].solved} <span className="text-muted-foreground font-normal">/{diffData["Easy"].total}</span></span>
                </div>
              </div>
              <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[#ffc01e] font-medium">Medium</span>
                  <span className="text-xs font-semibold">{diffData["Medium"].solved} <span className="text-muted-foreground font-normal">/{diffData["Medium"].total}</span></span>
                </div>
              </div>
              <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[#ff375f] font-medium">Hard</span>
                  <span className="text-xs font-semibold">{diffData["Hard"].solved} <span className="text-muted-foreground font-normal">/{diffData["Hard"].total}</span></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col">
          <div className="p-6 pb-2 border-b border-border/50">
            <h3 className="text-lg font-semibold leading-none tracking-tight">Active Learning Status</h3>
            <p className="text-sm text-muted-foreground mt-1">Your topics currently in progress</p>
          </div>
          <div className="p-6 flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-2 gap-4 w-full">
              {Object.entries(statusCounts)
                .filter(([name]) => name !== "Not Started")
                .map(([name, count]) => {
                  const styles: Record<string, string> = {
                    "Mastered": "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
                    "Practicing": "text-blue-500 bg-blue-500/10 border-blue-500/20",
                    "Learning": "text-amber-500 bg-amber-500/10 border-amber-500/20",
                    "Needs Revision": "text-rose-500 bg-rose-500/10 border-rose-500/20",
                  }
                  
                  return (
                    <div key={name} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all hover:scale-[1.02] ${styles[name]}`}>
                      <span className="text-3xl font-bold">{count as number}</span>
                      <span className="text-xs font-medium uppercase tracking-wider opacity-80">{name}</span>
                    </div>
                  )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="p-6 pb-4 border-b border-border/50">
          <h3 className="text-lg font-semibold leading-none tracking-tight">Tier Progression</h3>
          <p className="text-sm text-muted-foreground mt-1">Track your completion across all 20 tiers of the curriculum</p>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            {tierProgress.map((t, i) => (
              <div key={t.id} className="flex flex-col space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Tier {i + 1}: {t.title}</span>
                  <span className="text-muted-foreground">{t.progress}% ({t.totalAlgos} topics)</span>
                </div>
                <Progress value={t.progress} className="h-2 bg-secondary" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
