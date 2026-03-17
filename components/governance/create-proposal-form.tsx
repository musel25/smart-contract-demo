"use client"

import { useState } from "react"
import { PlusCircle, Loader2, Wand2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { useGovernance } from "@/lib/governance-store"
import { PRESET_CONFIGS } from "@/lib/mock-data"
import { toast } from "sonner"
import { proposeAction } from "@/app/actions/governance"
import { keccak256, toBytes } from "viem"

export function CreateProposalForm() {
  const { refreshProposals } = useGovernance()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    deviceLabel: "",
    configText: "",
    scenarioLabel: "",
    expectedOutcome: "",
  })
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title || !formData.deviceLabel || !formData.configText) {
      toast.error("Please fill in required fields")
      return
    }
    
    setIsSubmitting(true)
    
    try {
      toast.info("Sending proposal to blockchain...")
      const configHash = keccak256(toBytes(formData.configText))
      const deviceIdHash = keccak256(toBytes(formData.deviceLabel))
      
      await proposeAction(configHash, deviceIdHash)
      
      toast.success("Proposal created successfully on-chain")
      await refreshProposals()
      
      // Reset form
      setFormData({
        title: "",
        deviceLabel: "",
        configText: "",
        scenarioLabel: "",
        expectedOutcome: "",
      })
    } catch (error: any) {
      console.error("Proposal creation failed:", error)
      toast.error("Proposal Creation Failed", { description: error.message })
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const applyPreset = (presetKey: keyof typeof PRESET_CONFIGS) => {
    const preset = PRESET_CONFIGS[presetKey]
    setFormData(preset)
    toast.info(`Applied "${preset.title}" preset`)
  }
  
  return (
    <Card className="border-border bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <PlusCircle className="h-4 w-4 text-primary" />
          Create Proposal
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Preset buttons */}
          <div className="flex flex-wrap gap-2">
            <span className="flex items-center text-xs text-muted-foreground">
              <Wand2 className="mr-1 h-3 w-3" />
              Presets:
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => applyPreset("bgpGrpc")}
            >
              BGP gRPC (no TLS)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => applyPreset("pendingDemo")}
            >
              Pending Demo
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => applyPreset("rejectedDemo")}
            >
              Rejected Demo
            </Button>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="title">Proposal Title *</FieldLabel>
                <Input
                  id="title"
                  placeholder="e.g., BGP Telemetry Config"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="bg-background/50"
                />
              </Field>
            </FieldGroup>
            
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="deviceLabel">Device Label *</FieldLabel>
                <Input
                  id="deviceLabel"
                  placeholder="e.g., xr-lab-01"
                  value={formData.deviceLabel}
                  onChange={(e) => setFormData(prev => ({ ...prev, deviceLabel: e.target.value }))}
                  className="bg-background/50"
                />
              </Field>
            </FieldGroup>
          </div>
          
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="configText">Telemetry Config *</FieldLabel>
              <Textarea
                id="configText"
                placeholder="Enter raw telemetry configuration..."
                value={formData.configText}
                onChange={(e) => setFormData(prev => ({ ...prev, configText: e.target.value }))}
                className="min-h-[120px] bg-background/50 font-mono text-sm"
              />
            </Field>
          </FieldGroup>
          
          <div className="grid gap-4 md:grid-cols-2">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="scenarioLabel">Scenario Label</FieldLabel>
                <Input
                  id="scenarioLabel"
                  placeholder="e.g., Happy Path"
                  value={formData.scenarioLabel}
                  onChange={(e) => setFormData(prev => ({ ...prev, scenarioLabel: e.target.value }))}
                  className="bg-background/50"
                />
              </Field>
            </FieldGroup>
            
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="expectedOutcome">Expected Outcome</FieldLabel>
                <Input
                  id="expectedOutcome"
                  placeholder="e.g., Approved then executed"
                  value={formData.expectedOutcome}
                  onChange={(e) => setFormData(prev => ({ ...prev, expectedOutcome: e.target.value }))}
                  className="bg-background/50"
                />
              </Field>
            </FieldGroup>
          </div>
          
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Proposal...
              </>
            ) : (
              <>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create Proposal
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
