import type { Proposal, ActivityEvent, RoleInfo, ContractInfo } from "./types"

export const CONTRACT_INFO: ContractInfo = {
  address: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  ownerAddress: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  executorAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  plannerAddress: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
  network: "Anvil Localhost",
  proposalCount: 3,
}

export const ROLES: RoleInfo[] = [
  {
    name: "Planner",
    role: "planner",
    address: CONTRACT_INFO.plannerAddress,
    description: "Creates telemetry configuration proposals for review",
    allowedActions: ["Create Proposal"],
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
  },
  {
    name: "Owner",
    role: "owner",
    address: CONTRACT_INFO.ownerAddress,
    description: "Approves or rejects proposals submitted by planners",
    allowedActions: ["Approve Proposal", "Reject Proposal"],
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
  },
  {
    name: "Executor",
    role: "executor",
    address: CONTRACT_INFO.executorAddress,
    description: "Executes approved proposals to acknowledge configuration",
    allowedActions: ["Execute Proposal"],
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
  },
]

export const INITIAL_PROPOSALS: Proposal[] = [
  {
    id: 1,
    title: "BGP Telemetry Config",
    deviceLabel: "xr-lab-01",
    configText: `sensor-group bgp-sensors
  sensor-path Cisco-IOS-XR-ipv4-bgp-oper:bgp/instances/instance/instance-active/default-vrf/neighbors
subscription bgp-sub
  sensor-group-id bgp-sensors sample-interval 30000
  destination-id grpc-collector`,
    scenarioLabel: "Happy Path",
    expectedOutcome: "Approved then executed",
    configHash: "0x7d3e8f2a1b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e",
    deviceIdHash: "0xa1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2",
    proposer: CONTRACT_INFO.plannerAddress,
    approved: true,
    rejected: false,
    executed: true,
    status: "executed",
    createdAt: new Date(Date.now() - 3600000 * 3),
    approvedAt: new Date(Date.now() - 3600000 * 2),
    executedAt: new Date(Date.now() - 3600000),
  },
  {
    id: 2,
    title: "Pending Demo Proposal",
    deviceLabel: "xr-lab-02",
    configText: `sensor-group interface-sensors
  sensor-path Cisco-IOS-XR-infra-statsd-oper:infra-statistics/interfaces/interface/latest/generic-counters
subscription interface-sub
  sensor-group-id interface-sensors sample-interval 10000
  destination-id grpc-collector`,
    scenarioLabel: "Pending Execution Failure",
    expectedOutcome: "Execution blocked before approval",
    configHash: "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
    deviceIdHash: "0xb2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3",
    proposer: CONTRACT_INFO.plannerAddress,
    approved: false,
    rejected: false,
    executed: false,
    status: "pending",
    createdAt: new Date(Date.now() - 1800000),
  },
  {
    id: 3,
    title: "Rejected Demo Proposal",
    deviceLabel: "xr-lab-03",
    configText: `sensor-group cpu-sensors
  sensor-path Cisco-IOS-XR-wdsysmon-fd-oper:system-monitoring/cpu-utilization
subscription cpu-sub
  sensor-group-id cpu-sensors sample-interval 5000
  destination-id grpc-collector`,
    scenarioLabel: "Rejected Execution Failure",
    expectedOutcome: "Rejected then execution blocked",
    configHash: "0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d",
    deviceIdHash: "0xc3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4",
    proposer: CONTRACT_INFO.plannerAddress,
    approved: false,
    rejected: true,
    executed: false,
    status: "rejected",
    createdAt: new Date(Date.now() - 7200000),
    rejectedAt: new Date(Date.now() - 5400000),
  },
]

export const INITIAL_ACTIVITY: ActivityEvent[] = [
  {
    id: "1",
    timestamp: new Date(Date.now() - 3600000 * 3),
    role: "planner",
    action: "ProposalCreated",
    proposalId: 1,
    description: "BGP Telemetry Config proposal created",
    type: "success",
  },
  {
    id: "2",
    timestamp: new Date(Date.now() - 3600000 * 2),
    role: "owner",
    action: "ProposalApproved",
    proposalId: 1,
    description: "BGP Telemetry Config approved by owner",
    type: "success",
  },
  {
    id: "3",
    timestamp: new Date(Date.now() - 3600000),
    role: "executor",
    action: "ProposalExecuted",
    proposalId: 1,
    description: "Execution acknowledged on-chain",
    type: "success",
  },
  {
    id: "4",
    timestamp: new Date(Date.now() - 7200000),
    role: "planner",
    action: "ProposalCreated",
    proposalId: 3,
    description: "Rejected Demo Proposal created",
    type: "success",
  },
  {
    id: "5",
    timestamp: new Date(Date.now() - 5400000),
    role: "owner",
    action: "ProposalRejected",
    proposalId: 3,
    description: "Rejected Demo Proposal rejected by owner",
    type: "blocked",
  },
  {
    id: "6",
    timestamp: new Date(Date.now() - 1800000),
    role: "planner",
    action: "ProposalCreated",
    proposalId: 2,
    description: "Pending Demo Proposal created",
    type: "pending",
  },
]

export const PRESET_CONFIGS = {
  bgpGrpc: {
    title: "BGP Telemetry via gRPC (no TLS)",
    deviceLabel: "xr-edge-01",
    configText: `sensor-group bgp-neighbors
  sensor-path Cisco-IOS-XR-ipv4-bgp-oper:bgp/instances/instance/instance-active/default-vrf/neighbors
  sensor-path Cisco-IOS-XR-ipv4-bgp-oper:bgp/instances/instance/instance-active/default-vrf/process-info
subscription bgp-telemetry
  sensor-group-id bgp-neighbors sample-interval 30000
  destination-id grpc-no-tls`,
    scenarioLabel: "Production Config",
    expectedOutcome: "Standard approval workflow",
  },
  pendingDemo: {
    title: "Pending Demo Config",
    deviceLabel: "xr-demo-pending",
    configText: `sensor-group demo-sensors
  sensor-path Cisco-IOS-XR-infra-statsd-oper:infra-statistics
subscription demo-sub
  sensor-group-id demo-sensors sample-interval 15000`,
    scenarioLabel: "Pending Execution Failure",
    expectedOutcome: "Will be blocked if execution attempted before approval",
  },
  rejectedDemo: {
    title: "Rejected Demo Config",
    deviceLabel: "xr-demo-rejected",
    configText: `sensor-group invalid-sensors
  sensor-path unknown-path:invalid/config
subscription invalid-sub
  sensor-group-id invalid-sensors sample-interval 1000`,
    scenarioLabel: "Rejected Execution Failure",
    expectedOutcome: "Will be rejected, then execution will be blocked",
  },
}

export function generateMockHash(): string {
  const chars = "0123456789abcdef"
  let hash = "0x"
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)]
  }
  return hash
}
