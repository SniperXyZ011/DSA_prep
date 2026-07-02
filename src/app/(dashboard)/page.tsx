import { Heatmap } from "@/components/dashboard/heatmap"
import { Button } from "@/components/ui/button"
import { ArrowRight, Flame, Target } from "lucide-react"
import { getTiers } from "@/lib/data/topics"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { getRandomRevision } from "./actions"

export default async function DashboardPage() {
  const tiers = await getTiers()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let problemsSolved = 0
  let totalProblems = 0
  let totalCompletion = 0

  tiers.forEach(tier => {
    tier.categories.forEach(cat => {
      cat.algorithms.forEach(algo => {
        totalProblems++
        totalCompletion += algo.completion
        if (algo.completion === 100) {
          problemsSolved++
        }
      })
    })
  })

  const readiness = totalProblems > 0 ? Math.round(totalCompletion / totalProblems) : 0
  
  let streak = 0
  let revisionDue = 0
  let progressData: any[] = []

  if (user) {
    const { data: progress } = await supabase
      .from('algorithm_progress')
      .select('*')
      .eq('user_id', user.id)

    if (progress && progress.length > 0) {
      progressData = progress
      
      // Calculate Revision Due
      const now = new Date()
      revisionDue = progress.filter(p => p.next_revision && new Date(p.next_revision) <= now).length
      
      // Calculate Streak
      const uniqueDays = new Set<string>()
      progress.forEach(p => {
        if (p.updated_at) {
          uniqueDays.add(new Date(p.updated_at).toISOString().split('T')[0])
        }
      })
      const sortedDays = Array.from(uniqueDays).sort((a, b) => b.localeCompare(a))
      
      let currentStreak = 0
      const today = new Date().toISOString().split('T')[0]
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
      
      if (sortedDays.includes(today)) {
        currentStreak = 1
        let checkDay = yesterday
        let index = sortedDays.indexOf(today) + 1
        while (index < sortedDays.length && sortedDays[index] === checkDay) {
          currentStreak++
          checkDay = new Date(new Date(checkDay).getTime() - 86400000).toISOString().split('T')[0]
          index++
        }
      } else if (sortedDays.includes(yesterday)) {
        currentStreak = 1
        let checkDay = new Date(new Date(yesterday).getTime() - 86400000).toISOString().split('T')[0]
        let index = sortedDays.indexOf(yesterday) + 1
        while (index < sortedDays.length && sortedDays[index] === checkDay) {
          currentStreak++
          checkDay = new Date(new Date(checkDay).getTime() - 86400000).toISOString().split('T')[0]
          index++
        }
      }
      streak = currentStreak
    }
  }
  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's an overview of your interview preparation progress.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <form action={getRandomRevision}>
            <Button type="submit" variant="outline">Random Revision</Button>
          </form>
          <Link href="/topics">
            <Button className="gap-2">Continue Learning <ArrowRight className="h-4 w-4" /></Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Placeholder cards for metrics */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Interview Readiness</h3>
            <Target className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">{readiness}%</div>
            <p className="text-xs text-muted-foreground mt-1">Overall completion</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Problems Solved</h3>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">{problemsSolved} / {totalProblems}</div>
            <p className="text-xs text-muted-foreground mt-1">Algorithms mastered</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Current Streak</h3>
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold text-orange-500">{streak} Days</div>
            <p className="text-xs text-muted-foreground mt-1">Keep it up!</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Revision Due</h3>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">{revisionDue} Topics</div>
            <p className={revisionDue > 0 ? "text-xs text-red-500 mt-1" : "text-xs text-green-500 mt-1"}>
              {revisionDue > 0 ? "Needs attention today" : "All caught up!"}
            </p>
          </div>
        </div>
      </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col w-full">
          <div className="p-6 flex flex-col space-y-1.5 border-b border-border/50">
            <h3 className="text-lg font-semibold leading-none tracking-tight">Learning Calendar</h3>
            <p className="text-sm text-muted-foreground mt-1">Your study activity over the last 12 months.</p>
          </div>
          <div className="p-6 overflow-hidden w-full">
            <Heatmap progressData={progressData} />
          </div>
        </div>
    </div>
  )
}
