'use server';

import { abi, contractAddress, getWalletClient, publicClient } from '@/lib/contract-config';
import { revalidatePath } from 'next/cache';

const OWNER_PK = process.env.OWNER_PK as `0x${string}`;
const EXECUTOR_PK = process.env.EXECUTOR_PK as `0x${string}`;
const PLANNER_PK = process.env.PLANNER_PK as `0x${string}`;

export async function getProposalsAction() {
  const count = await publicClient.readContract({
    address: contractAddress,
    abi,
    functionName: 'proposalCount',
  }) as bigint;

  const proposals = [];
  for (let i = 1; i <= Number(count); i++) {
    const p = await publicClient.readContract({
      address: contractAddress,
      abi,
      functionName: 'getProposal',
      args: [BigInt(i)],
    }) as any;
    proposals.push({ ...p, id: i });
  }
  return proposals;
}

export async function proposeAction(configHash: `0x${string}`, deviceId: `0x${string}`) {
  const client = getWalletClient(PLANNER_PK);
  const { request } = await publicClient.simulateContract({
    address: contractAddress,
    abi,
    functionName: 'propose',
    args: [configHash, deviceId],
    account: client.account,
  });
  
  const hash = await client.writeContract(request);
  await publicClient.waitForTransactionReceipt({ hash });
  revalidatePath('/');
  return hash;
}

export async function approveAction(proposalId: number) {
  const client = getWalletClient(OWNER_PK);
  const { request } = await publicClient.simulateContract({
    address: contractAddress,
    abi,
    functionName: 'approve',
    args: [BigInt(proposalId)],
    account: client.account,
  });
  
  const hash = await client.writeContract(request);
  await publicClient.waitForTransactionReceipt({ hash });
  revalidatePath('/');
  return hash;
}

export async function rejectAction(proposalId: number) {
  const client = getWalletClient(OWNER_PK);
  const { request } = await publicClient.simulateContract({
    address: contractAddress,
    abi,
    functionName: 'reject',
    args: [BigInt(proposalId)],
    account: client.account,
  });
  
  const hash = await client.writeContract(request);
  await publicClient.waitForTransactionReceipt({ hash });
  revalidatePath('/');
  return hash;
}

export async function executeAction(proposalId: number) {
  const client = getWalletClient(EXECUTOR_PK);
  const { request } = await publicClient.simulateContract({
    address: contractAddress,
    abi,
    functionName: 'markExecuted',
    args: [BigInt(proposalId)],
    account: client.account,
  });
  
  const hash = await client.writeContract(request);
  await publicClient.waitForTransactionReceipt({ hash });
  revalidatePath('/');
  return hash;
}

// Action for simulating unauthorized attempts
export async function unauthorizedApproveAction(proposalId: number, privateKey: `0x${string}`) {
  const client = getWalletClient(privateKey);
  // We don't simulate here because we want to catch the real revert on-chain if possible, 
  // or at least let the simulation fail and catch it.
  const { request } = await publicClient.simulateContract({
    address: contractAddress,
    abi,
    functionName: 'approve',
    args: [BigInt(proposalId)],
    account: client.account,
  });
  
  const hash = await client.writeContract(request);
  await publicClient.waitForTransactionReceipt({ hash });
  revalidatePath('/');
  return hash;
}

export async function unauthorizedExecuteAction(proposalId: number, privateKey: `0x${string}`) {
  const client = getWalletClient(privateKey);
  const { request } = await publicClient.simulateContract({
    address: contractAddress,
    abi,
    functionName: 'markExecuted',
    args: [BigInt(proposalId)],
    account: client.account,
  });
  
  const hash = await client.writeContract(request);
  await publicClient.waitForTransactionReceipt({ hash });
  revalidatePath('/');
  return hash;
}
