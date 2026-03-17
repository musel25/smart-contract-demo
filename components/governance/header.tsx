"use client"

import { Copy, Network, FileCode2, RefreshCcw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { CONTRACT_INFO } from "@/lib/mock-data"
import { useGovernance } from "@/lib/governance-store"
import { toast } from "sonner"

function CopyableAddress({ label, address }: { label: string; address: string }) {
  const truncated = `${address.slice(0, 6)}...${address.slice(-4)}`
  
  const handleCopy = () => {
    navigator.clipboard.writeText(address)
    toast.success("Address copied to clipboard")
  }
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 rounded-md bg-secondary/50 px-2 py-1 transition-colors hover:bg-secondary"
          >
            <span className="text-xs text-muted-foreground">{label}</span>
            <code className="font-mono text-xs text-foreground">{truncated}</code>
            <Copy className="h-3 w-3 text-muted-foreground" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-mono text-xs">{address}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export function Header() {
  const { state, dispatch } = useGovernance()
  
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="mx-auto max-w-[1600px] px-4 py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Title Section */}
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20">
              <FileCode2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">Telemetry Governance MVP</h1>
              <p className="text-sm text-muted-foreground">On-chain approval workflow for telemetry proposals</p>
            </div>
          </div>
          
          {/* Status Section */}
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="outline" className="gap-1.5 border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Network className="h-3 w-3" />
              {CONTRACT_INFO.network}
            </Badge>
            
            <CopyableAddress label="Contract" address={CONTRACT_INFO.address} />
            <CopyableAddress label="Owner" address={CONTRACT_INFO.ownerAddress} />
            <CopyableAddress label="Executor" address={CONTRACT_INFO.executorAddress} />
            
            <div className="flex items-center gap-2 rounded-md bg-secondary/50 px-3 py-1">
              <span className="text-xs text-muted-foreground">Proposals</span>
              <span className="font-mono text-sm font-medium text-foreground">{state.proposals.length}</span>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                dispatch({ type: "RESET_DEMO" })
                toast.info("Demo state reset")
              }}
              className="gap-1.5"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              Reset Demo
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
