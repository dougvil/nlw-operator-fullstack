import { CodeEditorDemo } from "@/app/components/code-editor-demo"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert } from "@/components/ui/alert"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { CodeBlock, CodeBlockHeader } from "@/components/ui/code-block"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DiffBlock, DiffLine } from "@/components/ui/diff-line"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { LeaderboardRow } from "@/components/ui/leaderboard-row"
import { Navbar } from "@/components/ui/navbar"
import { Progress } from "@/components/ui/progress"
import { ScoreRing } from "@/components/ui/score-ring"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

function PlusIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 5V19M5 12H19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 16V12M12 8H12.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function ComponentsPage() {
  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background p-10">
        <h1 className="text-3xl font-bold mb-10">UI Components</h1>

        {/* Button */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Button
          </h2>
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">Default</span>
              <Button>Button</Button>
              <Button size="lg">Button</Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">Secondary</span>
              <Button variant="secondary">Button</Button>
              <Button variant="secondary" size="lg">
                Button
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">
                Destructive
              </span>
              <Button variant="destructive">Button</Button>
              <Button variant="destructive" size="lg">
                Button
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">Outline</span>
              <Button variant="outline">Button</Button>
              <Button variant="outline" size="lg">
                Button
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">Ghost</span>
              <Button variant="ghost">Button</Button>
              <Button variant="ghost" size="lg">
                Button
              </Button>
            </div>
          </div>
        </section>

        {/* Icon Button */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Icon Button
          </h2>
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">Default</span>
              <IconButton>
                <PlusIcon />
              </IconButton>
              <IconButton size="lg">
                <PlusIcon />
              </IconButton>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">Secondary</span>
              <IconButton variant="secondary">
                <PlusIcon />
              </IconButton>
              <IconButton variant="secondary" size="lg">
                <PlusIcon />
              </IconButton>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">
                Destructive
              </span>
              <IconButton variant="destructive">
                <PlusIcon />
              </IconButton>
              <IconButton variant="destructive" size="lg">
                <PlusIcon />
              </IconButton>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">Outline</span>
              <IconButton variant="outline">
                <PlusIcon />
              </IconButton>
              <IconButton variant="outline" size="lg">
                <PlusIcon />
              </IconButton>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-foreground/60">Ghost</span>
              <IconButton variant="ghost">
                <PlusIcon />
              </IconButton>
              <IconButton variant="ghost" size="lg">
                <PlusIcon />
              </IconButton>
            </div>
          </div>
        </section>

        {/* Input */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Input
          </h2>
          <div className="flex flex-col gap-6 max-w-xs">
            <Input placeholder="Placeholder" />
            <Input label="Label" id="input-label" placeholder="Placeholder" />
            <Input
              label="Filled"
              id="input-filled"
              defaultValue="Input Value"
            />
          </div>
        </section>

        {/* Textarea */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Textarea
          </h2>
          <div className="flex flex-col gap-6 max-w-xs">
            <Textarea placeholder="Write your novel..." />
            <Textarea
              label="Label"
              id="textarea-label"
              placeholder="Write your novel..."
            />
            <Textarea
              label="Filled"
              id="textarea-filled"
              defaultValue="Once upon a time..."
            />
          </div>
        </section>

        {/* Badge */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Badge
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="info">Info</Badge>
          </div>
        </section>

        {/* Alert */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Alert
          </h2>
          <div className="flex flex-col gap-4 max-w-xl">
            <Alert
              variant="info"
              icon={<InfoIcon />}
              title="Firmware update available"
              description="A new firmware version is ready. Install it to improve rover performance."
            />
            <Alert
              variant="success"
              icon={<InfoIcon />}
              title="Mission approved"
              description="Your request has been confirmed. Deployment scheduled."
            />
            <Alert
              variant="warning"
              icon={<InfoIcon />}
              title="Terrain instability detected"
              description="The selected route crosses an area with loose regolith."
            />
            <Alert
              variant="error"
              icon={<InfoIcon />}
              title="Communication link lost"
              description="Rover telemetry signal interrupted. Check your antenna."
            />
          </div>
        </section>

        {/* Card */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Card
          </h2>
          <div className="flex flex-wrap gap-6">
            <Card className="w-80">
              <CardHeader>
                <p className="text-base text-muted-foreground">Active Rovers</p>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-normal">1,280</p>
                <Badge variant="success">-12%</Badge>
              </CardContent>
            </Card>
            <Card className="w-80">
              <CardHeader>
                <p className="text-base text-muted-foreground">
                  Navigation AI v2.3
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-base text-foreground">
                  Enhanced obstacle detection and smoother route planning for
                  rocky terrains.
                </p>
              </CardContent>
              <CardActions>
                <Button>Install</Button>
              </CardActions>
            </Card>
          </div>
        </section>

        {/* Avatar */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Avatar
          </h2>
          <div className="flex items-center gap-4">
            <Avatar fallback="PJ" />
            <Avatar src="https://i.pravatar.cc/40?img=3" fallback="US" />
          </div>
        </section>

        {/* Progress */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Progress
          </h2>
          <div className="flex flex-col gap-4 max-w-sm">
            <Progress value={50} />
            <Progress value={75} />
            <Progress value={100} />
          </div>
        </section>

        {/* Checkbox */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Checkbox
          </h2>
          <div className="flex flex-col gap-4">
            <Checkbox id="check-1" label="Accept terms" />
            <Checkbox
              id="check-2"
              label="Enable notifications"
              defaultChecked
            />
            <Checkbox
              id="check-3"
              label="Auto-pilot mode"
              description="Enable autonomous navigation for the rover."
            />
          </div>
        </section>

        {/* Switch */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Switch
          </h2>
          <div className="flex flex-col gap-4">
            <Switch id="switch-1" label="Power-saving mode" />
            <Switch id="switch-2" label="Night vision" defaultChecked />
          </div>
        </section>

        {/* Tabs */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Tabs
          </h2>
          <Tabs defaultValue="tab1">
            <TabsList>
              <TabsTrigger value="tab1">Overview</TabsTrigger>
              <TabsTrigger value="tab2">Analytics</TabsTrigger>
              <TabsTrigger value="tab3">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="tab1">
              <p className="text-sm text-muted-foreground p-4">
                Overview content goes here.
              </p>
            </TabsContent>
            <TabsContent value="tab2">
              <p className="text-sm text-muted-foreground p-4">
                Analytics content goes here.
              </p>
            </TabsContent>
            <TabsContent value="tab3">
              <p className="text-sm text-muted-foreground p-4">
                Settings content goes here.
              </p>
            </TabsContent>
          </Tabs>
        </section>

        {/* Separator */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Separator
          </h2>
          <div className="flex flex-col gap-4 max-w-sm">
            <p className="text-sm">Content above</p>
            <Separator />
            <p className="text-sm">Content below</p>
          </div>
          <div className="flex items-center gap-4 h-8 mt-4">
            <p className="text-sm">Left</p>
            <Separator orientation="vertical" />
            <p className="text-sm">Right</p>
          </div>
        </section>

        {/* Tooltip */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Tooltip
          </h2>
          <div className="flex gap-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline">Hover me</Button>
              </TooltipTrigger>
              <TooltipContent>New Project</TooltipContent>
            </Tooltip>
          </div>
        </section>

        {/* Select */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Select
          </h2>
          <div className="flex flex-col gap-6 max-w-xs">
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="opt1">Option 1</SelectItem>
                <SelectItem value="opt2">Option 2</SelectItem>
                <SelectItem value="opt3">Option 3</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger label="With label">
                <SelectValue placeholder="Select rover" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="curiosity">Curiosity</SelectItem>
                <SelectItem value="opportunity">Opportunity</SelectItem>
                <SelectItem value="spirit">Spirit</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>

        {/* Dialog */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Dialog
          </h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button>Open Dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Action</DialogTitle>
                <DialogDescription>
                  Are you sure you want to proceed? This action cannot be
                  undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-4">
                <Button variant="outline">Cancel</Button>
                <Button>Confirm</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>

        {/* Accordion */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Accordion
          </h2>
          <Accordion type="single" collapsible className="max-w-lg">
            <AccordionItem value="item-1">
              <AccordionTrigger>What is the rover range?</AccordionTrigger>
              <AccordionContent>
                The rover has a range of approximately 200km on a single charge,
                depending on terrain conditions.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>How do I schedule a mission?</AccordionTrigger>
              <AccordionContent>
                Navigate to the Missions tab and click "New Mission" to set your
                parameters and schedule.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger>
                Can I control the rover remotely?
              </AccordionTrigger>
              <AccordionContent>
                Yes, remote control is available through the command center
                interface with real-time telemetry.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        {/* Navbar */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Navbar
          </h2>
          <div className="border border-border overflow-hidden">
            <Navbar
              title="devroast"
              links={[
                { label: "leaderboard", href: "#" },
                { label: "docs", href: "#" },
              ]}
            />
          </div>
        </section>

        {/* Score Ring */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Score Ring
          </h2>
          <div className="flex flex-wrap items-center gap-10">
            <ScoreRing score={3.5} />
            <ScoreRing score={6} />
            <ScoreRing score={8.2} />
            <ScoreRing score={10} />
          </div>
        </section>

        {/* Code Editor */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Code Editor
          </h2>
          <CodeEditorDemo />
        </section>

        {/* Code Block */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Code Block
          </h2>
          <div className="border border-border overflow-hidden max-w-xl">
            <CodeBlockHeader fileName="calculate.js" />
            <CodeBlock
              lang="javascript"
              className="border-0"
              code={`function calculateTotal(items) {
  var total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i];
  }
  return total;
}`}
            />
          </div>
        </section>

        {/* Diff Line */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Diff Line
          </h2>
          <DiffBlock className="max-w-xl">
            <DiffLine
              variant="context"
              code="function calculateTotal(items) {"
            />
            <DiffLine variant="removed" code="  var total = 0;" />
            <DiffLine variant="added" code="  const total = 0;" />
            <DiffLine
              variant="context"
              code="  for (let i = 0; i < items.length; i++) {"
            />
          </DiffBlock>
        </section>

        {/* Leaderboard Row */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6 border-b border-border pb-2">
            Leaderboard Row
          </h2>
          <div className="border border-border max-w-2xl">
            <LeaderboardRow
              rank={1}
              score={2.1}
              codePreview="function calculateTotal(items) { var total = 0; ..."
              language="javascript"
            />
            <LeaderboardRow
              rank={2}
              score={5.4}
              codePreview="async function fetchUser(id) { const res = await ..."
              language="typescript"
            />
            <LeaderboardRow
              rank={3}
              score={8.7}
              codePreview="const add = (a: number, b: number) => a + b;"
              language="typescript"
            />
          </div>
        </section>
      </div>
    </TooltipProvider>
  )
}
