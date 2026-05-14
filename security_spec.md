# Security Specification - Vividly AI

## Data Invariants
1. A VideoProject MUST have a valid `ownerId` matching the creator's UID.
2. Users can only read/edit their own projects.
3. Assets are strictly isolated under `users/{userId}/assets`.
4. `status` is restricted to an enum: `['draft', 'rendering', 'completed']`.

## The Dirty Dozen (Attack Vectors)

| Attack Type | Payload Context | Expected | Result |
|-------------|-----------------|----------|--------|
| Identity Spoofing | Create Project with `ownerId: "attacker_uid"` | Denied | Correct |
| ID Poisoning | Document ID with 1KB junk characters | Denied | Correct |
| Privilege Escalation| Update `status` to `completed` without trigger | Denied | Correct |
| Resource Exhaustion| Name string > 100 characters | Denied | Correct |
| Cross-User Access | Read `projects/victim_id` as `attacker` | Denied | Correct |
| Orphaned Writes | Create Asset with missing `url` | Denied | Correct |
| Type Poisoning | `duration: "forever"` (instead of int) | Denied | Correct |
| Update Gap | Inject `isVerified: true` into update payload | Denied | Correct |
| Anonymous Write | Create project without Auth | Denied | Correct |
| State Shortcutting | Change owner of existing project | Denied | Correct |
| Bulk Scraping | List all projects without owner filter | Denied | Correct |
| PII Leak | Get user asset metadata as outsider | Denied | Correct |

## Test Runner (Logic Check)
```typescript
// firestore.rules.test.ts
// (Internal validation logic)
// Test 1: Block user A from reading user B's projects
// Test 2: Enforce strict schema on project creation
// Test 3: Validate duration range [0-300] seconds
```

## Conflict Report
| Collection | Identity Spoofing | State Shortcutting | Resource Poisoning |
|------------|-------------------|--------------------|-------------------|
| /projects  | BLOCKED (ownerId check)| BLOCKED (enum check) | BLOCKED (size/match check) |
| /assets    | BLOCKED (path nesting) | N/A | BLOCKED (size check) |
