import { createClient } from "@/lib/supabase/server"
import { fullCurriculum } from "./curriculum"

export type Algorithm = {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  estimatedTime: string;
  interviewFrequency: "Low" | "Medium" | "High";
  status: "Not Started" | "Learning" | "Practicing" | "Needs Revision" | "Mastered" | "Interview Ready";
  completion: number;
  lastRevised?: string;
  nextRevision?: string;
}

export type Category = {
  id: string;
  title: string;
  algorithms: Algorithm[];
}

export type Tier = {
  id: string;
  tier: number;
  title: string;
  categories: Category[];
}

// Complete curriculum generated from user input
export const curriculum: Tier[] = fullCurriculum

// Create a flat map of all mock algorithms for fast lookup
export const mockAlgorithms = curriculum.flatMap(tier => 
  tier.categories.flatMap(cat => cat.algorithms)
)

export const mockTiers = curriculum; // fallback for backwards compatibility

export async function getTiers(): Promise<Tier[]> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return curriculum
    }

    const { data: progress } = await supabase
      .from('algorithm_progress')
      .select('*')
      .eq('user_id', user.id)

    if (!progress || progress.length === 0) {
      return curriculum
    }

    // Create a fast lookup map for progress
    const progressMap = new Map(progress.map(p => [p.algorithm_id, p]))

    // Deep clone curriculum to merge with progress
    const tiers = JSON.parse(JSON.stringify(curriculum)) as Tier[]

    tiers.forEach(tier => {
      tier.categories.forEach(category => {
        category.algorithms.forEach(algo => {
          const p = progressMap.get(algo.id)
          if (p) {
            algo.status = p.status
            algo.completion = p.completion_percentage
            
            if (p.last_revised) {
              algo.lastRevised = new Date(p.last_revised).toLocaleDateString()
            }
            if (p.next_revision) {
              algo.nextRevision = new Date(p.next_revision).toLocaleDateString()
            }
          }
        })
      })
    })

    return tiers
  } catch (error) {
    // If Supabase is mocked or fails, return static data
    return curriculum
  }
}

export async function getAlgorithm(id: string): Promise<Algorithm | null> {
  const tiers = await getTiers()
  for (const tier of tiers) {
    for (const category of tier.categories) {
      for (const algo of category.algorithms) {
        if (algo.id === id) {
          return algo
        }
      }
    }
  }
  return null
}
