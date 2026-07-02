"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { getTiers } from "@/lib/data/topics"

export async function getRandomRevision() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: progress } = await supabase
    .from('algorithm_progress')
    .select('algorithm_id, status, next_revision')
    .eq('user_id', user.id)

  let targetAlgoId = null

  if (progress && progress.length > 0) {
    // Priority 1: Topics that need revision today
    const now = new Date()
    const dueTopics = progress.filter(p => p.next_revision && new Date(p.next_revision) <= now)
    
    if (dueTopics.length > 0) {
      targetAlgoId = dueTopics[Math.floor(Math.random() * dueTopics.length)].algorithm_id
    } else {
      // Priority 2: Any topic the user has already touched
      targetAlgoId = progress[Math.floor(Math.random() * progress.length)].algorithm_id
    }
  } else {
    // Priority 3: A completely random topic from the curriculum
    const tiers = await getTiers()
    const allAlgos = tiers.flatMap(t => t.categories.flatMap(c => c.algorithms))
    if (allAlgos.length > 0) {
      targetAlgoId = allAlgos[Math.floor(Math.random() * allAlgos.length)].id
    }
  }

  if (targetAlgoId) {
    redirect(`/topics/algorithms/${targetAlgoId}`)
  } else {
    redirect(`/topics`)
  }
}
