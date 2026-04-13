# Design System Skeleton

This module provides a reusable frontend foundation for the Minor requirement.

## Folder Layout

- `tokens/`: color, typography, spacing, radius, shadow, icon scales
- `icons/`: central icon registry + typed icon component
- `components/`: reusable UI components
- `index.ts`: single import surface

## Reusable Rule

A component is considered reusable only when:

1. It is prop-driven and has no page-specific business logic.
2. It uses design tokens or semantic utility classes.
3. It is used in at least two different screens.

## Current Components

- `DSButton`
- `DSIconButton`
- `DSInput`
- `DSFormField`
- `DSCard`
- `DSBadge`
- `DSHeading`
- `DSText`
- `DSStack`
- `DSEmptyState`
- `DSLoader`
- `DSSkeletonRows`
- `DSBreadcrumb`
- `DSPagination`

## Usage Example

Import from a single barrel:

`import { DSButton, DSFormField, DSIcon } from "@/UI";`
