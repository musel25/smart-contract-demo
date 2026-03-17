# AI-Assisted Telemetry Governance Demo

This repository contains a **Smart-Contract Governance Dashboard** designed to act as an on-chain approval gate for AI-generated telemetry configurations. 

The project demonstrates a "Human-in-the-Loop" (or "Authority-in-the-Loop") workflow where an AI Planner can propose network configuration changes, but those changes cannot be executed until they are explicitly approved on-chain by a governance authority.

## 🏗 Architecture Overview

The system consists of three main components:

1.  **Smart Contract (`TelemetryApprovalMVP.sol`)**: A Solidity contract that stores proposal hashes and enforces the `Propose -> Approve/Reject -> Execute` lifecycle.
2.  **Next.js Dashboard**: A visual control room that provides a real-time view of the blockchain state, allows for manual intervention (approvals/rejections), and includes a "Scenario Runner" to demonstrate various governance outcomes.
3.  **Local Blockchain (Anvil)**: A fast, local Ethereum node that processes transactions and maintains the source of truth.

### The Governance Workflow
1.  **Plan**: A "Planner" role generates a telemetry configuration and submits its cryptographic hash to the contract.
2.  **Govern**: An "Owner/Approver" reviews the proposal on the dashboard and chooses to `Approve` or `Reject`.
3.  **Execute**: An "Executor" can only mark the action as executed on-chain if the proposal was previously approved.

## 🚀 Getting Started (Local Run)

This project is optimized for a local research environment using **Foundry/Anvil**.

### Prerequisites
- [Foundry](https://book.getfoundry.sh/getting-started/installation) (includes `anvil`, `forge`, and `cast`)
- [Node.js](https://nodejs.org/) & `pnpm` (or `npm`/`yarn`)

### 1. Start the Local Blockchain
In a new terminal, start the Anvil node:
```bash
anvil
```
*Keep this terminal running. It provides the 10 funded accounts used for the demo.*

### 2. Deploy the Smart Contract
In a second terminal, navigate to the contract folder and run the deployment script:
```bash
cd telemetry-gov-demo
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
```
*Note the deployed contract address (usually `0x5FbDB2315678afecb367f032d93F642f64180aa3`).*

### 3. Setup the Website Environment
Create a `.env.local` file in the **root directory** (not the contract directory):
```bash
# Public (Safe for Client)
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3

# Private (Server Only - Default Anvil Keys for Account #0, #1, #2)
OWNER_PK=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
EXECUTOR_PK=0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
PLANNER_PK=0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a
```

### 4. Run the Dashboard
From the root directory:
```bash
pnpm install
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🧪 Demo Scenarios

The dashboard includes a **Scenario Runner** that allows you to trigger automated on-chain flows:

-   **Happy Path**: Proposes, Approves, and Executes successfully.
-   **Pending Execution Failure**: Attempts to execute before approval (reverts on-chain).
-   **Wrong Approver**: Attempts to approve using the "Planner" key (reverts on-chain).
-   **Rejected Execution Failure**: Attempts to execute a proposal that was explicitly rejected.
-   **Wrong Executor**: Attempts to execute using an unauthorized account.

## 🛠 Tech Stack

-   **Frontend**: Next.js 15 (App Router), Tailwind CSS, Lucide Icons, Shadcn UI.
-   **Web3**: [Viem](https://viem.sh/) (Server Actions for gas-less client experience).
-   **Smart Contracts**: Solidity ^0.8.24, OpenZeppelin Ownable.
-   **Tooling**: Foundry (Forge, Cast, Anvil).

## 📝 Key Files

-   `telemetry-gov-demo/src/TelemetryApprovalMVP.sol`: The core governance logic.
-   `app/actions/governance.ts`: Server-side transaction signing logic.
-   `lib/contract-config.ts`: Viem client and ABI configuration.
-   `components/governance/scenario-runner.tsx`: Logic for automated demo flows.

---
*This project is a research prototype demonstrating the intersection of AI Operations (AIOps) and Blockchain Governance.*
