"use client"

import { Copy, X, Check, Clock, Zap, FileCode, Hash, Server, User, Calendar, AlertCircle, Info } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import type { Proposal, ProposalStatus } from "@/lib/types"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const statusConfig: Record<ProposalStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: {
    label: "Pending",
    color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    icon: <Clock className="h-4 w-4" />,
  },
  approved: {
    label: "Approved",
    color: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    icon: <Check className="h-4 w-4" />,
  },
  rejected: {
    label: "Rejected",
    color: "bg-red-500/10 text-red-400 border-red-500/30",
    icon: <X className="h-4 w-4" />,
  },
  executed: {
    label: "Executed",
    color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    icon: <Zap className="h-4 w-4" />,
  },
}

function CopyableField({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(value)
    toast.success(`${label} copied`)
  }
  
  return (
    <div className="space-y-1">
      <label className="text-xs text-muted-foreground">{label}</label>
      <div className="flex items-center gap-2">
        <code className={cn(
          "flex-1 truncate rounded bg-secondary/50 px-2 py-1.5 text-sm",
          mono && "font-mono"
        )}>
          {value}
        </code>
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={handleCopy}>
          <Copy className="h-3 w-3" />
        </Button>
      </div>
    </div>
  )
}

function GovernanceInterpretation({ proposal }: { proposal: Proposal }) {
  let interpretation = ""
  let type: "info" | "warning" | "success" | "error" = "info"
  
  if (proposal.executed) {
    interpretation = "This proposal has been approved by the owner and execution has been acknowledged on-chain. The governance workflow is complete. Note: On-chain acknowledgment confirms the governance decision was recorded, but does not prove that the router configuration was actually applied."
    type = "success"
  } else if (proposal.rejected) {
    interpretation = "This proposal was rejected by the owner. Execution is permanently blocked for this proposal. No on-chain execution acknowledgment can occur. The proposer may submit a new proposal with modifications."
    type = "error"
  } else if (proposal.approved) {
    interpretation = "This proposal has been approved by the owner and is awaiting execution. The designated executor can now acknowledge execution on-chain to complete the governance workflow."
    type = "info"
  } else {
    interpretation = "This proposal is pending review by the owner. It cannot be executed until approved. The owner may approve or reject this proposal. Execution attempts will be blocked."
    type = "warning"
  }
  
  const typeStyles = {
    info: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    warning: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    error: "border-red-500/30 bg-red-500/10 text-red-300",
  }
  
  const typeIcons = {
    info: <Info className="h-4 w-4 text-blue-400" />,
    warning: <AlertCircle className="h-4 w-4 text-yellow-400" />,
    success: <Check className="h-4 w-4 text-emerald-400" />,
    error: <X className="h-4 w-4 text-red-400" />,
  }
  
  return (
    <div className={cn("rounded-lg border p-4", typeStyles[type])}>
      <div className="mb-2 flex items-center gap-2">
        {typeIcons[type]}
        <h4 className="font-medium text-foreground">Governance Interpretation</h4>
      </div>
      <p className="text-sm leading-relaxed">{interpretation}</p>
    </div>
  )
}

function TimelineEvent({ label, timestamp, status }: { label: string; timestamp?: Date; status: "complete" | "pending" | "blocked" }) {
  const styles = {
    complete: "border-emerald-500 bg-emerald-500/20",
    pending: "border-yellow-500 bg-yellow-500/20",
    blocked: "border-muted-foreground/30 bg-muted",
  }
  
  return (
    <div className="flex items-center gap-3">
      <div className={cn("h-2.5 w-2.5 rounded-full border-2", styles[status])} />
      <div className="flex-1">
        <span className={cn("text-sm", status === "blocked" ? "text-muted-foreground" : "text-foreground")}>{label}</span>
      </div>
      {timestamp && (
        <span className="font-mono text-xs text-muted-foreground">
          {timestamp.toLocaleTimeString()}
        </span>
      )}
    </div>
  )
}

interface ProposalDetailsProps {
  proposal: Proposal | null
  open: boolean
  onClose: () => void
}

export function ProposalDetails({ proposal, open, onClose }: ProposalDetailsProps) {
  if (!proposal) return null
  
  const status = statusConfig[proposal.status]
  
  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent className="w-full border-border bg-card sm:max-w-xl">
        <SheetHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div>
              <SheetTitle className="text-left text-lg">
                Proposal #{proposal.id}
              </SheetTitle>
              <p className="mt-1 text-sm text-muted-foreground">{proposal.title}</p>
            </div>
            <Badge variant="outline" className={cn("gap-1.5", status.color)}>
              {status.icon}
              {status.label}
            </Badge>
          </div>
        </SheetHeader>
        
        <ScrollArea className="h-[calc(100vh-120px)] pr-4">
          <div className="space-y-6">
            {/* Governance Interpretation */}
            <GovernanceInterpretation proposal={proposal} />
            
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                <FileCode className="h-4 w-4 text-primary" />
                Proposal Details
              </h3>
              
              <div className="grid gap-3">
                <CopyableField label="Title" value={proposal.title} />
                <CopyableField label="Device Label" value={proposal.deviceLabel} />
                <CopyableField label="Scenario" value={proposal.scenarioLabel || "N/A"} />
                <CopyableField label="Expected Outcome" value={proposal.expectedOutcome || "N/A"} />
              </div>
            </div>
            
            <Separator />
            
            {/* Config Text */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Server className="h-4 w-4 text-primary" />
                Telemetry Configuration
              </h3>
              <div className="rounded-lg bg-secondary/50 p-3">
                <pre className="code-block overflow-x-auto whitespace-pre-wrap text-xs text-muted-foreground">
                  {proposal.configText}
                </pre>
              </div>
            </div>
            
            <Separator />
            
            {/* Hashes */}
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Hash className="h-4 w-4 text-primary" />
                On-Chain Data
              </h3>
              
              <div className="grid gap-3">
                <CopyableField label="Config Hash" value={proposal.configHash} mono />
                <CopyableField label="Device ID Hash" value={proposal.deviceIdHash} mono />
                <CopyableField label="Proposer Address" value={proposal.proposer} mono />
              </div>
            </div>
            
            <Separator />
            
            {/* Timeline */}
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                Event Timeline
              </h3>
              
              <div className="space-y-3">
                <TimelineEvent
                  label="Proposal Created"
                  timestamp={proposal.createdAt}
                  status="complete"
                />
                <TimelineEvent
                  label={proposal.rejected ? "Proposal Rejected" : "Proposal Approved"}
                  timestamp={proposal.approvedAt || proposal.rejectedAt}
                  status={
                    proposal.rejected ? "complete" :
                    proposal.approved ? "complete" :
                    "pending"
                  }
                />
                <TimelineEvent
                  label="Execution Acknowledged"
                  timestamp={proposal.executedAt}
                  status={
                    proposal.executed ? "complete" :
                    proposal.rejected ? "blocked" :
                    proposal.approved ? "pending" :
                    "blocked"
                  }
                />
              </div>
            </div>
            
            <Separator />
            
            {/* Validation Summary */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Check className="h-4 w-4 text-primary" />
                Validation Summary
              </h3>
              
              <div className="grid gap-2">
                <div className="flex items-center justify-between rounded bg-secondary/30 px-3 py-2">
                  <span className="text-sm">Proposal Created</span>
                  <Check className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="flex items-center justify-between rounded bg-secondary/30 px-3 py-2">
                  <span className="text-sm">Owner Review</span>
                  {proposal.approved || proposal.rejected ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Clock className="h-4 w-4 text-yellow-400" />
                  )}
                </div>
                <div className="flex items-center justify-between rounded bg-secondary/30 px-3 py-2">
                  <span className="text-sm">Execution Eligible</span>
                  {proposal.rejected ? (
                    <X className="h-4 w-4 text-red-400" />
                  ) : proposal.approved ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <X className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex items-center justify-between rounded bg-secondary/30 px-3 py-2">
                  <span className="text-sm">On-Chain Acknowledgment</span>
                  {proposal.executed ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
