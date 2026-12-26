# Customer sign-in cycle report, 25 Dec 2026

Cycle: account check, registration, sign-in, password recovery, return to the intended page, sign-out.

All tests that write data ran on temporary databases that are deleted afterwards. `LammaEventBox_Dev` was only read. No database changes or migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED |
|---|---|---|---|---|---|
| 25 | 20 | 3 | 0 | 1 | 1 |

## Differences between the diagram and the code

| # | Diagram | Code |
|---|---|---|
| A1 | Create Account leads to Login | The new customer is signed in automatically |
| A2 | Register opens the form | The visitor first chooses Customer, Shop owner or Event coordinator |
| A3 | Password recovery is one step | An e-mail link that works once, for one hour |
| A4 | A wrong password can be tried without limit | Five wrong attempts lock the account for 10 minutes |
| A5 | Not shown | Fingerprint or Face ID sign-in |

## Corrected diagram

```mermaid
flowchart TD
C["Customer"] --> H{"Has account?"}
H -- "No" --> T["Choose account type"] --> R["Enter personal information"]
R --> V{"Valid information?"}
V -- "No" --> R
V -- "Yes" --> N["Create account"] --> S["Authenticated session"]
H -- "Yes" --> L["Login"]
L --> E["Enter credentials"] --> K{"Valid credentials?"}
K -- "No" --> D["Display error"] --> E
D -- "5 wrong attempts" --> W["Locked for 10 minutes"]
K -- "Yes" --> S
L --> F["Forgot password"] --> M["E-mail link, one use, 1 hour"] --> P["New password"] --> L
S --> I["Return to intended page"] --> U["Use website"] --> O["Logout"] --> G["Guest session"]
```

## Bugs found and fixed

1. "Return to Intended Page" did not work for private pages opened directly, such as an order link: the customer landed on the homepage. Only customer pages of this site are accepted as a return address (`AreaPagesController.cs`, `customer-login.js`).
2. The server accepted a new customer password without a capital letter or number when the page was bypassed. It now uses the same rule as password recovery (`AccountService.cs`, `PasswordResetService.cs`). Existing accounts are not affected.
3. Registration and recovery messages stayed in English on the Arabic page (`eventbox-brand.js`).

## Regression

- `tests/platform-cycle/cycle.cjs`: 145 passed, 0 failed, after the server changes.
- `tests/auth-cycle/auth.cjs` (new): 39 passed, 0 failed.
- Node suite without HTTP: 251 of 251.
- HTTP tests on the running site: 9 of 10. The one failure, `catalogue-media-http`, existed before this work. That site still ran the previous server code; the new code was tested on the temporary site.

## Remaining

- Real e-mail is not set up, so a customer cannot receive the recovery link yet. The message is written to `Web/App_Data/outbox`.
- Fingerprint and Face ID need a real device.
- A locked account sees "Invalid email or password". This hides whether the account exists, but a real customer does not learn that they must wait.

## Suggestions

All three were approved and done on 25 Dec 2026, then checked in the browser.

| # | Page | Problem | Suggestion |
|---|---|---|---|
| 1 | Password updated | The green block has square corners inside the rounded card | Remove the block background |
| 2 | Login | The lock after five attempts is not explained | A general note after a failed attempt: "After several attempts, wait 10 minutes" |
| 3 | Forgot password (Arabic) | The Back button can stay in English | Fixed Arabic label |

## Test table

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| REG-01 | Valid registration | Account created, signed in | Account created, signed in | PASS | `auth.cjs`, browser |
| REG-02 | Empty or invalid details | Refused with a message | The server accepted a password without a capital letter or number; fixed | FIXED & RETESTED | `auth.cjs` |
| REG-03 | E-mail already used, also in capitals | Refused | Refused | PASS | `auth.cjs`, browser |
| REG-04 | Three submissions at once | One account | One account | PASS | `auth.cjs` |
| REG-05 | Messages in Arabic | Arabic | They were English on the Arabic page; fixed | FIXED & RETESTED | Browser |
| LOG-01 | Correct details | Signed in | Signed in; spaces and capitals in the e-mail ignored | PASS | `auth.cjs` |
| LOG-02 | Wrong password or unknown e-mail | Same message for both | Same message | PASS | `auth.cjs` |
| LOG-03 | Empty details | Refused | Refused | PASS | `auth.cjs` |
| LOG-04 | Remember me | Cookie kept after closing | Cookie has an expiry date (24 hours) | PASS | `auth.cjs` |
| LOG-05 | Suspended account | Clear message | Told to contact support | PASS | `auth.cjs` |
| LOG-06 | Fingerprint or Face ID | Signed in | Needs a real device | NOT TESTED | - |
| RET-01 | Open a private page, sign in | Same page | Went to the homepage; now returns, also after a wrong password | FIXED & RETESTED | `auth.cjs`, browser |
| RET-02 | Other roles | Their own sign-in, unchanged | Unchanged | PASS | `auth.cjs` |
| REC-01 | Recovery request | Same reply for any e-mail | Same reply | PASS | `auth.cjs` |
| REC-02 | Recovery link | Link prepared | Link prepared, written to a file | PASS | `auth.cjs` |
| REC-03 | Weak password, changed link | Refused | Refused | PASS | `auth.cjs` |
| REC-04 | New password from the link | Works once; old password stops | Works once; old password stops; sessions signed out | PASS | `auth.cjs`, browser |
| REC-05 | Recovery in a tab whose session ended | Works | Works | PASS | `auth.cjs` |
| REC-06 | Real e-mail delivery | E-mail arrives | No mail server is set up | BLOCKED | - |
| OUT-01 | Sign out | Visitor session; private pages closed | Correct; Back does not reopen private pages | PASS | `auth.cjs`, browser |
| OUT-02 | Another device after sign-out | Stays signed in | Stays signed in | PASS | `auth.cjs` |
| SEC-01 | Missing anti-forgery token | Refused | Refused | PASS | `auth.cjs` |
| SEC-02 | Register as Admin | Always a Customer | Customer | PASS | `auth.cjs`, database |
| SEC-03 | Password storage and cookie | Hashed; hidden from scripts | Correct | PASS | `auth.cjs`, database |
| SEC-04 | Five wrong passwords; many attempts | Locked; slowed down | Locked for 10 minutes; "Too many attempts" | PASS | `auth.cjs` |
