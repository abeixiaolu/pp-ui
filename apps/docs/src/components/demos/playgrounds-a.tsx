import { useState } from "react";
import {
  Accordion,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  AspectRatio,
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DirectionProvider,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Field,
  FieldDescription,
  FieldLabel,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
  Label,
} from "@palmpay/ui";
import { SearchIcon } from "@palmpay/icons";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import type { PlaygroundEntry } from "./component-playground";

const CHART_DATA = [
  { month: "Jan", desktop: 186 },
  { month: "Feb", desktop: 305 },
  { month: "Mar", desktop: 237 },
  { month: "Apr", desktop: 173 },
  { month: "May", desktop: 209 },
  { month: "Jun", desktop: 214 },
];

function CalendarPlayground() {
  const [date, setDate] = useState<Date | undefined>(() => new Date());
  return (
    <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border" />
  );
}

function ComboboxPlayground() {
  const frameworks = ["Next.js", "Vite", "Astro", "Remix"];
  return (
    <Combobox items={frameworks}>
      <ComboboxInput placeholder="Select framework..." className="w-60" />
      <ComboboxContent>
        <ComboboxEmpty>No results.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export const PLAYGROUNDS_A: Record<string, PlaygroundEntry> = {
  accordion: {
    render: () => (
      <Accordion
        className="w-full max-w-md"
        defaultValue={["item-1"]}
        items={[
          {
            key: "item-1",
            label: "Is it accessible?",
            children: "Yes. Built on Base UI Accordion primitives.",
          },
          {
            key: "item-2",
            label: "Is it styled?",
            children: "Yes. Styled with shadcn/ui Tailwind v4 tokens.",
          },
        ]}
      />
    ),
    code: `<Accordion\n  defaultValue={["item-1"]}\n  items={[\n    { key: "item-1", label: "Is it accessible?", children: "Yes. Built on Base UI." },\n    { key: "item-2", label: "Is it styled?", children: "Yes. Tailwind v4 tokens." },\n  ]}\n/>`,
  },
  alert: {
    render: () => (
      <Alert className="max-w-md">
        <AlertTitle>Heads up!</AlertTitle>
        <AlertDescription>You can add components using shadcn/ui tokens.</AlertDescription>
      </Alert>
    ),
    code: `<Alert>\n  <AlertTitle>Heads up!</AlertTitle>\n  <AlertDescription>You can add components using shadcn/ui tokens.</AlertDescription>\n</Alert>`,
  },
  "alert-dialog": {
    render: () => (
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="outline" />}>
          Delete Account
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
    code: `<AlertDialog>\n  <AlertDialogTrigger render={<Button variant="outline" />}>Delete Account</AlertDialogTrigger>\n  <AlertDialogContent>...</AlertDialogContent>\n</AlertDialog>`,
  },
  "aspect-ratio": {
    render: () => (
      <div className="w-72">
        <AspectRatio
          ratio={16 / 9}
          className="flex items-center justify-center rounded-md bg-muted text-sm text-muted-foreground"
        >
          16 : 9
        </AspectRatio>
      </div>
    ),
    code: `<AspectRatio ratio={16 / 9} className="rounded-md bg-muted">16 : 9</AspectRatio>`,
  },
  avatar: {
    render: () => (
      <Avatar>
        <AvatarFallback>PP</AvatarFallback>
      </Avatar>
    ),
    code: `<Avatar>\n  <AvatarFallback>PP</AvatarFallback>\n</Avatar>`,
  },
  badge: {
    render: () => (
      <div className="flex flex-wrap items-center gap-2">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="destructive">Destructive</Badge>
      </div>
    ),
    code: `<Badge>Default</Badge>\n<Badge variant="secondary">Secondary</Badge>\n<Badge variant="outline">Outline</Badge>\n<Badge variant="destructive">Destructive</Badge>`,
  },
  breadcrumb: {
    render: () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Components</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
    code: `<Breadcrumb>\n  <BreadcrumbList>\n    <BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>`,
  },
  button: {
    render: () => (
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg">Large (40px)</Button>
        <Button>Default (34px)</Button>
        <Button size="sm">Small (24px)</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
      </div>
    ),
    code: `<Button size="lg">Large (40px)</Button>\n<Button>Default (34px)</Button>\n<Button size="sm">Small (24px)</Button>\n<Button variant="outline">Outline</Button>`,
  },
  "button-group": {
    render: () => (
      <ButtonGroup>
        <Button variant="outline">Left</Button>
        <Button variant="outline">Center</Button>
        <Button variant="outline">Right</Button>
      </ButtonGroup>
    ),
    code: `<ButtonGroup>\n  <Button variant="outline">Left</Button>\n  <Button variant="outline">Center</Button>\n  <Button variant="outline">Right</Button>\n</ButtonGroup>`,
  },
  calendar: {
    render: () => <CalendarPlayground />,
    code: `<Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border" />`,
  },
  card: {
    render: () => (
      <Card className="w-80">
        <CardHeader>
          <CardTitle>Create project</CardTitle>
          <CardDescription>Deploy your new project in one click.</CardDescription>
        </CardHeader>
        <CardContent>
          <Input placeholder="Project name" />
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="outline">Cancel</Button>
          <Button>Deploy</Button>
        </CardFooter>
      </Card>
    ),
    code: `<Card className="w-80">\n  <CardHeader>\n    <CardTitle>Create project</CardTitle>\n    <CardDescription>Deploy your new project in one click.</CardDescription>\n  </CardHeader>\n  <CardContent><Input placeholder="Project name" /></CardContent>\n  <CardFooter><Button>Deploy</Button></CardFooter>\n</Card>`,
  },
  carousel: {
    render: () => (
      <Carousel className="w-full max-w-xs">
        <CarouselContent>
          {[1, 2, 3].map((n) => (
            <CarouselItem key={n}>
              <Card>
                <CardContent className="flex aspect-square items-center justify-center p-6 text-2xl font-semibold">
                  {n}
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    ),
    code: `<Carousel className="w-full max-w-xs">\n  <CarouselContent>\n    <CarouselItem>1</CarouselItem>\n  </CarouselContent>\n  <CarouselPrevious />\n  <CarouselNext />\n</Carousel>`,
  },
  chart: {
    render: () => (
      <ChartContainer
        config={{ desktop: { label: "Desktop", color: "var(--chart-1)" } }}
        className="h-52 w-full max-w-md"
      >
        <BarChart accessibilityLayer data={CHART_DATA}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        </BarChart>
      </ChartContainer>
    ),
    code: `<ChartContainer config={{ desktop: { label: "Desktop", color: "var(--chart-1)" } }} className="h-52 w-full">\n  <BarChart data={data}>\n    <CartesianGrid vertical={false} />\n    <XAxis dataKey="month" tickLine={false} axisLine={false} />\n    <ChartTooltip content={<ChartTooltipContent />} />\n    <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />\n  </BarChart>\n</ChartContainer>`,
  },
  checkbox: {
    render: () => (
      <div className="flex items-center gap-2">
        <Checkbox id="terms" defaultChecked />
        <Label htmlFor="terms">Accept terms and conditions</Label>
      </div>
    ),
    code: `<div className="flex items-center gap-2">\n  <Checkbox id="terms" defaultChecked />\n  <Label htmlFor="terms">Accept terms and conditions</Label>\n</div>`,
  },
  collapsible: {
    render: () => (
      <Collapsible className="w-72 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">3 repositories</span>
          <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
            Toggle
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="rounded-md border px-3 py-2 text-sm">
          @palmpay/ui
        </CollapsibleContent>
      </Collapsible>
    ),
    code: `<Collapsible>\n  <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>Toggle</CollapsibleTrigger>\n  <CollapsibleContent>@palmpay/ui</CollapsibleContent>\n</Collapsible>`,
  },
  combobox: {
    render: () => <ComboboxPlayground />,
    code: `<Combobox items={["Next.js", "Vite", "Astro"]}>\n  <ComboboxInput placeholder="Select framework..." />\n  <ComboboxContent><ComboboxList>...</ComboboxList></ComboboxContent>\n</Combobox>`,
  },
  command: {
    render: () => (
      <Command className="w-80 rounded-lg border shadow-sm">
        <CommandInput placeholder="Type a command..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem>Calendar</CommandItem>
            <CommandItem>Search Emoji</CommandItem>
            <CommandItem>Settings</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    ),
    code: `<Command className="rounded-lg border">\n  <CommandInput placeholder="Type a command..." />\n  <CommandList><CommandGroup heading="Suggestions"><CommandItem>Calendar</CommandItem></CommandGroup></CommandList>\n</Command>`,
  },
  "context-menu": {
    render: () => (
      <ContextMenu>
        <ContextMenuTrigger className="flex h-28 w-64 items-center justify-center rounded-md border border-dashed text-sm">
          Right click here
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Profile</ContextMenuItem>
          <ContextMenuItem>Billing</ContextMenuItem>
          <ContextMenuItem>Settings</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ),
    code: `<ContextMenu>\n  <ContextMenuTrigger>Right click here</ContextMenuTrigger>\n  <ContextMenuContent><ContextMenuItem>Profile</ContextMenuItem></ContextMenuContent>\n</ContextMenu>`,
  },
  dialog: {
    render: () => (
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Open Dialog</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Make changes to your profile here.</DialogDescription>
          </DialogHeader>
          <Input defaultValue="PalmPay" />
          <DialogFooter>
            <Button>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
    code: `<Dialog>\n  <DialogTrigger render={<Button variant="outline" />}>Open Dialog</DialogTrigger>\n  <DialogContent>...</DialogContent>\n</Dialog>`,
  },
  direction: {
    render: () => (
      <DirectionProvider direction="rtl">
        <div className="rounded-md border px-4 py-2 text-sm">RTL Direction Context</div>
      </DirectionProvider>
    ),
    code: `<DirectionProvider direction="rtl">\n  <div>RTL Direction Context</div>\n</DirectionProvider>`,
  },
  drawer: {
    render: () => (
      <Drawer showSwipeHandle>
        <DrawerTrigger render={<Button variant="outline" />}>Open Drawer</DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto w-full max-w-sm">
            <DrawerHeader>
              <DrawerTitle>Edit profile</DrawerTitle>
              <DrawerDescription>Make changes to your profile here.</DrawerDescription>
            </DrawerHeader>
            <div className="space-y-3 p-4">
              <div className="space-y-1.5">
                <Label htmlFor="drawer-name">Name</Label>
                <Input id="drawer-name" defaultValue="PalmPay" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="drawer-email">Email</Label>
                <Input id="drawer-email" defaultValue="design@palmpay.com" />
              </div>
            </div>
            <DrawerFooter>
              <Button>Save changes</Button>
              <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    ),
    code: `<Drawer showSwipeHandle>\n  <DrawerTrigger render={<Button variant="outline" />}>Open Drawer</DrawerTrigger>\n  <DrawerContent>\n    <div className="mx-auto w-full max-w-sm">\n      <DrawerHeader>\n        <DrawerTitle>Edit profile</DrawerTitle>\n        <DrawerDescription>Make changes to your profile here.</DrawerDescription>\n      </DrawerHeader>\n      <div className="p-4">...</div>\n      <DrawerFooter>\n        <Button>Save changes</Button>\n        <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>\n      </DrawerFooter>\n    </div>\n  </DrawerContent>\n</Drawer>`,
  },
  "dropdown-menu": {
    render: () => (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>Open Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Profile</DropdownMenuItem>
          <DropdownMenuItem>Settings</DropdownMenuItem>
          <DropdownMenuItem>Logout</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    code: `<DropdownMenu>\n  <DropdownMenuTrigger render={<Button variant="outline" />}>Open Menu</DropdownMenuTrigger>\n  <DropdownMenuContent><DropdownMenuItem>Profile</DropdownMenuItem></DropdownMenuContent>\n</DropdownMenu>`,
  },
  empty: {
    render: () => (
      <Empty className="max-w-sm border">
        <EmptyHeader>
          <EmptyTitle>No data yet</EmptyTitle>
          <EmptyDescription>Create your first item to get started.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm">Create Item</Button>
        </EmptyContent>
      </Empty>
    ),
    code: `<Empty>\n  <EmptyHeader>\n    <EmptyTitle>No data yet</EmptyTitle>\n    <EmptyDescription>Create your first item.</EmptyDescription>\n  </EmptyHeader>\n</Empty>`,
  },
  field: {
    render: () => (
      <Field className="w-72">
        <FieldLabel htmlFor="field-email">Email</FieldLabel>
        <Input id="field-email" placeholder="you@palmpay.com" />
        <FieldDescription>We will never share your email.</FieldDescription>
      </Field>
    ),
    code: `<Field>\n  <FieldLabel htmlFor="email">Email</FieldLabel>\n  <Input id="email" placeholder="you@palmpay.com" />\n  <FieldDescription>We will never share your email.</FieldDescription>\n</Field>`,
  },
  "hover-card": {
    render: () => (
      <HoverCard>
        <HoverCardTrigger render={<Button variant="link" />}>@palmpay/ui</HoverCardTrigger>
        <HoverCardContent className="w-64 text-sm">
          Palm UI component library built on Base UI & shadcn/ui.
        </HoverCardContent>
      </HoverCard>
    ),
    code: `<HoverCard>\n  <HoverCardTrigger render={<Button variant="link" />}>@palmpay/ui</HoverCardTrigger>\n  <HoverCardContent>Palm UI component library.</HoverCardContent>\n</HoverCard>`,
  },
  input: {
    render: () => <Input placeholder="Enter your email..." className="w-72" />,
    code: `<Input placeholder="Enter your email..." />`,
  },
  "input-group": {
    render: () => (
      <InputGroup className="w-72">
        <InputGroupAddon>
          <SearchIcon className="size-4" />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search..." />
      </InputGroup>
    ),
    code: `<InputGroup>\n  <InputGroupAddon><SearchIcon /></InputGroupAddon>\n  <InputGroupInput placeholder="Search..." />\n</InputGroup>`,
  },
  "input-otp": {
    render: () => (
      <InputOTP maxLength={6}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    ),
    code: `<InputOTP maxLength={6}>\n  <InputOTPGroup>\n    <InputOTPSlot index={0} />\n    <InputOTPSlot index={1} />\n  </InputOTPGroup>\n</InputOTP>`,
  },
  item: {
    render: () => (
      <Item variant="outline" className="w-80">
        <ItemContent>
          <ItemTitle>Payment Received</ItemTitle>
          <ItemDescription>NGN 12,500 settled to wallet.</ItemDescription>
        </ItemContent>
      </Item>
    ),
    code: `<Item variant="outline">\n  <ItemContent>\n    <ItemTitle>Payment Received</ItemTitle>\n    <ItemDescription>NGN 12,500 settled to wallet.</ItemDescription>\n  </ItemContent>\n</Item>`,
  },
};
