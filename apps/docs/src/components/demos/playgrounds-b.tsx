import {
  Button,
  Kbd,
  Label,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuContent,
  NavigationMenuTrigger,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  RadioGroup,
  RadioGroupItem,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipGroup,
  toast,
  Toaster,
} from "@palmpay/ui";
import {
  BoldIcon,
  HomeIcon,
  ItalicIcon,
  LineChartIcon,
  SettingsIcon,
  UnderlineIcon,
} from "@palmpay/icons";
import type { PlaygroundEntry } from "./component-playground";

const TABLE_INVOICES = [
  { invoice: "INV001", status: "Paid", amount: "$250.00" },
  { invoice: "INV002", status: "Pending", amount: "$150.00" },
  { invoice: "INV003", status: "Unpaid", amount: "$350.00" },
  { invoice: "INV004", status: "Paid", amount: "$450.00" },
  { invoice: "INV005", status: "Paid", amount: "$550.00" },
];

export const PLAYGROUNDS_B: Record<string, PlaygroundEntry> = {
  kbd: {
    render: () => (
      <div className="flex items-center gap-1.5">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </div>
    ),
    code: `<Kbd>⌘</Kbd><Kbd>K</Kbd>`,
  },
  label: {
    render: () => <Label htmlFor="label-demo">Username</Label>,
    code: `<Label htmlFor="username">Username</Label>`,
  },
  menubar: {
    render: () => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New Tab</MenubarItem>
            <MenubarItem>New Window</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
            <MenubarItem>Redo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ),
    code: `<Menubar>\n  <MenubarMenu>\n    <MenubarTrigger>File</MenubarTrigger>\n    <MenubarContent><MenubarItem>New Tab</MenubarItem></MenubarContent>\n  </MenubarMenu>\n</Menubar>`,
  },
  "navigation-menu": {
    render: () => (
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-80 grid-cols-2 gap-1">
                {["Introduction", "Installation", "Theming", "Icons"].map((title) => (
                  <li key={title}>
                    <NavigationMenuLink href="#">{title}</NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#">Docs</NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#">Components</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    ),
    code: `<NavigationMenu>\n  <NavigationMenuList>\n    <NavigationMenuItem>\n      <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>\n      <NavigationMenuContent>\n        <ul className="grid w-80 grid-cols-2 gap-1">\n          <li><NavigationMenuLink href="#">Introduction</NavigationMenuLink></li>\n          <li><NavigationMenuLink href="#">Installation</NavigationMenuLink></li>\n        </ul>\n      </NavigationMenuContent>\n    </NavigationMenuItem>\n    <NavigationMenuItem><NavigationMenuLink href="#">Docs</NavigationMenuLink></NavigationMenuItem>\n  </NavigationMenuList>\n</NavigationMenu>`,
  },
  pagination: {
    render: () => (
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#" isActive>
              1
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#">2</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    ),
    code: `<Pagination>\n  <PaginationContent>\n    <PaginationItem><PaginationPrevious href="#" /></PaginationItem>\n    <PaginationItem><PaginationLink href="#" isActive>1</PaginationLink></PaginationItem>\n    <PaginationItem><PaginationNext href="#" /></PaginationItem>\n  </PaginationContent>\n</Pagination>`,
  },
  popover: {
    render: () => (
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>Open Popover</PopoverTrigger>
        <PopoverContent className="w-64 text-sm">
          Place content for the popover here.
        </PopoverContent>
      </Popover>
    ),
    code: `<Popover>\n  <PopoverTrigger render={<Button variant="outline" />}>Open Popover</PopoverTrigger>\n  <PopoverContent>Place content here.</PopoverContent>\n</Popover>`,
  },
  progress: {
    render: () => <Progress value={66} className="w-64" />,
    code: `<Progress value={66} className="w-64" />`,
  },
  "radio-group": {
    render: () => (
      <RadioGroup defaultValue="comfortable">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="default" id="r1" />
          <Label htmlFor="r1">Default</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="comfortable" id="r2" />
          <Label htmlFor="r2">Comfortable</Label>
        </div>
      </RadioGroup>
    ),
    code: `<RadioGroup defaultValue="comfortable">\n  <div className="flex items-center gap-2"><RadioGroupItem value="default" id="r1" /><Label htmlFor="r1">Default</Label></div>\n</RadioGroup>`,
  },
  resizable: {
    render: () => (
      <ResizablePanelGroup orientation="horizontal" className="h-28 max-w-md rounded-lg border">
        <ResizablePanel defaultSize={50}>
          <div className="flex h-full items-center justify-center p-4 text-sm">One</div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={50}>
          <div className="flex h-full items-center justify-center p-4 text-sm">Two</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    ),
    code: `<ResizablePanelGroup orientation="horizontal">\n  <ResizablePanel defaultSize={50}>One</ResizablePanel>\n  <ResizableHandle withHandle />\n  <ResizablePanel defaultSize={50}>Two</ResizablePanel>\n</ResizablePanelGroup>`,
  },
  "scroll-area": {
    render: () => (
      <ScrollArea className="h-36 w-64 rounded-md border p-3 text-sm">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="py-1">
            Transaction #{1000 + i}
          </div>
        ))}
      </ScrollArea>
    ),
    code: `<ScrollArea className="h-36 w-64 rounded-md border p-3">...</ScrollArea>`,
  },
  select: {
    render: () => (
      <Select defaultValue="apple">
        <SelectTrigger className="w-56">
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="orange">Orange</SelectItem>
        </SelectContent>
      </Select>
    ),
    code: `<Select defaultValue="apple">\n  <SelectTrigger className="w-56"><SelectValue placeholder="Select a fruit" /></SelectTrigger>\n  <SelectContent><SelectItem value="apple">Apple</SelectItem></SelectContent>\n</Select>`,
  },
  separator: {
    render: () => (
      <div className="w-64 space-y-2 text-sm">
        <div>Palm UI</div>
        <Separator />
        <div className="text-tertiary">Design System</div>
      </div>
    ),
    code: `<div>Palm UI</div>\n<Separator />\n<div>Design System</div>`,
  },
  sheet: {
    render: () => (
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>Open Sheet</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit settings</SheetTitle>
            <SheetDescription>Update your workspace preferences.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    ),
    code: `<Sheet>\n  <SheetTrigger render={<Button variant="outline" />}>Open Sheet</SheetTrigger>\n  <SheetContent>...</SheetContent>\n</Sheet>`,
  },
  sidebar: {
    render: () => (
      <div className="h-60 w-full max-w-lg overflow-hidden rounded-lg border">
        <SidebarProvider className="h-full min-h-0">
          <Sidebar collapsible="none" className="h-full w-44 border-r">
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive>
                      <HomeIcon className="size-4" />
                      <span>Overview</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <LineChartIcon className="size-4" />
                      <span>Analytics</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <SettingsIcon className="size-4" />
                      <span>Settings</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <SidebarInset className="flex flex-1 flex-col p-4">
            <div className="text-sm font-medium">Overview</div>
            <p className="mt-1 text-xs text-tertiary">
              Main workspace area alongside the sidebar navigation.
            </p>
          </SidebarInset>
        </SidebarProvider>
      </div>
    ),
    code: `<SidebarProvider>\n  <Sidebar collapsible="none" className="border-r">\n    <SidebarContent>...</SidebarContent>\n  </Sidebar>\n  <SidebarInset className="p-4">Main area</SidebarInset>\n</SidebarProvider>`,
  },
  skeleton: {
    render: () => (
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    ),
    code: `<Skeleton className="size-10 rounded-full" />\n<Skeleton className="h-4 w-44" />`,
  },
  slider: {
    render: () => <Slider defaultValue={[50]} max={100} step={1} className="w-64" />,
    code: `<Slider defaultValue={[50]} max={100} step={1} />`,
  },
  spinner: {
    render: () => <Spinner className="size-5" />,
    code: `<Spinner className="size-5" />`,
  },
  switch: {
    render: () => (
      <div className="flex items-center gap-2">
        <Switch id="airplane" defaultChecked />
        <Label htmlFor="airplane">Airplane Mode</Label>
      </div>
    ),
    code: `<div className="flex items-center gap-2">\n  <Switch id="airplane" defaultChecked />\n  <Label htmlFor="airplane">Airplane Mode</Label>\n</div>`,
  },
  table: {
    render: () => (
      <Table className="max-w-md">
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TABLE_INVOICES.map((row) => (
            <TableRow key={row.invoice}>
              <TableCell className="font-medium">{row.invoice}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell className="text-right">{row.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    code: `const invoices = [\n${TABLE_INVOICES.map((r) => `  { invoice: "${r.invoice}", status: "${r.status}", amount: "${r.amount}" },`).join("\n")}\n];\n\n<Table>\n  <TableHeader>\n    <TableRow>\n      <TableHead>Invoice</TableHead>\n      <TableHead>Status</TableHead>\n      <TableHead className="text-right">Amount</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    {invoices.map((row) => (\n      <TableRow key={row.invoice}>\n        <TableCell className="font-medium">{row.invoice}</TableCell>\n        <TableCell>{row.status}</TableCell>\n        <TableCell className="text-right">{row.amount}</TableCell>\n      </TableRow>\n    ))}\n  </TableBody>\n</Table>`,
  },
  tabs: {
    render: () => (
      <Tabs defaultValue="account" className="w-80">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsContent value="account" className="rounded-md border p-3 text-sm">
          Account settings content.
        </TabsContent>
        <TabsContent value="password" className="rounded-md border p-3 text-sm">
          Password settings content.
        </TabsContent>
      </Tabs>
    ),
    code: `<Tabs defaultValue="account">\n  <TabsList>\n    <TabsTrigger value="account">Account</TabsTrigger>\n    <TabsTrigger value="password">Password</TabsTrigger>\n  </TabsList>\n  <TabsContent value="account">Account settings</TabsContent>\n</Tabs>`,
  },
  textarea: {
    render: () => <Textarea placeholder="Type your message here..." className="w-72" />,
    code: `<Textarea placeholder="Type your message here..." />`,
  },
  toast: {
    render: () => (
      <>
        <Toaster position="top" />
        <Button variant="outline" onClick={() => toast.success({ title: "保存成功" })}>
          显示 Toast
        </Button>
      </>
    ),
    code: `<Toaster position="top" />\n<Button onClick={() => toast.success({ title: "保存成功" })}>显示 Toast</Button>`,
  },
  toggle: {
    render: () => (
      <Toggle aria-label="Toggle bold">
        <BoldIcon className="size-4" />
      </Toggle>
    ),
    code: `<Toggle aria-label="Toggle bold"><BoldIcon /></Toggle>`,
  },
  "toggle-group": {
    render: () => (
      <ToggleGroup>
        <ToggleGroupItem value="bold" aria-label="Bold">
          <BoldIcon className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <ItalicIcon className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline">
          <UnderlineIcon className="size-4" />
        </ToggleGroupItem>
      </ToggleGroup>
    ),
    code: `<ToggleGroup>\n  <ToggleGroupItem value="bold"><BoldIcon /></ToggleGroupItem>\n  <ToggleGroupItem value="italic"><ItalicIcon /></ToggleGroupItem>\n</ToggleGroup>`,
  },
  tooltip: {
    render: () => (
      <TooltipGroup>
        <div className="flex items-center gap-1">
          <Tooltip content="加粗" shortcut="⌘B">
            <Button variant="outline" aria-label="Bold">
              <BoldIcon className="size-4" />
            </Button>
          </Tooltip>
          <Tooltip content="斜体" shortcut="⌘I">
            <Button variant="outline" aria-label="Italic">
              <ItalicIcon className="size-4" />
            </Button>
          </Tooltip>
          <Tooltip content="下划线" shortcut="⌘U">
            <Button variant="outline" aria-label="Underline">
              <UnderlineIcon className="size-4" />
            </Button>
          </Tooltip>
        </div>
      </TooltipGroup>
    ),
    code: `<TooltipGroup>\n  <Tooltip content="加粗" shortcut="⌘B"><Button aria-label="Bold"><BoldIcon /></Button></Tooltip>\n  <Tooltip content="斜体" shortcut="⌘I"><Button aria-label="Italic"><ItalicIcon /></Button></Tooltip>\n  <Tooltip content="下划线" shortcut="⌘U"><Button aria-label="Underline"><UnderlineIcon /></Button></Tooltip>\n</TooltipGroup>`,
  },
};
