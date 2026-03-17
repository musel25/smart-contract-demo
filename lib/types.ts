export type Role = "planner" | "owner" | "executor"

export type ProposalStatus = "pending" | "approved" | "rejected" | "executed"

export interface Proposal {
  id: number
  title: string
  deviceLabel: string
  configText: string
  scenarioLabel: string
  expectedOutcome: string
  configHash: string
  deviceIdHash: string
  proposer: string
  approved: boolean
  rejected: boolean
  executed: boolean
  status: ProposalStatus
  createdAt: Date
  approvedAt?: Date
  rejectedAt?: Date
  executedAt?: Date
}

export interface ActivityEvent {
  id: string
  timestamp: Date
  role: Role | "system" | "unauthorized"
  action: string
  proposalId?: number
  description: string
  type: "success" | "blocked" | "pending" | "info"
}

export interface RoleInfo {
  name: string
  role: Role
  address: string
  description: string
  allowedActions: string[]
  color: string
  bgColor: string
  borderColor: string
}

export interface ContractInfo {
  address: string
  ownerAddress: string
  executorAddress: string
  plannerAddress: string
  network: string
  proposalCount: number
}
