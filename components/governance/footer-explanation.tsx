"use client"

import { Info, Database, Eye, AlertCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export function FooterExplanation() {
  return (
    <Card className="border-border bg-card/30">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/20">
            <Info className="h-4 w-4 text-primary" />
          </div>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-foreground">About This Demo</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                This interface visualizes governance enforcement for telemetry configuration proposals. 
                It demonstrates how on-chain approval workflows control access to proposal lifecycle transitions.
              </p>
            </div>
            
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex gap-3">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-foreground">On-Chain Storage</p>
                  <p className="text-xs text-muted-foreground">
                    Hashes and governance decisions are stored on-chain for verification
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Eye className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
                <div>
                  <p className="text-sm font-medium text-foreground">Off-Chain Metadata</p>
                  <p className="text-xs text-muted-foreground">
                    Human-readable proposal details are displayed from off-chain storage
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
                <div>
                  <p className="text-sm font-medium text-foreground">Important Note</p>
                  <p className="text-xs text-muted-foreground">
                    Execution acknowledged on-chain does not prove router configuration was applied
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
