import { createClient } from "@/lib/supabase/server"

export async function getStudySessions() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data: sessions } = await supabase
    .from('study_sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(30) // last 30 days of data, for instance

  return sessions || []
}
