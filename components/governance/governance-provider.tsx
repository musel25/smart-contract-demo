"use client"

import { useReducer, useCallback, type ReactNode, useEffect } from "react"
import { GovernanceContext, governanceReducer, initialState } from "@/lib/governance-store"
import type { Role, Proposal, ActivityEvent } from "@/lib/types"
import { toast } from "sonner"
import { publicClient, contractAddress, abi } from "@/lib/contract-config"
import { INITIAL_PROPOSALS } from "@/lib/mock-data"
import { getProposalsAction } from "@/app/actions/governance"

export function GovernanceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(governanceReducer, initialState)

  const refreshProposals = useCallback(async () => {
    try {
      const onChainData = await getProposalsAction();

      const proposals: Proposal[] = [];
      const activities: ActivityEvent[] = [];

      for (const p of onChainData) {
        const i = p.id;
        // Map contract proposal to UI proposal
        // For the demo, we try to match with mock data titles/configs if they match hashes
        // or just show generic names
        const mockMatch = INITIAL_PROPOSALS.find(mp => mp.configHash === p.configHash);

        const proposal: Proposal = {
          id: i,
          title: mockMatch?.title || `Proposal #${i}`,
          deviceLabel: mockMatch?.deviceLabel || `Device ${p.deviceId.slice(0, 10)}...`,
          configText: mockMatch?.configText || "Config commitment only (on-chain)",
          scenarioLabel: mockMatch?.scenarioLabel || "On-chain Proposal",
          expectedOutcome: mockMatch?.expectedOutcome || "Contract execution",
          configHash: p.configHash,
          deviceIdHash: p.deviceId,
          proposer: p.proposer,
          approved: p.approved,
          rejected: p.rejected,
          executed: p.executed,
          status: p.executed ? 'executed' : p.rejected ? 'rejected' : p.approved ? 'approved' : 'pending',
          createdAt: new Date(), // Contract doesn't store timestamp, we'd need events for this
        };
        proposals.push(proposal);

        // Add events for activity feed
        activities.push({
          id: `onchain-create-${i}`,
          timestamp: new Date(),
          role: 'planner',
          action: 'ProposalCreated',
          proposalId: i,
          description: `Proposal #${i} loaded from chain`,
          type: 'success'
        });

        if (p.approved) {
          activities.push({
            id: `onchain-approve-${i}`,
            timestamp: new Date(),
            role: 'owner',
            action: 'ProposalApproved',
            proposalId: i,
            description: `Proposal #${i} approved on-chain`,
            type: 'success'
          });
        }
        if (p.rejected) {
          activities.push({
            id: `onchain-reject-${i}`,
            timestamp: new Date(),
            role: 'owner',
            action: 'ProposalRejected',
            proposalId: i,
            description: `Proposal #${i} rejected on-chain`,
            type: 'blocked'
          });
        }
        if (p.executed) {
          activities.push({
            id: `onchain-execute-${i}`,
            timestamp: new Date(),
            role: 'executor',
            action: 'ProposalExecuted',
            proposalId: i,
            description: `Proposal #${i} executed on-chain`,
            type: 'success'
          });
        }
      }

      dispatch({ type: 'SET_PROPOSALS', proposals, activity: activities.reverse() });
    } catch (error) {
      console.error("Failed to refresh proposals:", error);
      toast.error("Chain Sync Failed", { description: "Make sure Anvil is running and contract is deployed." });
    }
  }, []);

  useEffect(() => {
    refreshProposals();
  }, [refreshProposals]);
  
  const simulateInvalidAction = useCallback(
    (actionType: string, role: Role | "unauthorized", proposalId: number, reason: string) => {
      // Show error toast
      toast.error(`Action Blocked: ${actionType}`, {
        description: reason,
        duration: 4000,
      })
      
      // Add to activity feed
      dispatch({
        type: "ADD_ACTIVITY",
        event: {
          role,
          action: `${actionType} Blocked`,
          proposalId,
          description: reason,
          type: "blocked",
        },
      })
    },
    []
  )
  
  return (
    <GovernanceContext value={{ state, dispatch, refreshProposals, simulateInvalidAction }}>
      {children}
    </GovernanceContext>
  )
}
