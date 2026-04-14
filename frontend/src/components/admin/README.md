# Admin Components

Reusable components for the admin dashboard with Eventix styling.

## 📁 Components

### AdminHeader
**Location**: `AdminHeader.tsx`  
**Purpose**: Main header for admin dashboard with user info and actions

**Props**:
- `adminUsername: string` - Current admin's username
- `activeTab: "organizations" | "moderation"` - Current active tab
- `isLoading: boolean` - Loading state for refresh button
- `onRefresh: () => void` - Refresh callback
- `onLogout: () => void` - Logout callback

**Usage**:
```tsx
<AdminHeader
  adminUsername="admin1"
  activeTab="organizations"
  isLoading={false}
  onRefresh={() => loadData()}
  onLogout={() => handleLogout()}
/>
```

---

### AdminTabs
**Location**: `AdminTabs.tsx`  
**Purpose**: Tab navigation between Organizations and Moderation

**Props**:
- `activeTab: "organizations" | "moderation"` - Current active tab
- `onTabChange: (tab) => void` - Tab change callback

**Usage**:
```tsx
<AdminTabs
  activeTab={activeTab}
  onTabChange={(tab) => setActiveTab(tab)}
/>
```

---

### StatusBadge
**Location**: `StatusBadge.tsx`  
**Purpose**: Display status with color-coded badges

**Props**:
- `status: string` - Status value (APPROVED, PENDING, REJECTED)
- `isBanned?: boolean` - Optional ban status

**Statuses**:
- **APPROVED** - Green badge with checkmark
- **PENDING** - Yellow badge with refresh icon
- **REJECTED** - Red badge with X icon
- **BANNED** - Red badge with ban icon

**Usage**:
```tsx
<StatusBadge status="APPROVED" />
<StatusBadge status="PENDING" isBanned={true} />
```

---

### FilterTabs
**Location**: `FilterTabs.tsx`  
**Purpose**: Generic filter tabs component (reusable)

**Props**:
- `filters: readonly T[]` - Array of filter options
- `activeFilter: T` - Currently active filter
- `onFilterChange: (filter: T) => void` - Filter change callback

**Usage**:
```tsx
<FilterTabs
  filters={["all", "pending", "approved", "banned"] as const}
  activeFilter={orgFilter}
  onFilterChange={(filter) => setOrgFilter(filter)}
/>
```

---

### EmptyState
**Location**: `EmptyState.tsx`  
**Purpose**: Display when no data is available

**Props**:
- `icon: LucideIcon` - Icon component to display
- `title: string` - Main heading
- `description: string` - Descriptive text

**Usage**:
```tsx
<EmptyState
  icon={Users}
  title="No Organizations"
  description="No organizations found."
/>
```

---

### LoadingState
**Location**: `LoadingState.tsx`  
**Purpose**: Display loading spinner

**Props**:
- `message?: string` - Optional loading message (default: "Loading...")

**Usage**:
```tsx
<LoadingState message="Loading organizations..." />
```

---

### Pagination
**Location**: `Pagination.tsx`  
**Purpose**: Page navigation with Eventix styling

**Props**:
- `currentPage: number` - Current page number (1-indexed)
- `totalPages: number` - Total number of pages
- `onPageChange: (page: number) => void` - Page change callback
- `itemsPerPage?: number` - Optional items per page for info display
- `totalItems?: number` - Optional total items for info display

**Features**:
- Previous/Next buttons
- Page number buttons
- Ellipsis for large page counts
- Shows "Showing X to Y of Z results"
- Gradient active page button
- Disabled state handling

**Usage**:
```tsx
<Pagination
  currentPage={currentPage}
  totalPages={10}
  onPageChange={(page) => setCurrentPage(page)}
  itemsPerPage={20}
  totalItems={200}
/>
```

---

## 🎨 Styling

All components use Eventix theme:
- **Background**: Dark #0A0F1C with glass effect
- **Primary**: Gradient from #FFD700 to #FF6B35
- **Text**: White with varying opacity
- **Borders**: White with 10-20% opacity
- **Rounded**: rounded-full or rounded-3xl
- **Hover**: white/10 background

## 📦 Import

```tsx
import {
  AdminHeader,
  AdminTabs,
  StatusBadge,
  FilterTabs,
  EmptyState,
  LoadingState,
  Pagination,
} from "@/components/admin";
```

## 🔧 Customization

All components accept standard className props for additional styling if needed.

## 📝 Notes

- Components are fully typed with TypeScript
- All components use Eventix design system
- Pagination automatically hides if only 1 page
- FilterTabs is generic and works with any filter type
- StatusBadge handles both approval status and ban status
