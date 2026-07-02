import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Flame, Trophy, Mail, Lock, CheckCircle2, AlertCircle } from "lucide-react"
import { resetProgress, updatePassword } from "./actions"

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const params = await searchParams;
  const message = params.message as string | undefined;
  const error = params.error as string | undefined;

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: progress } = await supabase
    .from('algorithm_progress')
    .select('updated_at')
    .eq('user_id', user.id)

  let streak = 0
  let longestStreak = 0

  if (progress && progress.length > 0) {
    const uniqueDays = new Set<string>()
    progress.forEach(p => {
      if (p.updated_at) {
        uniqueDays.add(new Date(p.updated_at).toISOString().split('T')[0])
      }
    })
    
    const sortedDays = Array.from(uniqueDays).sort((a, b) => b.localeCompare(a))
    
    // Calculate Longest Streak
    let currentRun = 0
    for (let i = 0; i < sortedDays.length; i++) {
      if (i === 0) {
        currentRun = 1
      } else {
        const prevDate = new Date(sortedDays[i - 1]).getTime()
        const currDate = new Date(sortedDays[i]).getTime()
        if (prevDate - currDate === 86400000) {
          currentRun++
        } else {
          currentRun = 1
        }
      }
      if (currentRun > longestStreak) {
        longestStreak = currentRun
      }
    }

    // Calculate Current Streak
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    
    if (sortedDays.includes(today)) {
      streak = 1
      let checkDay = yesterday
      let index = sortedDays.indexOf(today) + 1
      while (index < sortedDays.length && sortedDays[index] === checkDay) {
        streak++
        checkDay = new Date(new Date(checkDay).getTime() - 86400000).toISOString().split('T')[0]
        index++
      }
    } else if (sortedDays.includes(yesterday)) {
      streak = 1
      let checkDay = new Date(new Date(yesterday).getTime() - 86400000).toISOString().split('T')[0]
      let index = sortedDays.indexOf(yesterday) + 1
      while (index < sortedDays.length && sortedDays[index] === checkDay) {
        streak++
        checkDay = new Date(new Date(checkDay).getTime() - 86400000).toISOString().split('T')[0]
        index++
      }
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account and view your overall stats.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account Details</CardTitle>
            <CardDescription>Your personal information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {message && (
              <div className="flex items-center gap-2 text-sm text-green-500 bg-green-500/10 p-3 rounded-md">
                <CheckCircle2 className="h-4 w-4" />
                {message}
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
            <div className="space-y-2 relative">
              <Label htmlFor="email">Email</Label>
              <div className="relative flex items-center">
                <Mail className="h-4 w-4 text-muted-foreground absolute left-3" />
                <Input id="email" value={user.email} disabled className="pl-9 bg-muted/50" />
              </div>
            </div>
            <form action={updatePassword} className="space-y-3 pt-4 border-t">
              <Label htmlFor="new_password">Update Password</Label>
              <div className="flex gap-3">
                <div className="relative flex-1 flex items-center">
                  <Lock className="h-4 w-4 text-muted-foreground absolute left-3" />
                  <Input 
                    id="new_password" 
                    name="new_password" 
                    type="password" 
                    placeholder="New password" 
                    required
                    minLength={6}
                    className="pl-9" 
                  />
                </div>
                <Button type="submit" variant="secondary">Update</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Interview Prep Stats</CardTitle>
            <CardDescription>Your lifetime activity.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500/10 text-orange-500 rounded-full">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
                <p className="text-2xl font-bold">{streak} Days</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-500/10 text-yellow-500 rounded-full">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Longest Streak</p>
                <p className="text-2xl font-bold">{longestStreak} Days</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-destructive/20 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
            <CardDescription>Irreversible actions.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="font-medium">Reset all progress</p>
              <p className="text-sm text-muted-foreground">This will permanently delete all your spaced repetition history.</p>
            </div>
            <form action={resetProgress}>
              <Button type="submit" variant="destructive">Reset Progress</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
