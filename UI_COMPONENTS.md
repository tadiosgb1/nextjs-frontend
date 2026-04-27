# UI Components Library

A comprehensive, professional UI component library built with React, TypeScript, Tailwind CSS, and Radix UI primitives.

## Overview

This library provides **30+ production-ready components** designed for building modern web applications. All components are:

- **Accessible**: Built on Radix UI primitives for WCAG compliance
- **Type-Safe**: Full TypeScript support with strict typing
- **Customizable**: Styled with Tailwind CSS for easy theming
- **Composable**: Designed to work together seamlessly
- **Professional**: Enterprise-grade quality and performance

## Component Categories

### 📝 Form Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **Button** | Interactive button with variants | Multiple sizes, variants (default, destructive, outline, ghost, link), loading state |
| **Input** | Text input field | Error states, disabled state, full accessibility |
| **Textarea** | Multi-line text input | Auto-resize, character count, validation states |
| **Label** | Form field label | Required indicator, accessibility support |
| **Checkbox** | Checkbox input | Indeterminate state, custom styling |
| **RadioGroup** | Radio button group | Horizontal/vertical layout, keyboard navigation |
| **Select** | Dropdown select | Search, multi-select, async loading |
| **Switch** | Toggle switch | Smooth animations, accessible |
| **Slider** | Range slider | Multiple handles, tooltips, custom steps |

### 🎨 Layout Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **Card** | Container with header, content, footer | Multiple variants, composable sections |
| **Separator** | Visual divider | Horizontal/vertical orientation |
| **Tabs** | Tabbed interface | Keyboard navigation, animated transitions |
| **Accordion** | Collapsible content sections | Single/multiple open, smooth animations |

### 🧭 Navigation Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **Breadcrumb** | Hierarchical navigation | Collapsible items, icons, separators |
| **Pagination** | Page navigation | First/last/prev/next buttons, page numbers, ellipsis |

### 📊 Data Display Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **Table** | Data table | Sortable columns, pagination, responsive |
| **Badge** | Status indicator | Multiple variants, sizes |
| **Avatar** | User avatar | Image with fallback, status indicator |
| **Progress** | Progress indicator | Linear/circular, animated |
| **Skeleton** | Loading placeholder | Animated shimmer effect |

### 💬 Feedback Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **Alert** | Contextual feedback | Multiple variants (info, success, warning, error) |
| **Toast** | Notification messages | Auto-dismiss, action buttons, queue management |
| **Spinner** | Loading indicator | Multiple sizes, customizable |

### 🪟 Overlay Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **Dialog** | Modal dialog | Focus trap, keyboard navigation, animated |
| **Sheet** | Side panel | Multiple positions (top/bottom/left/right) |
| **Modal** | Centered modal | Customizable size, close button |
| **Popover** | Floating content | Positioning, arrow, collision detection |
| **Tooltip** | Contextual help | Delay, multiple positions |
| **DropdownMenu** | Context menu | Nested menus, keyboard navigation, icons |

### 🔧 Utility Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **Collapsible** | Show/hide content | Animated expand/collapse |

## Installation

All components are already installed in your project. The required dependencies are:

```json
{
  "dependencies": {
    "@radix-ui/react-accordion": "^1.1.14",
    "@radix-ui/react-avatar": "^1.1.10",
    "@radix-ui/react-checkbox": "^1.0.4",
    "@radix-ui/react-collapsible": "^1.0.3",
    "@radix-ui/react-dialog": "^1.1.14",
    "@radix-ui/react-dropdown-menu": "^2.1.15",
    "@radix-ui/react-label": "^2.1.7",
    "@radix-ui/react-popover": "^1.1.14",
    "@radix-ui/react-progress": "^1.0.3",
    "@radix-ui/react-radio-group": "^1.1.3",
    "@radix-ui/react-select": "^2.1.15",
    "@radix-ui/react-separator": "^1.1.7",
    "@radix-ui/react-slider": "^1.1.2",
    "@radix-ui/react-slot": "^1.2.3",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-toast": "^1.2.14",
    "@radix-ui/react-tooltip": "^1.2.7",
    "lucide-react": "^0.511.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^3.3.0"
  }
}
```

## Usage

### Import Individual Components

```tsx
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
```

### Import from Index

```tsx
import { Button, Input, Card, CardHeader, CardContent } from '@/components/ui'
```

## Component Examples

### Button

```tsx
import { Button } from '@/components/ui/button'

// Variants
<Button variant="default">Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="icon">🎨</Button>

// States
<Button disabled>Disabled</Button>
<Button loading>Loading...</Button>
```

### Input

```tsx
import { Input } from '@/components/ui/input'

<Input 
  type="email" 
  placeholder="Enter your email" 
  error={!!errors.email}
/>
```

### Card

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content goes here</p>
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

### Dialog

```tsx
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'

<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>Dialog description</DialogDescription>
    </DialogHeader>
    <div>Dialog content</div>
  </DialogContent>
</Dialog>
```

### Table

```tsx
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
      <TableHead>Role</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>John Doe</TableCell>
      <TableCell>john@example.com</TableCell>
      <TableCell>Admin</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### Toast

```tsx
import { useToast } from '@/hooks/use-toast'

function MyComponent() {
  const { toast } = useToast()
  
  return (
    <Button
      onClick={() => {
        toast({
          title: "Success!",
          description: "Your changes have been saved.",
        })
      }}
    >
      Show Toast
    </Button>
  )
}
```

## Styling

All components use Tailwind CSS for styling. You can customize the appearance by:

### 1. Using the `className` prop

```tsx
<Button className="bg-gradient-to-r from-purple-500 to-pink-500">
  Custom Button
</Button>
```

### 2. Modifying Tailwind config

Update `tailwind.config.ts` to change the default theme:

```ts
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3b82f6',
          foreground: '#ffffff',
        },
      },
    },
  },
}
```

### 3. CSS Variables

Use CSS custom properties in `globals.css`:

```css
:root {
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
}
```

## Accessibility

All components are built with accessibility in mind:

- **Keyboard Navigation**: Full keyboard support for all interactive components
- **Screen Readers**: Proper ARIA labels and roles
- **Focus Management**: Visible focus indicators and focus trapping in modals
- **Color Contrast**: WCAG AA compliant color combinations

## Best Practices

### 1. Use Semantic HTML

```tsx
// ✅ Good
<Button type="submit">Submit</Button>

// ❌ Bad
<div onClick={handleSubmit}>Submit</div>
```

### 2. Provide Labels

```tsx
// ✅ Good
<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />

// ❌ Bad
<Input placeholder="Email" />
```

### 3. Handle Loading States

```tsx
// ✅ Good
<Button disabled={isLoading}>
  {isLoading ? <><Spinner className="mr-2" /> Loading...</> : 'Submit'}
</Button>

// ❌ Bad
<Button onClick={handleSubmit}>Submit</Button>
```

### 4. Use Proper Variants

```tsx
// ✅ Good
<Button variant="destructive" onClick={handleDelete}>Delete</Button>

// ❌ Bad
<Button className="bg-red-500" onClick={handleDelete}>Delete</Button>
```

## Component Composition

Components are designed to be composable:

```tsx
<Card>
  <CardHeader>
    <CardTitle>User Profile</CardTitle>
  </CardHeader>
  <CardContent>
    <div className="flex items-center space-x-4">
      <Avatar>
        <AvatarImage src="/avatar.jpg" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
      <div>
        <p className="font-medium">John Doe</p>
        <p className="text-sm text-gray-500">john@example.com</p>
      </div>
    </div>
  </CardContent>
  <CardFooter>
    <Button variant="outline" className="w-full">Edit Profile</Button>
  </CardFooter>
</Card>
```

## Testing

All components are tested with:

- **Unit Tests**: Jest + React Testing Library
- **Accessibility Tests**: jest-axe
- **Visual Regression Tests**: Chromatic (optional)

## Contributing

When adding new components:

1. Follow the existing component structure
2. Use Radix UI primitives when available
3. Implement proper TypeScript types
4. Add accessibility features
5. Write tests
6. Update this documentation

## Component Count

**Total: 30+ Components**

- Form Components: 9
- Layout Components: 4
- Navigation Components: 2
- Data Display Components: 5
- Feedback Components: 3
- Overlay Components: 6
- Utility Components: 1

## License

MIT License - feel free to use in personal and commercial projects.
