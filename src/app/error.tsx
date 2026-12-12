"use client"

import { ErrorFallback } from "@/components/studio/ErrorFallback"

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorFallback error={error} onRetry={retry} />
}
