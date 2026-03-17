"use client"

import { Check, X, Clock, Zap, ChevronRight, Ban } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useGovernance } from "@/lib/governance-store"
import type { Proposal } from "@/lib/types"
import { cn } from "@/lib/utils"

interface WorkflowStepProps {
  label: string
  sublabel: string
  status: "complete" | "current" | "blocked" | "pending" | "rejected"
  color: string
}

function WorkflowStep({ label, sublabel, status, color }: WorkflowStepProps) {
  const statusStyles = {
    complete: "bg-emerald-500/20 border-emerald-500/50 text-emerald-400",
    current: `${color} animate-pulse`,
    blocked: "bg-muted border-muted-foreground/20 text-muted-foreground",
    pending: "bg-yellow-500/20 border-yellow-500/50 text-yellow-400",
    rejected: "bg-red-500/20 border-red-500/50 text-red-400",
  }
  
  const iconMap = {
    complete: <Check className="h-4 w-4" />,
    current: <Clock className="h-4 w-4" />,
    blocked: <Ban className="h-4 w-4" />,
    pending: <Clock className="h-4 w-4" />,
    rejected: <X className="h-4 w-4" />,
  }
  
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all",
          statusStyles[status]
        )}
      >
        {iconMap[status]}
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{sublabel}</p>
      </div>
    </div>
  )
}

function WorkflowConnector({ status }: { status: "complete" | "pending" | "blocked" }) {
  const styles = {
    complete: "bg-emerald-500/50",
    pending: "bg-yellow-500/30",
    blocked: "bg-muted-foreground/20",
  }
  
  return (
    <div className="flex items-center">
      <div className={cn("h-0.5 w-8 transition-all md:w-12", styles[status])} />
      <ChevronRight className={cn("h-4 w-4", status === "blocked" ? "text-muted-foreground/30" : "text-muted-foreground")} />
      <div className={cn("h-0.5 w-8 transition-all md:w-12", styles[status])} />
    </div>
  )
}

function getWorkflowSteps(proposal: Proposal | null) {
  if (!proposal) {
    return {
      create: { status: "pending" as const, label: "Propose", sublabel: "Planner" },
      approve: { status: "blocked" as const, label: "Approve", sublabel: "Owner" },
      execute: { status: "blocked" as const, label: "Execute", sublabel: "Executor" },
      final: { status: "blocked" as const, label: "Complete", sublabel: "Final State" },
      connector1: "blocked" as const,
      connector2: "blocked" as const,
      connector3: "blocked" as const,
    }
  }
  
  if (proposal.executed) {
    return {
      create: { status: "complete" as const, label: "Proposed", sublabel: "Planner" },
      approve: { status: "complete" as const, label: "Approved", sublabel: "Owner" },
      execute: { status: "complete" as const, label: "Executed", sublabel: "Executor" },
      final: { status: "complete" as const, label: "Complete", sublabel: "Acknowledged" },
      connector1: "complete" as const,
      connector2: "complete" as const,
      connector3: "complete" as const,
    }
  }
  
  if (proposal.rejected) {
    return {
      create: { status: "complete" as const, label: "Proposed", sublabel: "Planner" },
      approve: { status: "rejected" as const, label: "Rejected", sublabel: "Owner" },
      execute: { status: "blocked" as const, label: "Blocked", sublabel: "Cannot Execute" },
      final: { status: "rejected" as const, label: "Terminated", sublabel: "Rejected" },
      connector1: "complete" as const,
      connector2: "blocked" as const,
      connector3: "blocked" as const,
    }
  }
  
  if (proposal.approved) {
    return {
      create: { status: "complete" as const, label: "Proposed", sublabel: "Planner" },
      approve: { status: "complete" as const, label: "Approved", sublabel: "Owner" },
      execute: { status: "current" as const, label: "Execute", sublabel: "Awaiting" },
      final: { status: "blocked" as const, label: "Complete", sublabel: "Pending" },
      connector1: "complete" as const,
      connector2: "complete" as const,
      connector3: "pending" as const,
    }
  }
  
  // Pending
  return {
    create: { status: "complete" as const, label: "Proposed", sublabel: "Planner" },
    approve: { status: "current" as const, label: "Review", sublabel: "Awaiting Owner" },
    execute: { status: "blocked" as const, label: "Execute", sublabel: "Blocked" },
    final: { status: "blocked" as const, label: "Complete", sublabel: "Pending" },
    connector1: "complete" as const,
    connector2: "pending" as const,
    connector3: "blocked" as const,
  }
}

export function WorkflowStrip() {
  const { state } = useGovernance()
  const selectedProposal = state.proposals.find(p => p.id === state.selectedProposalId) || null
  const steps = getWorkflowSteps(selectedProposal)
  
  return (
    <Card className="border-border bg-card/50">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Zap className="h-4 w-4 text-primary" />
          Governance Workflow
          {selectedProposal && (
            <span className="text-sm font-normal text-muted-foreground">
              — Proposal #{selectedProposal.id}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!selectedProposal ? (
          <div className="flex h-24 items-center justify-center">
            <p className="text-sm text-muted-foreground">Select a proposal to view its workflow</p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2 py-4 md:flex-nowrap md:gap-0">
            <WorkflowStep
              {...steps.create}
              color="bg-purple-500/20 border-purple-500/50 text-purple-400"
            />
            <WorkflowConnector status={steps.connector1} />
            <WorkflowStep
              {...steps.approve}
              color="bg-blue-500/20 border-blue-500/50 text-blue-400"
            />
            <WorkflowConnector status={steps.connector2} />
            <WorkflowStep
              {...steps.execute}
              color="bg-orange-500/20 border-orange-500/50 text-orange-400"
            />
            <WorkflowConnector status={steps.connector3} />
            <WorkflowStep
              {...steps.final}
              color="bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
