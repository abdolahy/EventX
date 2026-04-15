"use client";

// Internal kitchen-sink page that showcases every component exported
// from the `@/UI` design system. Not linked from the main navigation;
// developers visit `/ui-kit` directly when working on the DS. Keep it
// rendering every component at least once so new additions are forced
// to survive an end-to-end preview.

import { useState } from "react";
import { Footer, Navbar } from "@/components/landing";
import {
  DSBadge,
  DSBreadcrumb,
  DSButton,
  DSCard,
  DSEmptyState,
  DSFormField,
  DSHeading,
  DSIcon,
  DSIconButton,
  DSLoader,
  DSPagination,
  DSStack,
  DSText,
  DSSkeletonRows,
} from "@/UI";

export default function UIKitPage() {
  const [page, setPage] = useState(2);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-4xl space-y-6">
          <DSBreadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "UI Kit" },
            ]}
          />

          <DSHeading level={1}>Design System Skeleton</DSHeading>
          <DSText tone="muted">
            This page previews reusable components from the new UI module.
          </DSText>

          <DSCard
            title="Actions"
            description="Button and icon button variants"
            contentClassName="space-y-3"
          >
            <DSStack direction="row" gap={2} wrap>
              <DSButton>Primary</DSButton>
              <DSButton variant="outline">Outline</DSButton>
              <DSButton emphasis="quiet">Quiet</DSButton>
              <DSButton emphasis="danger">Danger</DSButton>
              <DSIconButton icon="search" label="Search" />
              <DSIconButton icon="recommend" label="Recommend" variant="outline" />
            </DSStack>
          </DSCard>

          <DSCard title="Form" description="Reusable field pattern" contentClassName="space-y-3">
            <DSFormField
              label="Event title"
              placeholder="Design review meetup"
              startIcon="calendar"
              description="Use a clear, concise title"
            />
            <DSFormField
              label="Location"
              placeholder="Building A"
              startIcon="mapPin"
              error="Location is required"
            />
          </DSCard>

          <DSCard title="Status" description="Semantic badge tones">
            <DSStack direction="row" gap={2} wrap>
              <DSBadge tone="neutral">Draft</DSBadge>
              <DSBadge tone="info" showDot>
                Review
              </DSBadge>
              <DSBadge tone="success" showDot>
                Approved
              </DSBadge>
              <DSBadge tone="warning" showDot>
                Pending
              </DSBadge>
              <DSBadge tone="danger" showDot>
                Blocked
              </DSBadge>
            </DSStack>
          </DSCard>

          <DSCard title="Feedback" description="Loading and empty states" contentClassName="space-y-4">
            <DSLoader label="Loading component tokens..." />
            <DSSkeletonRows rows={3} />
            <DSEmptyState
              title="No design tokens found"
              description="Add tokens in src/UI/tokens to populate this section."
              icon="settings"
              action={<DSButton variant="outline">Create token</DSButton>}
            />
          </DSCard>

          <DSCard title="Navigation" description="Pagination + icon usage" contentClassName="space-y-4">
            <DSPagination currentPage={page} totalPages={7} onPageChange={setPage} />
            <DSStack direction="row" gap={2} align="center">
              <DSIcon name="home" tone="muted" />
              <DSIcon name="message" tone="accent" />
              <DSIcon name="shield" tone="warning" />
              <DSText size="sm" tone="muted">
                Icon registry is centralized in src/UI/icons.
              </DSText>
            </DSStack>
          </DSCard>
        </div>
      </main>
      <Footer />
    </div>
  );
}
