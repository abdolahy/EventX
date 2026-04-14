# Eventix Frontend Component Guide

A beginner-friendly guide to understanding the Eventix frontend structure.

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Landing page (home)
│   ├── events/            # Events browsing and details
│   ├── login/             # Login page
│   ├── signup/            # User and organization signup
│   ├── organizations/     # Organizations listing
│   └── dashboard/         # Organization dashboard
│
├── components/            # Reusable React components
│   ├── ui/               # Basic UI components (buttons, cards, etc.)
│   ├── landing/          # Landing page specific components
│   │   ├── Navbar.tsx    # Navigation bar
│   │   ├── Footer.tsx    # Footer
│   │   └── sections/     # Landing page sections
│   │       ├── HeroSection.tsx
│   │       ├── AboutSection.tsx
│   │       ├── EventCarousel/    # Featured events carousel (modular)
│   │       └── RegistrationSection.tsx
│   └── event-card.tsx    # Event display card
│
├── contexts/             # React Context providers
│   └── AuthContext.tsx   # Authentication state management
│
├── lib/                  # Utility functions and API calls
│   └── api.ts           # Backend API integration
│
└── providers/           # App-level providers
    └── Providers.tsx    # Wraps app with necessary providers
```

## 🎨 Design System

### Colors
- **Background**: `#0A0F1C` (Dark blue)
- **Primary**: `#FFD700` (Gold/Yellow)
- **Secondary**: `#FF6B35` (Orange)
- **Text**: White with varying opacity

### Components
- **Glass Cards**: Semi-transparent cards with backdrop blur
- **Gradient Buttons**: Yellow to orange gradient
- **Rounded Corners**: `rounded-3xl` for modern look

## 🧩 Key Components

### 1. EventCarousel (Modular Example)
Located in: `components/landing/sections/EventCarousel/`

**Structure:**
- `index.tsx` - Main component that orchestrates everything
- `CarouselImage.tsx` - Handles image display and navigation
- `EventInfo.tsx` - Displays event details
- `data.ts` - Sample event data
- `types.ts` - TypeScript interfaces

**Why modular?**
- Easy to understand - each file has one clear purpose
- Easy to maintain - changes are isolated
- Easy to test - small, focused components
- Easy to reuse - components can be used elsewhere

### 2. Navbar
Located in: `components/landing/Navbar.tsx`

**Features:**
- Shows different links based on login state
- Logout button for authenticated users
- Mobile responsive menu
- Smooth scroll to sections

### 3. Event Card
Located in: `components/event-card.tsx`

**Displays:**
- Event image
- Title and description
- Location and date
- Attendee count
- "Book Now" button

## 🔄 Data Flow

### Authentication Flow
```
User Login → AuthContext → useAuth hook → Components update
```

### Page Navigation
```
User clicks link → Next.js router → New page loads (SSR)
```

## 📝 Common Patterns

### 1. Client Components
Use `"use client"` at the top when component needs:
- React hooks (useState, useEffect)
- User interactions (onClick, onChange)
- Browser APIs

```tsx
"use client";

import { useState } from "react";

export function MyComponent() {
  const [count, setCount] = useState(0);
  // ...
}
```

### 2. Server Components
Default in Next.js 14+. No `"use client"` needed.
Good for:
- Static content
- Data fetching
- SEO-friendly pages

### 3. Using Contexts
```tsx
import { useAuth } from "@/contexts/AuthContext";

function MyComponent() {
  const { user, signOut } = useAuth();
  
  if (!user) return <div>Please login</div>;
  
  return <button onClick={signOut}>Logout</button>;
}
```

## 🎯 Best Practices

### 1. Component Size
- **Keep components under 200 lines**
- If longer, break into smaller components
- Each component should have one clear purpose

### 2. File Organization
```
ComponentName/
├── index.tsx          # Main component
├── SubComponent.tsx   # Child components
├── types.ts          # TypeScript types
├── data.ts           # Static data
└── utils.ts          # Helper functions
```

### 3. Naming Conventions
- **Components**: PascalCase (e.g., `EventCard.tsx`)
- **Utilities**: camelCase (e.g., `formatDate.ts`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_URL`)

### 4. Imports
```tsx
// External libraries first
import { useState } from "react";
import Link from "next/link";

// Internal components
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/event-card";

// Types and utilities
import { FeaturedEvent } from "./types";
import { formatDate } from "@/lib/utils";
```

## 🚀 Adding a New Component

### Step 1: Create the component file
```tsx
// src/components/MyNewComponent.tsx
"use client"; // Only if needed

import { Button } from "@/components/ui/button";

interface MyNewComponentProps {
  title: string;
  onClick: () => void;
}

/**
 * Brief description of what this component does
 */
export function MyNewComponent({ title, onClick }: MyNewComponentProps) {
  return (
    <div className="p-4 glass-card rounded-3xl">
      <h2 className="text-white text-2xl mb-4">{title}</h2>
      <Button onClick={onClick}>Click me</Button>
    </div>
  );
}
```

### Step 2: Use it in a page
```tsx
// src/app/my-page/page.tsx
import { MyNewComponent } from "@/components/MyNewComponent";

export default function MyPage() {
  const handleClick = () => {
    console.log("Button clicked!");
  };

  return (
    <div>
      <MyNewComponent title="Hello" onClick={handleClick} />
    </div>
  );
}
```

## 🔧 Common Tasks

### Update Event Data
Edit: `components/landing/sections/EventCarousel/data.ts`

### Change Navigation Links
Edit: `components/landing/Navbar.tsx` (navLinks array)

### Modify Colors
Edit: `app/globals.css` (CSS variables)

### Add New Page
Create: `app/my-page/page.tsx`

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 💡 Tips for Beginners

1. **Start Small**: Understand one component at a time
2. **Read Comments**: Components have helpful comments explaining their purpose
3. **Use TypeScript**: It helps catch errors early
4. **Check Console**: Browser console shows helpful error messages
5. **Ask Questions**: Code should be self-explanatory, if not, improve it!

## 🐛 Debugging

### Component not showing?
- Check if it's exported correctly
- Verify import path is correct
- Look for TypeScript errors

### Styles not applying?
- Check className spelling
- Verify Tailwind classes are valid
- Check if parent has conflicting styles

### Data not loading?
- Check browser console for errors
- Verify API endpoint is correct
- Check if data structure matches TypeScript types
