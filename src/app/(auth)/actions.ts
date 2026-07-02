"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

const isMock = () => {
  return process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://placeholder.supabase.co' || 
         process.env.NEXT_PUBLIC_SUPABASE_URL === 'your-supabase-url' ||
         !process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export async function login(formData: FormData) {
  if (isMock()) {
    // Mock login success for local dev without Supabase configured
    redirect("/")
  }

  const supabase = await createClient()
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)
  if (error) {
    redirect(`/login?message=${error.message}`)
  }

  revalidatePath("/", "layout")
  redirect("/")
}

export async function signup(formData: FormData) {
  if (isMock()) {
    // Mock signup success for local dev without Supabase configured
    redirect("/")
  }

  const supabase = await createClient()
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  }

  const { error } = await supabase.auth.signUp(data)
  if (error) {
    redirect(`/signup?message=${error.message}`)
  }

  revalidatePath("/", "layout")
  redirect("/")
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/login")
}
