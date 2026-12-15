import { Studio } from "@/components/studio/Studio"

/**
 * The embedded editor (Stage 10, Platform): the whole studio, framed
 * by another app through paperlume-sdk.js. Same editor, same free
 * features; the bridge in src/lib/embed.ts is the only difference.
 */
export default function Embed() {
  return <Studio />
}
