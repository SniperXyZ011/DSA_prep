"use client"

import { useTransition, useOptimistic } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { updateProgress } from "@/app/(dashboard)/topics/algorithms/[id]/actions"
import { toast } from "sonner"

export function MarkCompleteCheckbox({ 
  algorithmId, 
  isCompleted 
}: { 
  algorithmId: string, 
  isCompleted: boolean 
}) {
  const [isPending, startTransition] = useTransition()
  const [optimisticChecked, setOptimisticChecked] = useOptimistic(isCompleted)

  function handleCheck(checked: boolean) {
    startTransition(async () => {
      setOptimisticChecked(checked)
      // If checked, mark as Mastered 100%. If unchecked, mark as Not Started 0%.
      const status = checked ? "Mastered" : "Not Started"
      const completion = checked ? 100 : 0
      
      const result = await updateProgress(algorithmId, status, completion)
      if (result?.error) {
        toast.error(`Database error: ${result.error}`)
        setOptimisticChecked(!checked) // revert
      } else {
        toast.success(checked ? "Marked as complete!" : "Marked as incomplete.")
      }
    })
  }

  return (
    <Checkbox 
      checked={optimisticChecked} 
      onCheckedChange={handleCheck}
      disabled={isPending}
      className="h-5 w-5 rounded-full border-muted-foreground/30 data-checked:bg-green-500 data-checked:border-green-500"
    />
  )
}
