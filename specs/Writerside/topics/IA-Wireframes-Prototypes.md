# Wireframes & Prototypes

This document outlines the UI/UX design and user flows for PixPro.

## Design System

### Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | #6366f1 | Primary actions, links |
| `--color-primary-hover` | #4f46e5 | Hover state |
| `--color-secondary` | #64748b | Secondary actions |
| `--color-success` | #22c55e | Success states |
| `--color-warning` | #f59e0b | Warning states |
| `--color-error` | #ef4444 | Error states |
| `--color-background` | #ffffff | Page background |
| `--color-surface` | #f8fafc | Card backgrounds |
| `--color-text` | #0f172a | Primary text |
| `--color-text-muted` | #64748b | Secondary text |

### Typography

| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| H1 | 2.5rem | 700 | 1.2 |
| H2 | 2rem | 600 | 1.3 |
| H3 | 1.5rem | 600 | 1.4 |
| H4 | 1.25rem | 500 | 1.4 |
| Body | 1rem | 400 | 1.5 |
| Small | 0.875rem | 400 | 1.4 |
| Caption | 0.75rem | 400 | 1.3 |

### Spacing

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 0.25rem | Tight spacing |
| `--space-2` | 0.5rem | Small spacing |
| `--space-3` | 1rem | Default spacing |
| `--space-4` | 1.5rem | Medium spacing |
| `--space-5` | 2rem | Large spacing |
| `--space-6` | 3rem | Section spacing |

## Page Wireframes

### 1. Login Page

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                      ┌─────────────────┐                    │
│                      │     PixPro      │                    │
│                      │     Logo        │                    │
│                      └─────────────────┘                    │
│                                                             │
│                      ┌─────────────────┐                    │
│                      │                 │                    │
│                      │  Email          │                    │
│                      │  [____________] │                    │
│                      │                 │                    │
│                      │  Password       │                    │
│                      │  [____________] │                    │
│                      │                 │                    │
│                      │  [  Sign In  ]  │                    │
│                      │                 │                    │
│                      │  Forgot password?│                   │
│                      │  Create account  │                    │
│                      └─────────────────┘                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2. Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  PixPro    Dashboard  Projects  Images  Processing  [User]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Welcome back, John!                                │   │
│  │  You have 12 images pending processing              │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Upload     │  │   Projects   │  │  Processing  │     │
│  │   Images     │  │   Manage     │  │    Queue     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Recent Activity                                    │   │
│  │  ─────────────────────────────────────────────────  │   │
│  │  ✓ image1.jpg processed (enhance) - 2 min ago      │   │
│  │  ⏳ image2.png processing (detect) - 5 min ago     │   │
│  │  ✓ image3.jpg processed (artistic) - 10 min ago    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 3. Image Upload

```
┌─────────────────────────────────────────────────────────────┐
│  PixPro    Dashboard  Projects  Images  Processing  [User]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Upload Images                                              │
│  ─────────────────────────────────────────────────────────  │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │              Drag & drop images here                │   │
│  │                                                     │   │
│  │         or click to browse files                   │   │
│  │                                                     │   │
│  │         Supports: JPG, PNG, WebP, AVIF            │   │
│  │         Max size: 50MB per file                   │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Selected Files:                                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  📷 image1.jpg    2.3 MB    [Remove]               │   │
│  │  📷 image2.png    1.8 MB    [Remove]               │   │
│  │  📷 image3.jpg    3.1 MB    [Remove]               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Upload to: [Project ▼]  Folder: [Folder ▼]                │
│                                                             │
│  [Cancel]                                    [Upload 3]    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 4. Image Processing

```
┌─────────────────────────────────────────────────────────────┐
│  PixPro    Dashboard  Projects  Images  Processing  [User]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Process Images                                             │
│  ─────────────────────────────────────────────────────────  │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Original Image                                     │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │                                             │   │   │
│  │  │           [Image Preview]                   │   │   │
│  │  │                                             │   │   │
│  │  └─────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Select Model:                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Enhance    │  │    Detect    │  │   Artistic   │     │
│  │     ✨       │  │     🔍       │  │     🎨       │     │
│  │  Auto-enhance│  │  Object det. │  │  Art effects │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
│  Parameters:                                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Quality: [====●====] 80%                          │   │
│  │  Format:  [Auto ▼]                                 │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  [Cancel]                                    [Process]     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 5. Processing Queue

```
┌─────────────────────────────────────────────────────────────┐
│  PixPro    Dashboard  Projects  Images  Processing  [User]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Processing Queue                              [Refresh]   │
│  ─────────────────────────────────────────────────────────  │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Filter: [All ▼]  Status: [All ▼]  Search: [___]   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  📷 image1.jpg                                      │   │
│  │     Model: Enhance v2.1                             │   │
│  │     Status: ⏳ Processing... 45%                    │   │
│  │     Started: 2 min ago                              │   │
│  │     [Cancel]                                        │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  📷 image2.png                                      │   │
│  │     Model: Detect v1.0                              │   │
│  │     Status: ✅ Completed                            │   │
│  │     Duration: 3.2s                                  │   │
│  │     [View] [Reprocess] [Download]                   │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  📷 image3.jpg                                      │   │
│  │     Model: Artistic v3.0                            │   │
│  │     Status: ❌ Failed                               │   │
│  │     Error: Model timeout                            │   │
│  │     [Retry] [View Error]                            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Showing 1-3 of 12                    [< Prev] [Next >]     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 6. Project Detail

```
┌─────────────────────────────────────────────────────────────┐
│  PixPro    Dashboard  Projects  Images  Processing  [User]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  ← Back to Projects                                 │   │
│  │                                                     │   │
│  │  Marketing Campaign 2024                            │   │
│  │  ─────────────────────────────────────────────────  │   │
│  │  Created: Jan 15, 2024 | 24 images | 3 folders     │   │
│  │                                                     │   │
│  │  [Upload] [New Folder] [Share] [Settings]          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────┐  ┌─────────────────────────────────────┐  │
│  │ Folders     │  │  Images                             │  │
│  │ ─────────── │  │  ─────────────────────────────────  │  │
│  │ 📁 All (24) │  │                                     │  │
│  │ 📁 Q1 (8)   │  │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐  │  │
│  │ 📁 Q2 (10)  │  │  │ 📷  │ │ 📷  │ │ 📷  │ │ 📷  │  │  │
│  │ 📁 Q3 (6)   │  │  │     │ │     │ │     │ │     │  │  │
│  │             │  │  └─────┘ └─────┘ └─────┘ └─────┘  │  │
│  │ [+ New]     │  │  img1   img2   img3   img4        │  │
│  │             │  │                                     │  │
│  │             │  │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐  │  │
│  │             │  │  │ 📷  │ │ 📷  │ │ 📷  │ │ 📷  │  │  │
│  │             │  │  │     │ │     │ │     │ │     │  │  │
│  │             │  │  └─────┘ └─────┘ └─────┘ └─────┘  │  │
│  │             │  │  img5   img6   img7   img8        │  │
│  │             │  │                                     │  │
│  │             │  │  [Load more...]                     │  │
│  └─────────────┘  └─────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## User Flows

### Flow 1: Image Upload & Processing

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│  Login  │───►│ Upload  │───►│ Select  │───►│ Process │───►│  View   │
│         │    │ Images  │    │ Model   │    │         │    │ Result  │
└─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘
                   │              │              │              │
                   ▼              ▼              ▼              ▼
              ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
              │ Drag &  │   │ Choose  │   │ Real-time│   │ Download│
              │ Drop    │   │ Enhance │   │ Progress │   │ Share   │
              │ Files   │   │ Detect  │   │ Updates  │   │ Reprocess│
              └─────────┘   │ Artistic│   └─────────┘   └─────────┘
                            └─────────┘
```

### Flow 2: Project Organization

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│ Create  │───►│  Add    │───►│ Upload  │───►│ Organize│
│ Project │    │ Folders │    │ Images  │    │ Images  │
└─────────┘    └─────────┘    └─────────┘    └─────────┘
                   │              │              │
                   ▼              ▼              ▼
              ┌─────────┐   ┌─────────┐   ┌─────────┐
              │ Nested  │   │ Direct  │   │ Drag &  │
              │ Folders │   │ to Cloud│   │ Drop    │
              │         │   │         │   │ to Move │
              └─────────┘   └─────────┘   └─────────┘
```

## Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| Mobile | < 640px | Single column, hamburger menu |
| Tablet | 640px - 1024px | Two column, collapsible sidebar |
| Desktop | > 1024px | Full layout, sidebar visible |

## Interaction Patterns

| Pattern | Usage | Example |
|---------|-------|---------|
| **Optimistic UI** | Immediate feedback | Upload progress, processing status |
| **Skeleton Loading** | Content loading | Image grid, project list |
| **Infinite Scroll** | Large lists | Image gallery |
| **Modal Dialogs** | Focused actions | Delete confirmation, settings |
| **Toast Notifications** | Transient feedback | Success/error messages |
| **Drag & Drop** | File operations | Upload, organize images |

## Accessibility Requirements

- All interactive elements keyboard accessible
- Focus indicators visible
- Color contrast ratio ≥ 4.5:1
- ARIA labels on icon buttons
- Screen reader announcements for dynamic content
- Reduced motion support

---

*Status: Draft - Pending Design Review*