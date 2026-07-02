"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function resetProgress() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return

  // Delete all progress
  await supabase
    .from('algorithm_progress')
    .delete()
    .eq('user_id', user.id)

  revalidatePath('/profile')
  revalidatePath('/topics')
  revalidatePath('/')
  
  redirect('/topics')
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient()
  const newPassword = formData.get('new_password') as string

  if (!newPassword || newPassword.length < 6) return

  const { error } = await supabase.auth.updateUser({
    password: newPassword
  })

  if (error) {
    redirect(`/profile?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/profile?message=Password+updated+successfully')
}
