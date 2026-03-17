"use client"

import { useState } from "react"
import { AlertTriangle, ChevronDown, ChevronUp, ShieldAlert, Ban, UserX } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { useGovernance } from "@/lib/governance-store"
import { toast } from "sonner"

interface InvalidAction {
  id: string
  label: string
  description: string
  icon: React.ReactNode
  errorMessage: string
  role: "planner" | "executor" | "owner" | "unauthorized"
}

const invalidActions: InvalidAction[] = [
  {
    id: "planner-approve",
    label: "Planner tries to approve",
    description: "Unauthorized role attempting approval",
    icon: <UserX className="h-4 w-4" />,
    errorMessage: "NotOwner: Only the contract owner can approve proposals",
    role: "planner",
  },
  {
    id: "executor-approve",
    label: "Executor tries to approve",
    description: "Wrong role attempting approval",
    icon: <ShieldAlert className="h-4 w-4" />,
    errorMessage: "NotOwner: Only the contract owner can approve proposals",
    role: "executor",
  },
  {
    id: "planner-execute",
    label: "Planner tries to execute",
    description: "Unauthorized role attempting execution",
    icon: <UserX className="h-4 w-4" />,
    errorMessage: "NotExecutor: Only the designated executor can execute proposals",
    role: "planner",
  },
  {
    id: "owner-execute",
    label: "Owner tries to execute",
    description: "Wrong role attempting execution",
    icon: <ShieldAlert className="h-4 w-4" />,
    errorMessage: "NotExecutor: Only the designated executor can execute proposals",
    role: "owner",
  },
  {
    id: "early-execute",
    label: "Executor before approval",
    description: "Execution attempt on pending proposal",
    icon: <Ban className="h-4 w-4" />,
    errorMessage: "NotApproved: Proposal must be approved before execution",
    role: "executor",
  },
]

export function InvalidActionSimulator() {
  const [isOpen, setIsOpen] = useState(false)
  const { state, simulateInvalidAction } = useGovernance()
  
  const selectedProposal = state.proposals.find(p => p.id === state.selectedProposalId)
  
  const handleInvalidAction = (action: InvalidAction) => {
    if (!selectedProposal) {
      toast.error("Please select a proposal first")
      return
    }
    
    const actionType = action.id.includes("approve") ? "Approve" : "Execute"
    
    simulateInvalidAction(
      actionType,
      action.role,
      selectedProposal.id,
      action.errorMessage
    )
  }
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-red-500/20 bg-red-500/5">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer pb-3 transition-colors hover:bg-red-500/10">
            <CardTitle className="flex items-center justify-between text-base">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="h-4 w-4" />
                Invalid Action Simulator
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-normal text-muted-foreground">
                  Test governance enforcement
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0">
            {!selectedProposal ? (
              <div className="rounded-lg border border-dashed border-red-500/30 bg-red-500/5 p-4 text-center">
                <p className="text-sm text-muted-foreground">
                  Select a proposal to test invalid actions
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg bg-secondary/30 p-3">
                  <p className="text-sm text-muted-foreground">
                    Testing on: <span className="font-medium text-foreground">Proposal #{selectedProposal.id}</span>
                    <span className="ml-2 text-xs">({selectedProposal.status})</span>
                  </p>
                </div>
                
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {invalidActions.map((action) => (
                    <Button
                      key={action.id}
                      variant="outline"
                      className="h-auto flex-col items-start gap-1 border-red-500/30 bg-red-500/10 p-3 text-red-300 hover:bg-red-500/20 hover:text-red-200"
                      onClick={() => handleInvalidAction(action)}
                    >
                      <div className="flex w-full items-center gap-2">
                        {action.icon}
                        <span className="text-sm font-medium">{action.label}</span>
                      </div>
                      <span className="text-left text-xs text-red-400/70">{action.description}</span>
                    </Button>
                  ))}
                </div>
                
                <p className="text-xs text-muted-foreground">
                  These actions will be blocked and logged in the activity feed, demonstrating governance enforcement.
                </p>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}
