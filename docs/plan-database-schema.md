# Requirements

### Overview & Goals
Formalize the database design documentation by persisting the refined plan and data model into the project's `docs/` directory. This ensures the architecture and data invariants are easily accessible to the team and serve as the source of truth for implementation.

### Scope
- **In Scope**:
  - Creation of the `docs/` directory.
  - Creation of `docs/plan-database-schema.md` containing the full project history and technical decisions.
  - Creation of `docs/data-model.md` containing the concise data model reference and ER diagram.
- **Out of Scope**:
  - Implementation of the Prisma schema or database migrations (deferred until after this documentation is finalized).

# Technical Design

### Key Decisions
- **Chat Scope: One product per chat.** Each chat is a dedicated workspace for a single product photo to keep history and refinements focused.
- **Asset Storage: Individual Asset rows.** Every AI-generated variation and edit is stored as its own row to track lineage and metadata uniquely.
- **Chat Naming: Auto-generate title.** Use the first prompt to automatically name the chat for an immediate, organized sidebar.
- **Product Photo Role: Special Root Asset.** The original upload is linked directly to the Chat table, anchoring the entire project.
- **Handling Retries: Message owns many Generations.** Retries create new Generation records under the same Message, keeping the audit trail clean.
- **Active Selection & State: Chat-level ownership.** The Chat table tracks which asset is currently selected AND stores the active `headline` and `crop`. This ensures the text stays consistent even when the user switches between background variations.
- **Image Lineage: Parent/Child tree.** Assets point to their "Parent," allowing us to trace the history from original photo to final variation.
- **Credit Strategy: Credit Ledger.** A `CreditTransaction` table tracks every credit added or spent. This allows for expiring monthly allowances, non-expiring top-ups, and a perfect audit trail.

### Database Architecture
The following diagram shows how the core entities relate.

```mermaid
graph LR
    User["User (Clerk ID)"]
    CreditTransaction["CreditTransaction (Ledger)"]
    Chat["Chat (Project)"]
    Message["Message (Bubble)"]
    Generation["Generation (Job/Ledger)"]
    Asset["Asset (Pixels)"]

    User --> Chat
    User --> CreditTransaction
    User --> Generation
    User --> Asset

    Chat --> Message
    Chat --> Asset
    Chat -- "root" --> Asset
    Chat -- "selected" --> Asset

    Message --> Generation
    Generation --> Asset
    Asset -- "parent" --> Asset
    
    Generation --> CreditTransaction
```

### Data Lifecycle & Privacy
- **Permanent Deletion.** When a user deletes their account (via Clerk webhook), all database rows are deleted, and a background job wipes their images from Cloudinary.
- **Monthly Allowance.** `CreditTransaction` records with `type: allowance` are added at the start of each billing period (via webhook or first-visit check), with an `expiresAt` set to the end of that period.

### Key Invariants
- **Ownership**: All queries include `WHERE userId = ...`.
- **Credit Transaction**: Jobs are only started if a balance check (SUM of transactions) confirms sufficient credits.
- **Idempotency**: `idempotencyKey` prevents double-charging for the same request.
- **Asset Immutability**: Any change to pixels (like a 16:9 generative fill) creates a new `Asset` with a `parentId` link. Headlines and crop coordinates are the only values that update in place.
- **Deterministic IDs**: Cloudinary public IDs will follow the pattern `generations/<generationId>` to ensure sweepers and retries can find existing files.

# Testing Strategy

### Validation Approach
Since we are in the planning phase, validation focuses on schema correctness and invariant alignment.

### Scenarios to Verify
- **Credit Balance**: Attempting to start a generation with insufficient credits (Sum of `amount` where `expiresAt > now`) must fail.
- **Idempotency**: Submitting the same `idempotencyKey` twice must return the existing record without creating a new `CreditTransaction`.
- **State Persistence**: Confirm that changing a headline in a Chat persists the change even when switching the `selectedAssetId`.
- **Asset Lineage**: Confirm that a child asset correctly points to its `parentId`.
- **Status Flow**: Ensure the database rejects transitions like `succeeded` -> `running`.
- **Cleanup**: Verify that deleting a `User` cascades to all `Chats`, `Messages`, `Generations`, and `Assets`.
