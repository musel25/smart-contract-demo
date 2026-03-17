# Website Overview: Smart Contract Governance Demo

## What is this website showcasing?
This project is a React-based interactive dashboard built with Next.js, showcasing a **Governance Workflow for Telemetry Configuration**. It visually simulates how role-based actors interact with configuration proposals within a decentralized or strictly controlled environment.

The core narrative demonstrated is:
- **Proposal Lifecycle:** Creating, approving, rejecting, and executing network device configuration changes.
- **Role-Based Access Control (RBAC):** Different actors have specific permissions:
  - **Planner:** Creates new proposals (configuration hashes & device IDs).
  - **Owner:** Approves or rejects pending proposals.
  - **Executor:** Acknowledges and executes only approved proposals.
- **Failure Paths & Invalid Actions:** Showcasing what happens when an unauthorized user attempts an action, or when an action is performed out-of-order (e.g., executing a pending or rejected proposal).

## How is it currently doing it?
Currently, the website is a **mock implementation**. It does not interact with a real backend or blockchain. 
- **State Management:** It uses a React Context and a custom reducer (`lib/governance-store.ts`) to manage the application state entirely in the browser's memory.
- **Mock Data:** Initial data, mock hashes, and simulated activity feeds are provided by `lib/mock-data.ts`.
- **UI Components:** Built using Tailwind CSS and Radix UI components, structured logically into:
  - `ScenarioRunner`: Provides 1-click execution of different paths (Happy Path, Wrong Approver, Rejected Execution, etc.) to automatically simulate the step-by-step workflow with UI feedback (`sonner` toasts).
  - `ProposalsBoard`: Displays the current state of all proposals.
  - `CreateProposalForm`: Allows manual creation of a simulated proposal.
  - `ActivityFeed`: Logs all events (creations, approvals, simulated errors).
  - `InvalidActionSimulator`: Allows the user to manually trigger simulated unauthorized actions to see how the system responds.

In summary, the website is a highly polished, interactive UI prototype designed to demonstrate *how* the governance smart contract will function from a user's perspective, without yet containing the actual web3/blockchain wiring.