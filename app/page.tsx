"use client"

import { useState } from "react"
import { GovernanceProvider } from "@/components/governance/governance-provider"
import { Header } from "@/components/governance/header"
import { RoleCards } from "@/components/governance/role-cards"
import { WorkflowStrip } from "@/components/governance/workflow-strip"
import { ScenarioRunner } from "@/components/governance/scenario-runner"
import { CreateProposalForm } from "@/components/governance/create-proposal-form"
import { ProposalsBoard } from "@/components/governance/proposals-board"
import { ProposalDetails } from "@/components/governance/proposal-details"
import { ActivityFeed } from "@/components/governance/activity-feed"
import { InvalidActionSimulator } from "@/components/governance/invalid-action-simulator"
import { FooterExplanation } from "@/components/governance/footer-explanation"
import { Toaster } from "sonner"
import type { Proposal } from "@/lib/types"

function DashboardContent() {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null)
  
  const handleViewDetails = (proposal: Proposal) => {
    setSelectedProposal(proposal)
    setDetailsOpen(true)
  }
  
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-[1600px] px-4 py-6">
        <div className="space-y-6">
          {/* Role Cards */}
          <section>
            <h2 className="sr-only">System Roles</h2>
            <RoleCards />
          </section>
          
          {/* Workflow Strip */}
          <section>
            <h2 className="sr-only">Governance Workflow</h2>
            <WorkflowStrip />
          </section>
          
          {/* Scenario Runner */}
          <section>
            <h2 className="sr-only">Demo Scenarios</h2>
            <ScenarioRunner />
          </section>
          
          {/* Main Content Grid */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column - Proposals Board + Create Form */}
            <div className="space-y-6 lg:col-span-2">
              <section>
                <h2 className="sr-only">Proposals</h2>
                <ProposalsBoard onViewDetails={handleViewDetails} />
              </section>
              
              <section>
                <h2 className="sr-only">Create New Proposal</h2>
                <CreateProposalForm />
              </section>
              
              <section>
                <h2 className="sr-only">Invalid Action Testing</h2>
                <InvalidActionSimulator />
              </section>
            </div>
            
            {/* Right Column - Activity Feed */}
            <div className="lg:col-span-1">
              <section>
                <h2 className="sr-only">Activity Feed</h2>
                <ActivityFeed />
              </section>
            </div>
          </div>
          
          {/* Footer Explanation */}
          <section>
            <h2 className="sr-only">About This Demo</h2>
            <FooterExplanation />
          </section>
        </div>
      </main>
      
      {/* Proposal Details Sheet */}
      <ProposalDetails
        proposal={selectedProposal}
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
      />
    </div>
  )
}

export default function GovernanceDashboard() {
  return (
    <GovernanceProvider>
      <DashboardContent />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "oklch(0.18 0.005 285)",
            border: "1px solid oklch(0.28 0.01 285)",
            color: "oklch(0.95 0 0)",
          },
        }}
      />
    </GovernanceProvider>
  )
}
