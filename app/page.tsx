"use client"

import { useTheme } from "next-themes"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  )
}

export default function Page() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-10 p-6 py-12">
      <h1 className="font-display text-sage-800 text-[clamp(4rem,16vw,8rem)] leading-none tracking-tighter">
        skinquere
      </h1>
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-regular font-defectica">
            Design Showcase
          </h2>
          <p className="text-muted-foreground">
            Placeholder page for testing the shadcn preset.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          Toggle theme
        </Button>
      </header>

      <Section title="Buttons" description="Variants and sizes.">
        <div className="flex flex-wrap gap-2">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Product Card">
        <div className="text-sage-600 w-full max-w-xl bg-product flex gap-5 p-5 text-sm rounded-[min(var(--radius-4xl),24px)] inset-ring-2 inset-ring-green-100/30">
          <img className="max-w-42 h-auto rounded-lg" src="https://kbeautyforyou.hu/cdn/shop/files/Centellian24-Madeca-Cream-Time-Reverse-Zero-15ml.jpg?v=1782145116" alt="Madeca Cream Time Reverse ZERO" />
          <div className="flex flex-col w-full">
            <h3 className="text-green-900 text-lg font-medium pb-1">Madeca Cream Time Reverse ZERO</h3>
            <div className="flex flex-wrap gap-1 pb-4">
              <Badge className="w-fit bg-green-900/80 text-green-200 text-sm py-2.75 px-3">Centellian24</Badge>
              <Badge className="w-fit bg-green-900/80 text-green-200 text-sm py-2.75 px-3">Moisturizer</Badge>
              <Badge className="w-fit bg-green-900/80 text-green-200 text-sm py-2.75 px-3">80 ml</Badge>
            </div>
            <div className="bg-green-200/60 w-full grow text-green-700 p-4 rounded-lg">
              <p className="text-green-800 text-xs font-medium pb-1">Ingredients</p>
              <div className="flex flex-wrap gap-1">
                <Badge className="bg-green-100 text-green-700">Hyaluronic Acid</Badge>
                <Badge className="bg-green-100 text-green-700">Niacinamide</Badge>
                <Badge className="bg-green-100 text-green-700">Vitamin E</Badge>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>
      </Section>

      <Section title="Cards & form" description="Form controls inside nested cards.">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Create account</CardTitle>
              <CardDescription>Enter your details below.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Skin type</Label>
                <Select defaultValue="combination">
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dry">Dry</SelectItem>
                    <SelectItem value="oily">Oily</SelectItem>
                    <SelectItem value="combination">Combination</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" placeholder="Anything else?" />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="terms" />
                <Label htmlFor="terms">Accept terms</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="news" />
                <Label htmlFor="news">Newsletter</Label>
              </div>
            </CardContent>
            <CardFooter className="gap-2">
              <Button>Submit</Button>
              <Button variant="ghost">Cancel</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
              <CardDescription>Tabs, progress and avatars.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Tabs defaultValue="one">
                <TabsList>
                  <TabsTrigger value="one">One</TabsTrigger>
                  <TabsTrigger value="two">Two</TabsTrigger>
                </TabsList>
                <TabsContent value="one">First tab content.</TabsContent>
                <TabsContent value="two">Second tab content.</TabsContent>
              </Tabs>
              <Separator />
              <Progress value={62} />
              <div className="flex gap-2">
                <Avatar>
                  <AvatarFallback>AB</AvatarFallback>
                </Avatar>
                <Avatar>
                  <AvatarFallback>CD</AvatarFallback>
                </Avatar>
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </CardContent>
          </Card>
        </div>
      </Section>

      <Section title="Alert, dialog & tooltip" description="Feedback and overlays.">
        <Alert>
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>This is an alert message.</AlertDescription>
        </Alert>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>
              Open dialog
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dialog title</DialogTitle>
                <DialogDescription>
                  Dialog description goes here.
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" />}>
              Hover me
            </TooltipTrigger>
            <TooltipContent>Tooltip content</TooltipContent>
          </Tooltip>
        </div>
      </Section>
    </main>
  )
}
