import {
  Bot,
  Camera,
  ChartLine,
  Code,
  Database,
  Gauge,
  Globe,
  Heart,
  Layers,
  Plug,
  Rocket,
  Search,
  Server,
  Shield,
  Sparkles,
  Star,
  Users,
  Workflow,
  Wrench,
  Zap,
  type LucideProps,
} from "lucide-react"
import type { IconName } from "./design"

/** Icons a design can pick for its service areas. Named imports keep the bundle to these. */
export const ICONS: Record<IconName, React.ComponentType<LucideProps>> = {
  bot: Bot,
  layers: Layers,
  zap: Zap,
  workflow: Workflow,
  plug: Plug,
  server: Server,
  gauge: Gauge,
  wrench: Wrench,
  code: Code,
  database: Database,
  shield: Shield,
  sparkles: Sparkles,
  rocket: Rocket,
  search: Search,
  heart: Heart,
  star: Star,
  camera: Camera,
  chart: ChartLine,
  globe: Globe,
  users: Users,
}

export const ICON_NAMES = Object.keys(ICONS) as IconName[]

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const C = ICONS[name] ?? Sparkles
  return <C strokeWidth={1.9} aria-hidden {...props} />
}
