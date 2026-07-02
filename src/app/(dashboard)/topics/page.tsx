import Link from "next/link"
import { getTiers } from "@/lib/data/topics"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { MarkCompleteCheckbox } from "@/components/mark-complete-checkbox"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

function getStatusColor(status: string) {
  switch (status) {
    case "Mastered":
    case "Interview Ready":
      return "bg-green-500/10 text-green-500 hover:bg-green-500/20"
    case "Practicing":
    case "Learning":
      return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20"
    case "Needs Revision":
      return "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20"
    default:
      return "bg-secondary text-secondary-foreground"
  }
}

function getDifficultyColor(difficulty: string) {
  switch (difficulty) {
    case "Easy": return "text-green-500"
    case "Medium": return "text-yellow-500"
    case "Hard": return "text-red-500"
    default: return ""
  }
}

export default async function TopicsPage() {
  const tiers = await getTiers();

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Topics</h1>
        <p className="text-muted-foreground mt-1">
          Master data structures and algorithms by following the tiered curriculum.
        </p>
      </div>

      <div className="space-y-8">
        {tiers.map((tier) => {
          // Calculate overall tier completion
          const allAlgos = tier.categories.flatMap(c => c.algorithms)
          const tierCompletion = Math.round(allAlgos.reduce((sum, a) => sum + a.completion, 0) / (allAlgos.length || 1))

          return (
            <Card key={tier.id} className="overflow-hidden">
              <CardHeader className="bg-muted/40 border-b pb-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <Badge variant="outline" className="mb-2">Tier {tier.tier}</Badge>
                    <CardTitle className="text-xl">{tier.title}</CardTitle>
                  </div>
                  <div className="w-full md:w-64 space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Completion</span>
                      <span className="font-medium">{tierCompletion}%</span>
                    </div>
                    <Progress value={tierCompletion} className="h-2" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Accordion className="w-full">
                  {tier.categories.map((category) => (
                    <AccordionItem key={category.id} value={category.id} className="border-b last:border-0 px-6">
                      <AccordionTrigger className="hover:no-underline py-4">
                        <div className="flex items-center gap-4 text-base font-semibold">
                          {category.title}
                          <Badge variant="secondary" className="font-normal text-xs">
                            {category.algorithms.length} Algorithms
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pb-4">
                        <div className="grid gap-3 pt-2">
                          {category.algorithms.map((algo) => (
                            <div 
                              key={algo.id} 
                              className="group flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors gap-4"
                            >
                              <div className="flex items-start md:items-center gap-4">
                                <div className="pt-1 md:pt-0">
                                  <MarkCompleteCheckbox algorithmId={algo.id} isCompleted={algo.completion === 100} />
                                </div>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <Link href={`/topics/algorithms/${algo.id}`} className="font-medium hover:text-primary transition-colors cursor-pointer">{algo.title}</Link>
                                    <Badge className={getStatusColor(algo.status)} variant="outline">{algo.status}</Badge>
                                  </div>
                                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <span className={getDifficultyColor(algo.difficulty)}>{algo.difficulty}</span>
                                    <span>•</span>
                                    <span>{algo.estimatedTime}</span>
                                    <span>•</span>
                                    <span>{algo.interviewFrequency} Freq</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-4 w-full md:w-auto ml-9 md:ml-0">
                                <div className="flex-1 md:w-32">
                                  <div className="flex justify-between text-xs mb-1">
                                    <span>Progress</span>
                                    <span>{algo.completion}%</span>
                                  </div>
                                  <Progress value={algo.completion} className="h-1.5" />
                                </div>
                                <Link 
                                  href={`/topics/algorithms/${algo.id}`}
                                  className="hidden md:flex text-sm text-muted-foreground hover:text-primary"
                                >
                                  View &rarr;
                                </Link>
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
