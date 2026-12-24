# Documentation Evidence

This file links the main statements in the ÉLORA report to their source. All paths start from the solution folder. Line numbers were read on 24 December 2026 (branch `feature/boutique-collections`, last commit `6a412c1`, plus uncommitted boutique work) and can move after later edits.

## 1. Project facts

| Statement in the report | Source |
|---|---|
| ASP.NET Core MVC on .NET 10 | `Web/EventBox.Web.csproj` |
| Identity and EF Core 10.0.16, SkiaSharp 3.119.4 | `Web/EventBox.Web.csproj` package references |
| React 19.2.0, Framer Motion, Tailwind CSS 3.4.18, esbuild 0.25.11 | `ui/package.json` and its lock file |
| Three.js r160 | library file used by `Web/wwwroot/experience/` |
| 131 pages in four areas (43, 41, 12, 35) and `/experience` | `Web/Areas/*/Views/Pages/*.cshtml`, `Web/Views/Experience/Index.cshtml` |
| 61 tables, 626 columns, 90 foreign keys, 9 check constraints, 196 indexes | read-only queries on the local `LammaEventBox_Dev` database |
| 11 migrations, 21 November to 10 December 2026 | `Web/Data/Migrations/`, `20261121153419_InitialCreate` to `20261210201147_ProductEmbeddings` |
| Foreign keys use Restrict | `Web/Data/AppDbContext.cs` |
| Claude Code and Codex helped development | `AGENTS.md`, project reports and the local `.codex-build/` folder |
| Project dates and milestones | migration timestamps, Git commits (`b0b89b8`, `6f9d958`, `8b7431e`, `5f8d2ef`, `1d60d28` to `6a412c1`) and reports in `docs/` and `tests/` |
| Name, trainers, academy, cohort, submission date | given by the student |

## 2. Business rules

| Rule | Source |
|---|---|
| BR-01 Approved shop, visible product | `Web/Services/Sync/SyncCore.cs` (`SyncHelpers.HiddenProductStatuses` l. 54, `ActiveApproved` l. 56), used in `OrderService.CreateAsync` |
| BR-02 Server price wins | `Web/Services/OrderService.cs` l. 95 |
| BR-03 Total and 3 JD delivery | `OrderService.cs` l. 16 and 127; `CK_Order_Totals` in `AppDbContext.cs` l. 157 |
| BR-04 Item limits, stock return | `OrderService.cs` l. 52 and 260–271; `MarketplaceCartService.cs` l. 46 |
| BR-05 Status order | `OrderService.Next` l. 24 and `TransitionAsync` l. 180 |
| BR-06 Customer cancel | `OrderService.CancelAsync` l. 215 |
| BR-07 One status per shop | `OrderService.Aggregate` l. 275; `OrderFulfillments` table |
| BR-08 Cash confirmation | `OrderService.CollectCashAsync` l. 156 |
| BR-09 Booking conditions | `Web/Services/Sync/CoordinationSync.cs` l. 111 and `ValidateSlotAsync` l. 191; `ProviderSubscriptionAccess.cs` |
| BR-10 Price offer first | `CoordinationSync.cs` l. 267, `SendQuote` l. 306, `AcceptQuote` l. 321–328 |
| BR-11 Review conditions | `Web/Services/Sync/EngagementSync.cs` l. 156–194; `CK_Review_Rating` in `AppDbContext.cs` l. 213 |
| BR-12 Categories and images | `Web/Services/Sync/ProductsSync.cs` l. 193 (`ProviderProductCategories.CanAssign`) and 236–237; `ProductImageProcessor.cs` l. 8–40; `tests/approved-categories-tests` |
| BR-13 Reminder days | `Web/Services/Sync/CustomerSync.cs` l. 123; `Web/Services/ReminderDeliveryWorker.cs` |
| BR-14 Registration and approval | `Web/Services/AccountService.cs` l. 124–225; `Web/Services/Sync/UsersSync.cs` l. 247–273 |
| BR-15 One payment target | `CK_Payment_SingleTarget` in `AppDbContext.cs` l. 370 |

## 3. Security

| Statement | Source |
|---|---|
| Password length 8, lockout after 5 failures for 10 minutes | `Web/Program.cs` l. 48, 54, 55 |
| Separate cookie for each role; user checked on every request | `Program.cs` l. 60–100, `OnValidatePrincipal` l. 85 |
| Anti-forgery on all write requests | `Program.cs` l. 109 |
| Request limits | `Program.cs` l. 111–120 |
| One-hour reset links | `Program.cs` l. 140 |
| One checkout at a time for each customer | `OrderService.CreateAsync` l. 36–43, serializable transaction and `sp_getapplock` |
| Images decoded and saved as WebP | `ProductImageProcessor.cs` l. 33–68 |
| Signed Stripe webhook | `Web/Services/Payments/StripeGateway.cs` l. 115 |
| Email saved locally without SMTP | `Web/Services/EmailService.cs` l. 26 and 54 |

## 4. AI

| Statement | Source |
|---|---|
| Up to 15 candidates, 3 to 6 choices | `Web/Services/Ai/GiftRecommendationService.cs` l. 53 |
| Only valid products are considered | `EligiblePredicate` l. 114 in the same file |
| Database result when the model fails | l. 341–361 in the same file |
| Assistant with rules first and six read-only tools | `Web/Services/Ai/Assistant/EloraAssistantService.cs` l. 37–56; `Web/Services/Ai/Tools/MarketplaceTools.cs` l. 88–278 |
| Meaning and keyword search | `Web/Services/Ai/Search/SemanticSearch.cs` |
| Planner budget from 5 to 20,000 JD | `Web/Services/Ai/Budget/BudgetPlannerService.cs` l. 24 |
| Celebration Studio and Store Copilot | `Web/Services/Ai/Studio/EloraStudioService.cs` |
| `elora-qwen:8b` is `qwen3:8b` with a system message, not retrained | `ai/Modelfile`, `docs/LOCAL-AI-KNOWLEDGE.md` |

## 5. 3D boutique

| Statement | Source |
|---|---|
| Camera movement and chapters | `Web/wwwroot/experience/boutique.js` |
| Eight stages, box, bow, 748 paper strands (11 × 68) | `Web/wwwroot/experience/gift-assembly.js` l. 134–138; `docs/ELORA-BOUTIQUE-EXPERIENCE.md` l. 53 |
| Shapes made by code, no GLB product models | files in `Web/wwwroot/experience/` |
| Frame times | measured on 24 December 2026, headless Chrome, 1440 × 810, Intel UHD graphics |

## 6. Tests

| Test cases | Source |
|---|---|
| TC-05, TC-25, TC-31 | `tests/login-flow-tests`, `tests/review-flow-tests`, `tests/subscription-verification` |
| TC-09, TC-13, TC-22 | `tests/package-*.test.cjs`, `tests/guest-cart-http.test.cjs`, `tests/booking-guest-capacity.test.cjs`, `tests/cancelled-slot-availability.test.cjs` |
| TC-11, TC-26, TC-36 | `tests/ai-phase2-tests`, `tests/ai-phase4-tests`, `tests/ai-phase6-tests` |
| TC-27, TC-28 | `tests/product-image-tests`, `tests/approved-categories-tests`, `tests/provider-document-tests` |
| TC-01 to TC-04, TC-06, TC-10, TC-12, TC-14, TC-16 to TC-21, TC-23, TC-30, TC-32 to TC-35, TC-37, TC-39 | manual checks on the running site with demo accounts; pictures in `Screenshots/` |

## 7. Defects reported in Section 5.4 (5.5 in the extended version)

| Defect | Source |
|---|---|
| Dashboards do not receive order and booking data | `Web/Controllers/PageDataKeys.cs` l. 82; `Web/Controllers/AreaPagesController.cs` l. 95–117 |
| Studio reads Approved, moderation saves Published | `EloraStudioService.cs` l. 88; `EngagementSync.cs` l. 130 |
| Other display defects | seen on the running site, 24 December 2026 |

## 8. Figures

Editable diagram sources are in `Diagrams/source/*.mmd` (Mermaid). The ERDs were generated from the live database schema. Similar systems were studied through references [18] to [22] of the report.
