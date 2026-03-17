import { createPublicClient, createWalletClient, http } from 'viem';
import { anvil } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

export const contractAddress = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3') as `0x${string}`;
export const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || 'http://localhost:8545';

export const abi = [
  {
    "type": "constructor",
    "inputs": [
      { "name": "initialOwner", "type": "address", "internalType": "address" },
      { "name": "initialExecutor", "type": "address", "internalType": "address" }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "approve",
    "inputs": [{ "name": "proposalId", "type": "uint256", "internalType": "uint256" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "executor",
    "inputs": [],
    "outputs": [{ "name": "", "type": "address", "internalType": "address" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getProposal",
    "inputs": [{ "name": "proposalId", "type": "uint256", "internalType": "uint256" }],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "internalType": "struct TelemetryApprovalMVP.Proposal",
        "components": [
          { "name": "configHash", "type": "bytes32", "internalType": "bytes32" },
          { "name": "deviceId", "type": "bytes32", "internalType": "bytes32" },
          { "name": "proposer", "type": "address", "internalType": "address" },
          { "name": "approved", "type": "bool", "internalType": "bool" },
          { "name": "rejected", "type": "bool", "internalType": "bool" },
          { "name": "executed", "type": "bool", "internalType": "bool" }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "markExecuted",
    "inputs": [{ "name": "proposalId", "type": "uint256", "internalType": "uint256" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "owner",
    "inputs": [],
    "outputs": [{ "name": "", "type": "address", "internalType": "address" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "proposalCount",
    "inputs": [],
    "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "proposals",
    "inputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "outputs": [
      { "name": "configHash", "type": "bytes32", "internalType": "bytes32" },
      { "name": "deviceId", "type": "bytes32", "internalType": "bytes32" },
      { "name": "proposer", "type": "address", "internalType": "address" },
      { "name": "approved", "type": "bool", "internalType": "bool" },
      { "name": "rejected", "type": "bool", "internalType": "bool" },
      { "name": "executed", "type": "bool", "internalType": "bool" }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "propose",
    "inputs": [
      { "name": "configHash", "type": "bytes32", "internalType": "bytes32" },
      { "name": "deviceId", "type": "bytes32", "internalType": "bytes32" }
    ],
    "outputs": [{ "name": "proposalId", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "reject",
    "inputs": [{ "name": "proposalId", "type": "uint256", "internalType": "uint256" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setExecutor",
    "inputs": [{ "name": "newExecutor", "type": "address", "internalType": "address" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  }
] as const;

export const publicClient = createPublicClient({
  chain: anvil,
  transport: http(rpcUrl),
});

// Helper for server-side signing (for Server Actions)
export const getWalletClient = (privateKey: `0x${string}`) => {
  const account = privateKeyToAccount(privateKey);
  return createWalletClient({
    account,
    chain: anvil,
    transport: http(rpcUrl),
  });
};
