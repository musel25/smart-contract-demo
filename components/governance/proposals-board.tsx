"use client"

import { useState } from "react"
import { Search, FileText, Check, X, Clock, Zap, Eye, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useGovernance } from "@/lib/governance-store"
import type { Proposal, ProposalStatus } from "@/lib/types"
import { cn } from "@/lib/utils"
import { approveAction, rejectAction, executeAction } from "@/app/actions/governance"
import { toast } from "sonner"

const statusConfig: Record<ProposalStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: {
    label: "Pending",
    color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    icon: <Clock className="h-3 w-3" />,
  },
  approved: {
    label: "Approved",
    color: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    icon: <Check className="h-3 w-3" />,
  },
  rejected: {
    label: "Rejected",
    color: "bg-red-500/10 text-red-400 border-red-500/30",
    icon: <X className="h-3 w-3" />,
  },
  executed: {
    label: "Executed",
    color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    icon: <Zap className="h-3 w-3" />,
  },
}

interface ProposalCardProps {
  proposal: Proposal
  isSelected: boolean
  onSelect: () => void
  onViewDetails: () => void
  onApprove: () => void
  onReject: () => void
  onExecute: () => void
}

function ProposalCard({
  proposal,
  isSelected,
  onSelect,
  onViewDetails,
  onApprove,
  onReject,
  onExecute,
}: ProposalCardProps) {
  const status = statusConfig[proposal.status]
  const [isProcessing, setIsProcessing] = useState(false)
  
  return (
    <div
      onClick={onSelect}
      className={cn(
        "cursor-pointer rounded-lg border bg-card/30 p-4 transition-all hover:bg-card/60",
        isSelected ? "border-primary ring-1 ring-primary" : "border-border",
        isProcessing && "opacity-50 pointer-events-none"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="font-mono text-xs text-muted-foreground">#{proposal.id}</span>
            <Badge variant="outline" className={cn("gap-1", status.color)}>
              {status.icon}
              {status.label}
            </Badge>
          </div>
          <h4 className="truncate font-medium text-foreground">{proposal.title}</h4>
          <p className="truncate text-sm text-muted-foreground">{proposal.deviceLabel}</p>
        </div>
        
        <Button variant="ghost" size="icon" className="shrink-0" onClick={(e) => { e.stopPropagation(); onViewDetails(); }}>
          <Eye className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="mt-3 flex items-center gap-2">
        <code className="truncate rounded bg-secondary/50 px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
          {proposal.configHash.slice(0, 16)}...
        </code>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
        <span className="truncate text-xs text-muted-foreground">{proposal.scenarioLabel || "No scenario"}</span>
      </div>
      
      {/* Quick actions */}
      {proposal.status === "pending" && (
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-7 flex-1 border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
            onClick={async (e) => { 
              e.stopPropagation(); 
              setIsProcessing(true);
              await onApprove(); 
              setIsProcessing(false);
            }}
          >
            <Check className="mr-1 h-3 w-3" />
            Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 flex-1 border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20"
            onClick={async (e) => { 
              e.stopPropagation(); 
              setIsProcessing(true);
              await onReject(); 
              setIsProcessing(false);
            }}
          >
            <X className="mr-1 h-3 w-3" />
            Reject
          </Button>
        </div>
      )}
      
      {proposal.status === "approved" && (
        <div className="mt-3">
          <Button
            size="sm"
            variant="outline"
            className="h-7 w-full border-orange-500/30 bg-orange-500/10 text-orange-400 hover:bg-orange-500/20"
            onClick={async (e) => { 
              e.stopPropagation(); 
              setIsProcessing(true);
              await onExecute(); 
              setIsProcessing(false);
            }}
          >
            <Zap className="mr-1 h-3 w-3" />
            Execute
          </Button>
        </div>
      )}
    </div>
  )
}

interface ProposalsBoardProps {
  onViewDetails: (proposal: Proposal) => void
}

export function ProposalsBoard({ onViewDetails }: ProposalsBoardProps) {
  const { state, dispatch, refreshProposals } = useGovernance()
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  
  const filteredProposals = state.proposals.filter(p => {
    const matchesSearch = !search || 
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toString().includes(search) ||
      p.deviceLabel.toLowerCase().includes(search.toLowerCase())
    
    const matchesTab = 
      activeTab === "all" ||
      (activeTab === "pending" && p.status === "pending") ||
      (activeTab === "approved" && (p.status === "approved" || p.status === "executed")) ||
      (activeTab === "rejected" && p.status === "rejected")
    
    return matchesSearch && matchesTab
  })
  
  const handleApprove = async (id: number) => {
    try {
      toast.info("Approving on-chain...")
      await approveAction(id)
      toast.success("Proposal approved")
      await refreshProposals()
    } catch (e: any) {
      toast.error("Approval failed", { description: e.message })
    }
  }
  
  const handleReject = async (id: number) => {
    try {
      toast.info("Rejecting on-chain...")
      await rejectAction(id)
      toast.success("Proposal rejected")
      await refreshProposals()
    } catch (e: any) {
      toast.error("Rejection failed", { description: e.message })
    }
  }
  
  const handleExecute = async (id: number) => {
    try {
      toast.info("Executing on-chain...")
      await executeAction(id)
      toast.success("Proposal executed")
      await refreshProposals()
    } catch (e: any) {
      toast.error("Execution failed", { description: e.message })
    }
  }
  
  return (
    <Card className="border-border bg-card/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-primary" />
            Proposals
          </CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by ID or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 bg-background/50 pl-8"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 grid w-full grid-cols-4 bg-secondary/50">
            <TabsTrigger value="all">All ({state.proposals.length})</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({state.proposals.filter(p => p.status === "pending").length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({state.proposals.filter(p => p.status === "approved" || p.status === "executed").length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({state.proposals.filter(p => p.status === "rejected").length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value={activeTab} className="mt-0">
            {filteredProposals.length === 0 ? (
              <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-border">
                <p className="text-sm text-muted-foreground">No proposals found</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProposals.map((proposal) => (
                  <ProposalCard
                    key={proposal.id}
                    proposal={proposal}
                    isSelected={state.selectedProposalId === proposal.id}
                    onSelect={() => dispatch({ type: "SELECT_PROPOSAL", id: proposal.id })}
                    onViewDetails={() => onViewDetails(proposal)}
                    onApprove={() => handleApprove(proposal.id)}
                    onReject={() => handleReject(proposal.id)}
                    onExecute={() => handleExecute(proposal.id)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
