"use client"

import { useState } from "react"
import { Play, CheckCircle, XCircle, AlertTriangle, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useGovernance } from "@/lib/governance-store"
import { CONTRACT_INFO } from "@/lib/mock-data"
import { toast } from "sonner"
import { keccak256, toBytes } from "viem"
import { 
  proposeAction, 
  approveAction, 
  rejectAction, 
  executeAction,
  unauthorizedApproveAction,
  unauthorizedExecuteAction
} from "@/app/actions/governance"

interface Scenario {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  color: string
}

const scenarios: Scenario[] = [
  {
    id: "happy-path",
    name: "Happy Path",
    description: "Create → Approve → Execute",
    icon: <CheckCircle className="h-4 w-4" />,
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20",
  },
  {
    id: "pending-execution",
    name: "Pending Execution Failure",
    description: "Execute before approval",
    icon: <AlertTriangle className="h-4 w-4" />,
    color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/20",
  },
  {
    id: "wrong-approver",
    name: "Wrong Approver",
    description: "Unauthorized approval attempt",
    icon: <XCircle className="h-4 w-4" />,
    color: "text-red-400 bg-red-500/10 border-red-500/30 hover:bg-red-500/20",
  },
  {
    id: "rejected-execution",
    name: "Rejected Execution Failure",
    description: "Execute after rejection",
    icon: <XCircle className="h-4 w-4" />,
    color: "text-red-400 bg-red-500/10 border-red-500/30 hover:bg-red-500/20",
  },
  {
    id: "wrong-executor",
    name: "Wrong Executor",
    description: "Unauthorized execution attempt",
    icon: <XCircle className="h-4 w-4" />,
    color: "text-orange-400 bg-orange-500/10 border-orange-500/30 hover:bg-orange-500/20",
  },
]

export function ScenarioRunner() {
  const { state, dispatch, simulateInvalidAction, refreshProposals } = useGovernance()
  const [runningScenario, setRunningScenario] = useState<string | null>(null)
  
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

  const PLANNER_PK = "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a"; // For unauthorized simulation
  
  const runScenario = async (scenarioId: string) => {
    setRunningScenario(scenarioId)
    
    try {
      switch (scenarioId) {
        case "happy-path": {
          toast.info("1/3: Proposing on-chain (Planner role)...")
          await delay(500)
          
          const deviceIdHash = keccak256(toBytes("xr-scenario-demo"))
          const configHash = keccak256(toBytes("sensor-group demo\n  sensor-path test/path"))
          
          await proposeAction(configHash, deviceIdHash)
          toast.success("Proposal created on-chain")
          await refreshProposals()
          
          const newId = Math.max(...state.proposals.map(p => p.id), 0) + 1
          
          await delay(1500)
          toast.info("2/3: Owner approving proposal...")
          await delay(500)
          await approveAction(newId)
          toast.success("Proposal approved by owner")
          await refreshProposals()
          
          await delay(1500)
          toast.info("3/3: Executor acknowledging execution...")
          await delay(500)
          await executeAction(newId)
          toast.success("Execution acknowledged on-chain")
          await refreshProposals()
          
          dispatch({ type: "SELECT_PROPOSAL", id: newId })
          break
        }
        
        case "pending-execution": {
          toast.info("1/2: Proposing on-chain...")
          await delay(500)
          
          const deviceIdHash = keccak256(toBytes("xr-pending-demo"))
          const configHash = keccak256(toBytes("sensor-group pending\n  sensor-path pending/test"))
          
          await proposeAction(configHash, deviceIdHash)
          toast.success("Proposal created")
          await refreshProposals()
          
          const pendingId = Math.max(...state.proposals.map(p => p.id), 0) + 1
          
          await delay(1500)
          toast.info("2/2: Executor attempting execution (EXPECTED REVERT)...")
          await delay(500)
          
          try {
            await executeAction(pendingId)
            toast.error("Error: Execution should have reverted!")
          } catch (e: any) {
            console.log("Expected revert caught:", e)
            simulateInvalidAction(
              "Execute",
              "executor",
              pendingId,
              "On-Chain Revert: ProposalNotApproved()"
            )
          }
          
          dispatch({ type: "SELECT_PROPOSAL", id: pendingId })
          break
        }
        
        case "wrong-approver": {
          const targetId = state.proposals.find(p => p.status === "pending")?.id || 1
          
          toast.info("Unauthorized actor attempting approval (EXPECTED REVERT)...")
          await delay(800)
          
          try {
            // Use Planner PK to try and approve (only Owner can)
            await unauthorizedApproveAction(targetId, PLANNER_PK)
            toast.error("Error: Approval should have reverted!")
          } catch (e: any) {
            simulateInvalidAction(
              "Approve",
              "unauthorized",
              targetId,
              "On-Chain Revert: OwnableUnauthorizedAccount()"
            )
          }
          
          dispatch({ type: "SELECT_PROPOSAL", id: targetId })
          break
        }
        
        case "rejected-execution": {
          toast.info("1/3: Proposing for rejection...")
          await delay(500)
          
          const deviceIdHash = keccak256(toBytes("xr-reject-demo"))
          const configHash = keccak256(toBytes("sensor-group invalid\n  sensor-path invalid/config"))
          
          await proposeAction(configHash, deviceIdHash)
          await refreshProposals()
          const rejectId = Math.max(...state.proposals.map(p => p.id), 0) + 1
          
          await delay(1000)
          toast.info("2/3: Owner rejecting proposal...")
          await delay(500)
          await rejectAction(rejectId)
          toast.warning("Proposal rejected on-chain")
          await refreshProposals()
          
          await delay(1500)
          toast.info("3/3: Executor attempting execution on rejected proposal (EXPECTED REVERT)...")
          await delay(500)
          
          try {
            await executeAction(rejectId)
            toast.error("Error: Execution should have reverted!")
          } catch (e: any) {
            simulateInvalidAction(
              "Execute",
              "executor",
              rejectId,
              "On-Chain Revert: ProposalNotApproved()"
            )
          }
          
          dispatch({ type: "SELECT_PROPOSAL", id: rejectId })
          break
        }
        
        case "wrong-executor": {
          let targetId = state.proposals.find(p => p.status === "approved")?.id
          
          if (!targetId) {
            toast.info("Creating and approving proposal for demo...")
            const deviceIdHash = keccak256(toBytes("xr-executor-demo"))
            const configHash = keccak256(toBytes("sensor-group test\n  sensor-path test/path"))
            await proposeAction(configHash, deviceIdHash)
            await refreshProposals()
            targetId = Math.max(...state.proposals.map(p => p.id), 0) + 1
            await approveAction(targetId)
            await refreshProposals()
          }
          
          await delay(1000)
          toast.info("Wrong actor (Planner) attempting execution (EXPECTED REVERT)...")
          await delay(500)
          
          try {
            await unauthorizedExecuteAction(targetId, PLANNER_PK)
            toast.error("Error: Execution should have reverted!")
          } catch (e: any) {
            simulateInvalidAction(
              "Execute",
              "unauthorized",
              targetId,
              "On-Chain Revert: NotExecutor()"
            )
          }
          
          dispatch({ type: "SELECT_PROPOSAL", id: targetId })
          break
        }
      }
    } catch (error: any) {
      console.error("Scenario execution failed:", error)
      toast.error("Scenario Error", { description: error.message || "Unknown error occurred" })
    } finally {
      setRunningScenario(null)
    }
  }
  
  return (
    <Card className="border-border bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Play className="h-4 w-4 text-primary" />
          Demo Scenarios
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {scenarios.map((scenario) => (
            <Button
              key={scenario.id}
              variant="outline"
              className={`h-auto flex-col items-start gap-1 p-3 ${scenario.color}`}
              onClick={() => runScenario(scenario.id)}
              disabled={runningScenario !== null}
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  {runningScenario === scenario.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    scenario.icon
                  )}
                  {scenario.name}
                </span>
              </div>
              <span className="text-left text-xs opacity-70">{scenario.description}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
