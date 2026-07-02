import Link from "next/link"
import { notFound } from "next/navigation"
import { getAlgorithm } from "@/lib/data/topics"
import { updateProgress } from "./actions"
import { Badge } from "@/components/ui/badge"
import { MarkCompleteCheckbox } from "@/components/mark-complete-checkbox"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Clock, BarChart, Calendar, BrainCircuit, ExternalLink } from "lucide-react"

export default async function AlgorithmPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const fetchedAlgo = await getAlgorithm(id);
  if (!fetchedAlgo) {
    notFound()
  }

  // Merge with static metadata for now (in real app, all this would be in DB)
  const algo = {
    ...fetchedAlgo,
    category: "Arrays & Strings",
    tier: "1",
    description: `${fetchedAlgo.title} description placeholder.`,
    recognition: ["Pattern 1", "Pattern 2"],
    whenToUse: "Use this when X",
    whenNotToUse: "Do not use when Y",
    timeComplexity: "O(N)",
    spaceComplexity: "O(1)",
    lastRevised: fetchedAlgo.lastRevised || "Never",
    nextRevision: fetchedAlgo.nextRevision || "Not Set",
  }

  const isCompleted = algo.status === "Mastered" || algo.completion === 100

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-2">
        <Link href="/topics" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-3 text-muted-foreground")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Topics
        </Link>
      </div>

      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <MarkCompleteCheckbox algorithmId={algo.id} isCompleted={isCompleted} />
            <h1 className="text-3xl font-bold tracking-tight">{algo.title}</h1>
            <Badge variant="outline" className="text-green-500 bg-green-500/10 border-green-500/20">{algo.status}</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5 text-green-500"><BarChart className="h-4 w-4" /> {algo.difficulty}</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {algo.estimatedTime}</span>
            <span className="flex items-center gap-1.5"><BrainCircuit className="h-4 w-4" /> {algo.interviewFrequency} Freq</span>
            <span>Tier {algo.tier} • {algo.category}</span>
          </div>
        </div>
        
        <div className="flex gap-3 md:min-w-64">
          <div className="flex-1 space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Mastery</span>
              <span className="font-medium">{algo.completion}%</span>
            </div>
            <Progress value={algo.completion} className="h-2" />
          </div>
        </div>
      </div>

      {/* Spaced Repetition Panel */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Spaced Repetition
          </CardTitle>
          <CardDescription>
            Last revised {algo.lastRevised}. Next revision due {algo.nextRevision}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm font-medium mb-3">How well did you recall this pattern?</p>
          <div className="flex flex-wrap gap-3">
            <form action={async () => { "use server"; await updateProgress(algo.id, "Needs Revision", 25, 1); }}>
              <Button type="submit" variant="outline" className="bg-background text-red-500 hover:text-red-500 hover:bg-red-500/10 border-red-500/20">Forgot (1d)</Button>
            </form>
            <form action={async () => { "use server"; await updateProgress(algo.id, "Learning", 50, 3); }}>
              <Button type="submit" variant="outline" className="bg-background text-orange-500 hover:text-orange-500 hover:bg-orange-500/10 border-orange-500/20">Hard (3d)</Button>
            </form>
            <form action={async () => { "use server"; await updateProgress(algo.id, "Practicing", 75, 7); }}>
              <Button type="submit" variant="outline" className="bg-background text-blue-500 hover:text-blue-500 hover:bg-blue-500/10 border-blue-500/20">Medium (7d)</Button>
            </form>
            <form action={async () => { "use server"; await updateProgress(algo.id, "Mastered", 100, 15); }}>
              <Button type="submit" variant="outline" className="bg-background text-green-500 hover:text-green-500 hover:bg-green-500/10 border-green-500/20">Easy (15d)</Button>
            </form>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none h-12 bg-transparent p-0">
          <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 h-full">Overview</TabsTrigger>
          <TabsTrigger value="practice" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 h-full">Practice</TabsTrigger>
          <TabsTrigger value="notes" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 h-full">My Notes</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{algo.description}</p>
            </CardContent>
          </Card>
          
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recognition</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  {algo.recognition.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Complexity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium text-sm">Time Complexity</p>
                  <p className="text-muted-foreground">{algo.timeComplexity}</p>
                </div>
                <div>
                  <p className="font-medium text-sm">Space Complexity</p>
                  <p className="text-muted-foreground">{algo.spaceComplexity}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="practice" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Recommended Problems</CardTitle>
              <CardDescription>Practice these problems to master this algorithm.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">Subarray Sum Equals K</span>
                    <span className="text-xs text-muted-foreground">LeetCode • Medium</span>
                  </div>
                  <Button variant="secondary" size="sm" className="gap-2">
                    Solve <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">Range Sum Query - Immutable</span>
                    <span className="text-xs text-muted-foreground">LeetCode • Easy</span>
                  </div>
                  <Button variant="secondary" size="sm" className="gap-2">
                    Solve <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Personal Notes
                <Button variant="outline" size="sm">Save Notes</Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Write your insights, mistakes, and tricks here... (Markdown supported in full version)" 
                className="min-h-[300px] resize-y font-mono text-sm"
                defaultValue={`# Prefix Sum Notes\n\n- Remember to handle 1-based indexing if you want to avoid out-of-bounds for prefix[i-1].\n- Formula for sum from i to j: sum = prefix[j] - prefix[i-1]\n- If using a HashMap with Prefix Sum, always initialize map with {0: 1} to account for subarrays starting at index 0.`}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
