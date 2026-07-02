"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function updateProgress(algorithmId: string, status: string, completionPercentage: number, revisionDays?: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const now = new Date()
  const updatePayload: any = {
    user_id: user.id,
    algorithm_id: algorithmId,
    status: status,
    completion_percentage: completionPercentage,
    updated_at: now.toISOString()
  }

  if (revisionDays) {
    updatePayload.last_revised = now.toISOString()
    updatePayload.next_revision = new Date(now.getTime() + revisionDays * 24 * 60 * 60 * 1000).toISOString()
  }

  const { error } = await supabase
    .from('algorithm_progress')
    .upsert(updatePayload, {
      onConflict: 'user_id,algorithm_id'
    })
  
  if (error) {
    console.error("Supabase Error updating progress:", error)
    return { error: error.message }
  }

  revalidatePath(`/topics/algorithms/${algorithmId}`)
  revalidatePath('/topics')
  return { success: true }
}
