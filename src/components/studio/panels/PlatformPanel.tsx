"use client"

import { PanelHeader } from "../ui"
import { EmbedSection } from "./platform/EmbedSection"
import { AuditSection } from "./platform/AuditSection"
import { GovernanceSection } from "./platform/GovernanceSection"
import { AnalyticsSection } from "./platform/AnalyticsSection"
import { RetentionSection } from "./platform/RetentionSection"
import { ModerationSection } from "./platform/ModerationSection"
import { LimitsSection } from "./platform/LimitsSection"
import { SsoSection } from "./platform/SsoSection"
import { McpSection } from "./platform/McpSection"
import { PluginsSection } from "./platform/PluginsSection"
import { RestApiSection } from "./platform/RestApiSection"
import { WebhooksSection } from "./platform/WebhooksSection"
import { WorkspacesSection } from "./platform/WorkspacesSection"

/**
 * Platform (Stage 10): other people build on Paperlume, and
 * organisations adopt it. Plugins, the API, teams and trust controls
 * live here. Everything that can run in the browser does; hosted
 * pieces say plainly where they wait for the user's own server. The
 * panel loads on demand, like Publish and Share.
 */
export function PlatformPanel() {
  return (
    <div>
      <PanelHeader
        title="Platform"
        sub="Build on Paperlume and run it for a team: plugins, APIs, workspaces and trust controls. Local features stay free; hosted pieces wait for your own server."
      />
      <div className="px-5">
        <PluginsSection />
        <RestApiSection />
        <McpSection />
        <WebhooksSection />
        <EmbedSection />
        <WorkspacesSection />
        <SsoSection />
        <AuditSection />
        <GovernanceSection />
        <AnalyticsSection />
        <RetentionSection />
        <ModerationSection />
        <LimitsSection />
      </div>
    </div>
  )
}
