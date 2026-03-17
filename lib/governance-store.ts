"use client"

import { createContext, useContext } from "react"
import type { Proposal, ActivityEvent, Role } from "./types"
import { INITIAL_PROPOSALS, INITIAL_ACTIVITY, generateMockHash, CONTRACT_INFO } from "./mock-data"

export interface GovernanceState {
  proposals: Proposal[]
  activity: ActivityEvent[]
  selectedProposalId: number | null
}

export type GovernanceAction =
  | { type: "SELECT_PROPOSAL"; id: number | null }
  | { type: "SET_PROPOSALS"; proposals: Proposal[]; activity: ActivityEvent[] }
  | { type: "CREATE_PROPOSAL"; proposal: Omit<Proposal, "id" | "configHash" | "deviceIdHash" | "proposer" | "approved" | "rejected" | "executed" | "status" | "createdAt"> }
  | { type: "APPROVE_PROPOSAL"; id: number }
  | { type: "REJECT_PROPOSAL"; id: number }
  | { type: "EXECUTE_PROPOSAL"; id: number }
  | { type: "ADD_ACTIVITY"; event: Omit<ActivityEvent, "id" | "timestamp"> }
  | { type: "RESET_DEMO" }

export const initialState: GovernanceState = {
  proposals: [],
  activity: [],
  selectedProposalId: null,
}

export function governanceReducer(state: GovernanceState, action: GovernanceAction): GovernanceState {
  switch (action.type) {
    case "SELECT_PROPOSAL":
      return { ...state, selectedProposalId: action.id }

    case "SET_PROPOSALS":
      return { ...state, proposals: action.proposals, activity: action.activity }
    
    case "CREATE_PROPOSAL": {
      const newId = Math.max(...state.proposals.map(p => p.id), 0) + 1
      const newProposal: Proposal = {
        ...action.proposal,
        id: newId,
        configHash: generateMockHash(),
        deviceIdHash: generateMockHash(),
        proposer: CONTRACT_INFO.plannerAddress,
        approved: false,
        rejected: false,
        executed: false,
        status: "pending",
        createdAt: new Date(),
      }
      const newActivity: ActivityEvent = {
        id: `activity-${Date.now()}`,
        timestamp: new Date(),
        role: "planner",
        action: "ProposalCreated",
        proposalId: newId,
        description: `${newProposal.title} proposal created`,
        type: "success",
      }
      return {
        ...state,
        proposals: [...state.proposals, newProposal],
        activity: [newActivity, ...state.activity],
        selectedProposalId: newId,
      }
    }
    
    case "APPROVE_PROPOSAL": {
      const newActivity: ActivityEvent = {
        id: `activity-${Date.now()}`,
        timestamp: new Date(),
        role: "owner",
        action: "ProposalApproved",
        proposalId: action.id,
        description: `Proposal #${action.id} approved by owner`,
        type: "success",
      }
      return {
        ...state,
        proposals: state.proposals.map(p =>
          p.id === action.id
            ? { ...p, approved: true, status: "approved", approvedAt: new Date() }
            : p
        ),
        activity: [newActivity, ...state.activity],
      }
    }
    
    case "REJECT_PROPOSAL": {
      const newActivity: ActivityEvent = {
        id: `activity-${Date.now()}`,
        timestamp: new Date(),
        role: "owner",
        action: "ProposalRejected",
        proposalId: action.id,
        description: `Proposal #${action.id} rejected by owner`,
        type: "blocked",
      }
      return {
        ...state,
        proposals: state.proposals.map(p =>
          p.id === action.id
            ? { ...p, rejected: true, status: "rejected", rejectedAt: new Date() }
            : p
        ),
        activity: [newActivity, ...state.activity],
      }
    }
    
    case "EXECUTE_PROPOSAL": {
      const newActivity: ActivityEvent = {
        id: `activity-${Date.now()}`,
        timestamp: new Date(),
        role: "executor",
        action: "ProposalExecuted",
        proposalId: action.id,
        description: `Execution acknowledged on-chain for proposal #${action.id}`,
        type: "success",
      }
      return {
        ...state,
        proposals: state.proposals.map(p =>
          p.id === action.id
            ? { ...p, executed: true, status: "executed", executedAt: new Date() }
            : p
        ),
        activity: [newActivity, ...state.activity],
      }
    }
    
    case "ADD_ACTIVITY": {
      const newActivity: ActivityEvent = {
        ...action.event,
        id: `activity-${Date.now()}-${Math.random()}`,
        timestamp: new Date(),
      }
      return {
        ...state,
        activity: [newActivity, ...state.activity],
      }
    }
    
    case "RESET_DEMO":
      return initialState
    
    default:
      return state
  }
}

export interface GovernanceContextType {
  state: GovernanceState
  dispatch: React.Dispatch<GovernanceAction>
  refreshProposals: () => Promise<void>
  // Helper actions for invalid action simulation
  simulateInvalidAction: (actionType: string, role: Role | "unauthorized", proposalId: number, reason: string) => void
}

export const GovernanceContext = createContext<GovernanceContextType | null>(null)

export function useGovernance() {
  const context = useContext(GovernanceContext)
  if (!context) {
    throw new Error("useGovernance must be used within a GovernanceProvider")
  }
  return context
}
