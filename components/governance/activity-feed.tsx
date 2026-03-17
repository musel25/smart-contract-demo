"use client"

import { Activity, Check, X, Clock, AlertTriangle, Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useGovernance } from "@/lib/governance-store"
import type { ActivityEvent, Role } from "@/lib/types"
import { cn } from "@/lib/utils"

const typeConfig: Record<ActivityEvent["type"], { color: string; icon: React.ReactNode }> = {
  success: {
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    icon: <Check className="h-3 w-3" />,
  },
  blocked: {
    color: "text-red-400 bg-red-500/10 border-red-500/30",
    icon: <X className="h-3 w-3" />,
  },
  pending: {
    color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
    icon: <Clock className="h-3 w-3" />,
  },
  info: {
    color: "text-blue-400 bg-blue-500/10 border-blue-500/30",
    icon: <Info className="h-3 w-3" />,
  },
}

const roleColors: Record<Role | "system" | "unauthorized", string> = {
  planner: "text-purple-400",
  owner: "text-blue-400",
  executor: "text-orange-400",
  system: "text-muted-foreground",
  unauthorized: "text-red-400",
}

function ActivityItem({ event }: { event: ActivityEvent }) {
  const config = typeConfig[event.type]
  
  return (
    <div className={cn(
      "flex gap-3 rounded-lg border p-3 transition-all",
      config.color
    )}>
      <div className="mt-0.5">{config.icon}</div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">{event.action}</span>
          {event.proposalId && (
            <Badge variant="outline" className="text-xs">
              #{event.proposalId}
            </Badge>
          )}
        </div>
        <p className="mt-0.5 text-sm opacity-80">{event.description}</p>
        <div className="mt-1.5 flex items-center gap-2 text-xs">
          <span className={roleColors[event.role]}>
            {event.role.charAt(0).toUpperCase() + event.role.slice(1)}
          </span>
          <span className="text-muted-foreground">•</span>
          <span className="font-mono text-muted-foreground">
            {event.timestamp.toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  )
}

export function ActivityFeed() {
  const { state } = useGovernance()
  
  return (
    <Card className="border-border bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-4 w-4 text-primary" />
          Live Activity
          <Badge variant="secondary" className="ml-auto">
            {state.activity.length} events
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {state.activity.length === 0 ? (
            <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-border">
              <p className="text-sm text-muted-foreground">No activity yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {state.activity.map((event) => (
                <ActivityItem key={event.id} event={event} />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
