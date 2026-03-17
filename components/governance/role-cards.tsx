"use client"

import { Copy, Pencil, Shield, Zap } from "lucide-react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ROLES } from "@/lib/mock-data"
import type { Role } from "@/lib/types"
import { toast } from "sonner"

const roleIcons: Record<Role, React.ReactNode> = {
  planner: <Pencil className="h-5 w-5" />,
  owner: <Shield className="h-5 w-5" />,
  executor: <Zap className="h-5 w-5" />,
}

export function RoleCards() {
  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address)
    toast.success("Address copied to clipboard")
  }
  
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {ROLES.map((role) => (
        <Card
          key={role.role}
          className={`${role.bgColor} ${role.borderColor} border transition-all hover:border-opacity-60`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${role.bgColor} ${role.color}`}>
                {roleIcons[role.role]}
              </div>
              <div>
                <h3 className={`font-semibold ${role.color}`}>{role.name}</h3>
                <p className="text-xs text-muted-foreground">{role.description}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => handleCopy(role.address)}
                    className="flex w-full items-center justify-between rounded-md bg-background/50 px-2 py-1.5 transition-colors hover:bg-background/80"
                  >
                    <code className="font-mono text-xs text-muted-foreground">
                      {role.address.slice(0, 10)}...{role.address.slice(-6)}
                    </code>
                    <Copy className="h-3 w-3 text-muted-foreground" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-mono text-xs">{role.address}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <div className="flex flex-wrap gap-1.5">
              {role.allowedActions.map((action) => (
                <Badge
                  key={action}
                  variant="secondary"
                  className={`text-xs ${role.color} bg-background/50`}
                >
                  {action}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
