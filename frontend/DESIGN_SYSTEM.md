# Eventix Design System

## 🎨 Color Palette

### Primary Colors
```css
--bg-dark: #0A0F1C          /* Main background */
--bg-gradient-start: #0d1220 /* Gradient start */
--bg-gradient-end: #1a0f2e   /* Gradient end */

--primary-yellow: #FFD700    /* Gold/Yellow */
--primary-orange: #FF6B35    /* Orange */
--accent-blue: #00D9FF       /* Cyan blue */
--accent-purple: #A855F7     /* Purple */
```

### Text Colors
```css
--text-white: #FFFFFF
--text-white-60: rgba(255, 255, 255, 0.6)
--text-white-40: rgba(255, 255, 255, 0.4)
--text-white-20: rgba(255, 255, 255, 0.2)
```

## 📐 Typography

### Headings
```tsx
// Hero/Main Headings (Landing pages)
className="text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight"

// Section Headings
className="text-4xl md:text-5xl font-bold text-white tracking-tight"

// Card Headings
className="text-2xl md:text-3xl font-bold text-white"

// Subsection Headings
className="text-xl font-bold text-white"
```

### Body Text
```tsx
// Large body
className="text-xl text-white/60"

// Regular body
className="text-base text-white/60"

// Small text
className="text-sm text-white/50"
```

### Gradient Text
```tsx
className="gradient-text" // Defined in globals.css
// Or inline:
className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] bg-clip-text text-transparent"
```

## 🎴 Components

### Glass Card
```tsx
className="glass-card rounded-3xl border border-white/10 p-6"
```

### Gradient Button (Primary)
```tsx
className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-6 py-3"
```

### Outline Button (Secondary)
```tsx
className="border-white/20 text-white hover:bg-white/10 rounded-full px-6 py-3"
```

### Badge
```tsx
// Success
className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 px-3 py-1 rounded-full text-xs"

// Warning
className="bg-amber-500/20 text-amber-400 border-amber-500/30 px-3 py-1 rounded-full text-xs"

// Error
className="bg-red-500/20 text-red-400 border-red-500/30 px-3 py-1 rounded-full text-xs"

// Info
className="bg-blue-500/20 text-blue-400 border-blue-500/30 px-3 py-1 rounded-full text-xs"
```

### Input Fields
```tsx
className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-2xl h-12 px-4"
```

## 🌈 Background Effects

### Page Background
```tsx
<div className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
  {/* Gradient overlay */}
  <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
  
  {/* Glow effects */}
  <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#FFD700]/10 rounded-full blur-[120px]" />
  <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#FF6B35]/10 rounded-full blur-[100px]" />
  
  {/* Content */}
  <div className="relative z-10">
    {/* Your content here */}
  </div>
</div>
```

### Loading State
```tsx
<div className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
  <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#FFD700]/10 rounded-full blur-[120px]" />
  <div className="relative z-10 pt-24 flex items-center justify-center">
    <Loader2 className="w-8 h-8 animate-spin text-[#FFD700]" />
  </div>
</div>
```

## 📱 Responsive Design

### Breakpoints
- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px
- **2xl**: 1536px

### Common Patterns
```tsx
// Responsive text
className="text-2xl md:text-4xl lg:text-6xl"

// Responsive padding
className="px-4 sm:px-6 lg:px-8"

// Responsive grid
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"

// Responsive flex
className="flex flex-col md:flex-row gap-4"
```

## ✨ Animations

### Hover Effects
```tsx
// Scale on hover
className="transition-all duration-300 hover:scale-[1.02]"

// Opacity on hover
className="transition-opacity hover:opacity-90"

// Border glow on hover
className="border border-white/10 hover:border-[#FFD700]/30 transition-all"
```

### Framer Motion (for page transitions)
```tsx
import { motion } from "framer-motion";

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  {/* Content */}
</motion.div>
```

## 🎯 Page Templates

### Landing Page Hero
```tsx
<section className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
  <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#FFD700]/10 rounded-full blur-[120px]" />
  
  <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32">
    <div className="text-center">
      <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight">
        Your Amazing
        <br />
        <span className="gradient-text">Headline Here</span>
      </h1>
      <p className="text-xl text-white/60 max-w-2xl mx-auto mb-8">
        Your compelling description goes here
      </p>
      <Button className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-8 py-4 text-lg">
        Get Started
      </Button>
    </div>
  </div>
</section>
```

### Content Page
```tsx
<div className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
  <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#FFD700]/10 rounded-full blur-[120px]" />
  
  <Navbar />
  
  <main className="relative z-10 pt-20 pb-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Page content */}
    </div>
  </main>
  
  <Footer />
</div>
```

## 🔍 Icon Usage

### Icon with Background
```tsx
<div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
  <MapPin className="h-5 w-5 text-[#FFD700]" />
</div>
```

### Icon Colors
- **Primary actions**: `text-[#FFD700]`
- **Secondary info**: `text-[#00D9FF]`
- **Tertiary**: `text-[#A855F7]`
- **Neutral**: `text-white/60`

## 📋 Forms

### Form Container
```tsx
<form className="glass-card rounded-3xl border border-white/10 p-8 space-y-6">
  {/* Form fields */}
</form>
```

### Form Field
```tsx
<div className="space-y-2">
  <Label className="text-white text-sm font-medium">Field Label</Label>
  <Input 
    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-2xl h-12"
    placeholder="Enter value..."
  />
</div>
```

## 🎨 Quick Reference

### Common Class Combinations
```tsx
// Page wrapper
"min-h-screen bg-[#0A0F1C] relative overflow-hidden"

// Content container
"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"

// Glass card
"glass-card rounded-3xl border border-white/10 p-6"

// Primary button
"bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"

// Secondary button
"border-white/20 text-white hover:bg-white/10 rounded-full"

// Heading
"text-4xl md:text-5xl font-bold text-white tracking-tight"

// Body text
"text-lg text-white/60"
```

## 🚀 Implementation Checklist

When creating a new page:
- [ ] Add dark background with gradient overlay
- [ ] Add glow effects (yellow/orange blurs)
- [ ] Use large, bold typography (5xl-7xl for heroes)
- [ ] Apply glass-card styling to containers
- [ ] Use gradient buttons for primary actions
- [ ] Add proper spacing (py-24 for sections)
- [ ] Include hover animations
- [ ] Make it responsive
- [ ] Add loading states with Eventix styling
- [ ] Use consistent icon colors
