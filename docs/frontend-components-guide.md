# Frontend Components Guide

Complete guide to the React components in the UBook frontend.

## Component Organization

```
src/components/
├── landing/           # Landing page sections
│   ├── Navbar.tsx
│   ├── HeroSection.tsx
│   ├── FeaturesSection.tsx
│   ├── CategoriesSection.tsx
│   ├── CTASection.tsx
│   ├── Footer.tsx
│   └── index.ts       # Barrel exports
└── ui/               # shadcn/ui components
    ├── button.tsx
    ├── card.tsx
    ├── input.tsx
    └── ... (20+ components)
```

---

## Landing Page Components

### Navbar (`@/components/landing/Navbar.tsx`)

**Purpose:** Main navigation bar with responsive mobile menu and notifications.

**Key Features:**
- Dynamic navigation links based on authentication
- Notification bell with real-time unread count
- Mobile hamburger menu
- Sign out functionality

**Props:** None (uses `useAuth()` context)

**State:**
```typescript
mobileOpen: boolean           // Mobile menu toggle
notificationsOpen: boolean   // Notification dropdown
notifications: BackendNotification[]
unreadCount: number
```

**Hooks Used:**
- `useAuth()` - User state and signOut
- `useRouter()` - Navigation
- `usePathname()` - Active link detection

**Refresh Logic:**
```typescript
// Polls every 8 seconds for new notifications
const intervalId = window.setInterval(refreshNotifications, 8000);
```

**Conditional Links:**
```typescript
const links = [
  { label: "Discover", path: "/events" },
  ...(user ? [
    { label: "My Events", path: "/dashboard" },
    { label: "Messages", path: "/messages" },
    { label: "Profile", path: "/profile" },
    { label: "Organisations", path: "/dashboard/org" },
  ] : []),
];
```

---

### HeroSection (`@/components/landing/HeroSection.tsx`)

**Purpose:** Homepage hero with call-to-action.

**Features:**
- Animated background elements (Framer Motion)
- Gradient text effects
- CTA buttons linking to events/signup

---

### FeaturesSection (`@/components/landing/FeaturesSection.tsx`)

**Purpose:** Display featured events on homepage.

**Data Flow:**
```
page.tsx (Server Component)
  ↓ fetch featured events
HeroSection
  ↓ pass events as props
FeaturesSection
  ↓ render EventCard components
```

---

### CTASection (`@/components/landing/CTASection.tsx`)

**Purpose:** Call-to-action section for organizers.

**Content:** "Become an Organizer" promotional section.

---

### Footer (`@/components/landing/Footer.tsx`)

**Purpose:** Site footer with links and copyright.

---

## UI Components (shadcn/ui)

All UI components are from **shadcn/ui** with Radix UI primitives. Use the `cn()` utility for class merging.

### Button (`@/components/ui/button.tsx`)

**Variants:**
```typescript
variant: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
size: "default" | "sm" | "lg" | "icon"
```

**Usage:**
```tsx
import { Button } from "@/components/ui/button";

<Button variant="default" size="lg">Primary</Button>
<Button variant="outline" size="sm">Secondary</Button>
<Button variant="ghost">Subtle</Button>
<Button variant="destructive">Danger</Button>
```

**With Icons:**
```tsx
<Button>
  <Plus className="mr-2 h-4 w-4" />
  Add Event
</Button>
```

---

### Card (`@/components/ui/card.tsx`)

**Components:**
```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>
```

---

### Input (`@/components/ui/input.tsx`)

**Usage:**
```tsx
import { Input } from "@/components/ui/input";

// Basic
<Input placeholder="Enter email" />

// With React Hook Form
<Input {...register("email")} />

// Error state
<Input className="border-red-500" />
```

---

### Select (`@/components/ui/select.tsx`)

**Usage:**
```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

<Select onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue placeholder="Select type" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="PUBLIC">Public</SelectItem>
    <SelectItem value="PRIVATE">Private</SelectItem>
  </SelectContent>
</Select>
```

---

### Dialog (`@/components/ui/dialog.tsx`)

**Usage:**
```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

<Dialog>
  <DialogTrigger>Open</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Are you sure?</DialogTitle>
      <DialogDescription>
        This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>
```

---

### Toast/Sonner (`sonner` package)

**Usage:**
```tsx
import { toast } from "sonner";

// Success
toast.success("Event created successfully!");

// Error
toast.error(error.message || "Failed to create event");

// Promise
toast.promise(saveEvent(), {
  loading: "Creating event...",
  success: "Event created!",
  error: "Failed to create event",
});
```

---

### Badge (`@/components/ui/badge.tsx`)

**Variants:** `default`, `secondary`, `destructive`, `outline`

**Usage:**
```tsx
import { Badge } from "@/components/ui/badge";

<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Danger</Badge>
<Badge variant="outline">Outline</Badge>
```

---

### Textarea (`@/components/ui/textarea.tsx`)

**Usage:**
```tsx
import { Textarea } from "@/components/ui/textarea";

<Textarea 
  placeholder="Enter description"
  {...register("description")}
/>
```

---

### Label (`@/components/ui/label.tsx`)

**Usage:**
```tsx
import { Label } from "@/components/ui/label";

<div>
  <Label htmlFor="email">Email</Label>
  <Input id="email" />
</div>
```

---

### Avatar (`@/components/ui/avatar.tsx`)

**Usage:**
```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

<Avatar>
  <AvatarImage src={user.avatarUrl} alt={user.username} />
  <AvatarFallback>{user.firstName[0]}{user.lastName[0]}</AvatarFallback>
</Avatar>
```

---

### Tooltip (`@/components/ui/tooltip.tsx`)

**Usage:**
```tsx
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger>Hover me</TooltipTrigger>
    <TooltipContent>
      <p>Tooltip text</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

**Note:** `TooltipProvider` is already included in `Providers.tsx`, so you only need `Tooltip`, `TooltipTrigger`, and `TooltipContent`.

---

### Skeleton (`@/components/ui/skeleton.tsx`)

**Usage:**
```tsx
import { Skeleton } from "@/components/ui/skeleton";

// Loading state
<div className="space-y-2">
  <Skeleton className="h-4 w-[250px]" />
  <Skeleton className="h-4 w-[200px]" />
</div>
```

---

### Separator (`@/components/ui/separator.tsx`)

**Usage:**
```tsx
import { Separator } from "@/components/ui/separator";

<Separator />
<Separator orientation="vertical" />
```

---

### ScrollArea (`@/components/ui/scroll-area.tsx`)

**Usage:**
```tsx
import { ScrollArea } from "@/components/ui/scroll-area";

<ScrollArea className="h-[200px]">
  {/* Content */}
</ScrollArea>
```

---

### Tabs (`@/components/ui/tabs.tsx`)

**Usage:**
```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

<Tabs defaultValue="account">
  <TabsList>
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account settings</TabsContent>
  <TabsContent value="password">Password settings</TabsContent>
</Tabs>
```

---

### DropdownMenu (`@/components/ui/dropdown-menu.tsx`)

**Usage:**
```tsx
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

<DropdownMenu>
  <DropdownMenuTrigger>Open</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>My Account</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuItem>Settings</DropdownMenuItem>
    <DropdownMenuItem>Logout</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

---

## Common Component Patterns

### Form with Validation

```tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data);
      toast.success("Logged in!");
    } catch (error) {
      toast.error("Login failed");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" {...register("email")} />
        {errors.email && (
          <p className="text-sm text-red-500">{errors.email.message}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" {...register("password")} />
      </div>
      
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Loading..." : "Login"}
      </Button>
    </form>
  );
}
```

---

### Data Loading with Skeleton

```tsx
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { eventsApi } from "@/lib/api";

export function EventList() {
  const { data: events, isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: () => eventsApi.list(),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div>
      {events?.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}
```

---

### Protected Component

```tsx
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function ProtectedComponent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
```

---

### Organizer-Only Component

```tsx
import { useAuth } from "@/contexts/AuthContext";

export function OrganizerOnly({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user?.isOrganizer) {
    return (
      <div className="p-4 text-center">
        <p>Only organizers can access this feature.</p>
        <a href="/dashboard/org" className="text-blue-500">
          Become an organizer
        </a>
      </div>
    );
  }

  return <>{children}</>;
}
```

---

### Banned User Screen

```tsx
import { useAuth } from "@/contexts/AuthContext";

export function BannedCheck({ children }: { children: React.ReactNode }) {
  const { isBanned } = useAuth();

  if (isBanned) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Account Suspended</h1>
          <p>Your account has been banned. Contact support for assistance.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
```

---

## Icon Library (Lucide React)

All icons from `lucide-react`:

```tsx
import {
  Bell,           // Notifications
  Calendar,       // Events
  Clock,          // Time
  MapPin,         // Location
  Users,          // Attendees
  Tag,            // Tags
  Search,         // Search
  Plus,           // Add
  Trash,          // Delete
  Edit,           // Edit
  Check,          // Confirm
  X,              // Close/Cancel
  Menu,           // Mobile menu
  Loader2,        // Loading spinner
  MessageSquare,  // Messages
  Heart,          // Like
  Share,          // Share
  Filter,         // Filter
  ChevronDown,    // Dropdown
  ArrowLeft,      // Back
  LogOut,         // Sign out
  User,           // Profile
  Settings,       // Settings
  MoreHorizontal, // More options
  Flag,           // Report
  Ban,            // Ban
  CheckCheck,     // Mark all read
} from "lucide-react";
```

---

## Styling Utilities

### cn() Helper

Merge Tailwind classes with conditional logic:

```tsx
import { cn } from "@/lib/utils";

// Basic merging
className={cn("px-4 py-2", "bg-blue-500")}  // "px-4 py-2 bg-blue-500"

// Conditional
className={cn(
  "px-4 py-2",
  isActive && "bg-blue-500",
  isDisabled && "opacity-50"
)}

// Merging with overrides
className={cn("px-4 py-2 bg-red-500", className)}  // Allows overriding
```

---

### Common Tailwind Patterns

```typescript
// Container
"min-h-full flex flex-col"

// Card
"bg-white dark:bg-gray-900 rounded-lg shadow-md p-6"

// Button variants
"bg-primary text-primary-foreground hover:bg-primary/90"
"bg-secondary text-secondary-foreground hover:bg-secondary/80"

// Responsive grid
"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"

// Typography
"text-2xl font-bold text-gray-900"
"text-sm text-muted-foreground"

// Spacing
"space-y-4"    // Vertical spacing
"space-x-2"    // Horizontal spacing
"gap-4"        // Flex/grid gap

// Flexbox
"flex items-center justify-between"
"flex-1"       // Fill remaining space

// Positioning
"relative"     // For absolute children
"sticky top-0" // Sticky header

// Transitions
"transition-colors duration-200"
"hover:bg-gray-100"

// Focus states
"focus:outline-none focus:ring-2 focus:ring-blue-500"

// Disabled states
"disabled:opacity-50 disabled:cursor-not-allowed"
```

---

## Animation with Framer Motion

```tsx
import { motion } from "framer-motion";

// Fade in
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>

// Slide up
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.2 }}
>
  Content
</motion.div>

// Stagger children
<motion.div
  initial="hidden"
  animate="visible"
  variants={{
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }}
>
  {items.map(item => (
    <motion.div key={item.id} variants={{
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0 }
    }}>
      {item.name}
    </motion.div>
  ))}
</motion.div>

// Hover effects
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
  Click me
</motion.button>
```

---

## Best Practices

1. **Always use shadcn/ui components** instead of raw HTML elements for consistency
2. **Use `cn()`** for all className merging
3. **Add loading states** with Skeleton for all data fetching
4. **Handle errors** with toast notifications
5. **Use React Hook Form + Zod** for all forms
6. **Check auth status** with `useAuth()` before showing protected content
7. **Use TanStack Query** for server state management
8. **Keep components small** - split when they exceed ~100 lines
9. **Use barrel exports** (`index.ts`) for clean imports
10. **Add JSDoc comments** for complex component props
