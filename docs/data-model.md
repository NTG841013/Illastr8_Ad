# Data Model Reference

### Overview
Illastr8Ad requires a robust, relational database to handle AI generation workflows, credit management, and asset history. We will use **PostgreSQL** via **Prisma 8**, following a "ledger" approach where every AI action is a trackable job.

### Core Tables

#### 1. User
Thin table for identity and foreign key consistency.
- `id`: String (PK, matches Clerk ID).
- `createdAt`: DateTime.

#### 2. CreditTransaction
The "Ledger" for all credit movements.
- `id`: UUID (PK).
- `userId`: FK to User.
- `amount`: Int (Positive for top-ups, negative for usage).
- `type`: Enum (allowance, generation, refund, topup).
- `generationId`: FK to Generation (Null for allowance/topups).
- `expiresAt`: DateTime (Null for non-expiring credits).
- `createdAt`: DateTime.

#### 3. Chat
The workspace for a single ad campaign.
- `id`: UUID (PK).
- `userId`: FK to User.
- `orgId`: String? (Nullable Clerk Organization ID; null indicates Personal workspace).
- `title`: String (Auto-generated).
- `rootAssetId`: FK to Asset (The original upload).
- `selectedAssetId`: FK to Asset (The current focus).
- `headline`: String (The current text overlay).
- `metadata`: JSON (Current crop coordinates and aspect ratio).

#### 4. Message
The chat history.
- `id`: UUID (PK).
- `chatId`: FK to Chat.
- `userId`: String? (Clerk User ID of the sender).
- `senderName`: String? (Display name of prompt author).
- `senderImageUrl`: String? (Avatar URL of prompt author).
- `role`: Enum (user, assistant).
- `content`: Text.

#### 5. Generation
The "Ledger" for AI work. Tracks background jobs and costs.
- `id`: UUID (PK).
- `userId`, `chatId`, `messageId`: FKs.
- `orgId`: String? (Nullable Clerk Organization ID).
- `status`: Enum (queued, running, succeeded, failed).
- `type`: Enum (generate, edit, fill, etc.).
- `cost`: Int (Credits used).
- `idempotencyKey`: String (Unique).

#### 6. Asset
Immutable pointers to Cloudinary images.
- `id`: UUID (PK).
- `userId`, `chatId`, `generationId`: FKs.
- `orgId`: String? (Nullable Clerk Organization ID).
- `parentId`: FK to Asset (The "source" image).
- `cloudinaryId`: String.
- `url`: String (Signed/Authenticated).
- `width`, `height`: Int.
- `metadata`: JSON (AI parameters, prompt used).

### Entity Relationship Diagram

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

### Key Invariants
- **Ownership**: All queries include `WHERE userId = ...`.
- **Credit Transaction**: Jobs are only started if a balance check (SUM of transactions) confirms sufficient credits.
- **Idempotency**: `idempotencyKey` prevents double-charging for the same request.
- **Asset Immutability**: Any change to pixels (like a 16:9 generative fill) creates a new `Asset` with a `parentId` link. Headlines and crop coordinates are the only values that update in place.
- **Deterministic IDs**: Cloudinary public IDs will follow the pattern `generations/<generationId>` to ensure sweepers and retries can find existing files.
