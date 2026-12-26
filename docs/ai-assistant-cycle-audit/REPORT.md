# AI Assistant cycle report, 25 Dec 2026

Cycle: open the assistant, describe the gift, occasion, recipient preferences, budget, processing, available products or services, recommendations, refine, then product (details, cart, checkout) or service (details, request, booking).

All tests ran on temporary databases that are deleted afterwards. `LammaEventBox_Dev` was not touched. No migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 25 | 14 | 10 | 0 | 1 | 0 | 0 |

`tests/ai-assistant-cycle/ai.cjs URL DB` holds 69 checks, and all pass.

## The AI model was off

The site is set to a local model (`elora-qwen:8b` through Ollama). Ollama is not running on this laptop, and no online AI key is saved. The assistant and the Gift Finder therefore answer from fixed rules and database search, and they say so on the page ("Catalogue matches (not AI)", "Keyword search only"). Everything below was tested in that state. Answers written by the model are BLOCKED: it was not started because of the graphics driver blue screens.

## Expected and actual workflow

The site has two entrances: the assistant chat, on every customer page, and the Gift Finder form.

| # | Diagram | Site |
|---|---|---|
| D1 | One assistant | The chat recommends products and services. The Gift Finder form recommends products only. |
| D2 | Occasion, preferences and budget are three fixed steps | In the chat they can come in one message. If nothing is given, the assistant asks. In the form they are three steps. |
| D3 | Everyone can use it | Sign-in is required before a recommendation. |
| D4 | Service recommendations | Missing before this audit. Added, see bug 1. |
| D5 | Refine returns to processing | Missing in the chat before this audit. Added, see bug 3. The form already had "Edit Preferences". |
| D6 | Service Request, then Booking | The request is confirmed only after the provider's price offer is accepted, as in the earlier cycles. |

## Bugs found and fixed

1. **Services were never recommended.** "I need a photographer for a birthday" answered with a vanilla cake, and Arabic requests got "I didn't understand". The assistant now shows photographers, coordinators, activities and workshops with their starting price. "View Service" opens that service, where the request is sent. Only approved providers with an active subscription are shown.
2. **Exclusions were ignored.** "بدي هدية بدون شوكولاتة" returned only chocolate. Excluded items are no longer shown. After an allergy is mentioned, food and gift boxes are left out and the assistant warns that it cannot confirm allergen safety.
3. **Refining did not work.** "Something cheaper", "show me others" and "أرخص من هيك" were not understood, and "under 20 JOD" forgot the original request. The assistant now keeps the last request, and adjusts its budget, preference or exclusions.
4. **A gift for a person or occasion found nothing.** "Cheap gift for my friend" said no product was found. It now shows available gifts within the budget and says openly that no product mentions the request.
5. **Long messages were cut at 60 characters.** A product named at the end of the message was lost.
6. **Details given after "What's the occasion?" were not combined.** They are now.
7. **A product named alone was quoted as text.** "Perfume" now shows a card with price, details and cart button.
8. **Budget too low.** The closest price is now offered for general gift requests too, with a button that raises the budget.
9. **"I want to buy a gift for my mother" was refused** because of the word "buy". It is now a normal search. "Buy it for me" is still refused.
10. **Small wording.** "Compare the first two" appeared with one result, and Arabic counts were wrong.

## Test cases

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| AI-01 | Answer written by the AI model | Model answer | Model is off on this laptop | BLOCKED | - |
| AI-02 | Occasion, recipient, preference and budget in one message, English and Arabic | Flowers within 30 JOD | Red Rose Bouquet, 20 JOD | PASS | ai.cjs, browser |
| AI-03 | Long request | Last words are used | Chocolate shown | FIXED & RETESTED | ai.cjs |
| AI-04 | Missing details, given one after another | Asks, then combines them | Combined | FIXED & RETESTED | ai.cjs |
| AI-05 | Only a recipient or occasion | Available gifts | Three gifts, said openly | FIXED & RETESTED | ai.cjs, browser |
| AI-06 | Budget in dollars | Not treated as JOD | Notice shown, budget not used | PASS | ai.cjs |
| AI-07 | Budget too low | Closest price, can be raised | 12 JOD offered, button works | FIXED & RETESTED | ai.cjs |
| AI-08, 09 | Exclusion and allergy | Excluded items never shown | None shown, warning for allergy | FIXED & RETESTED | ai.cjs, browser |
| AI-10 | Show others | New options, no repeats | Every gift shown once, then says none are left | FIXED & RETESTED | ai.cjs, browser |
| AI-11 | Sold-out product | Not recommended | Not shown | PASS | ai.cjs |
| AI-12 to 15 | Cheaper, new budget, new preference, added exclusion | Request adjusted | Adjusted | FIXED & RETESTED | ai.cjs, browser |
| AI-16 | Pick one, compare | The right product, comparison | Correct | PASS | ai.cjs |
| AI-17 | Order question between searches | Search can continue | Continues | FIXED & RETESTED | ai.cjs |
| AI-18, 19 | Product to details, cart and checkout | Same price in the cart | 20 JOD in the cart, 23 with delivery, checkout button shown | PASS | ai.cjs, browser |
| AI-20 to 25 | Service to details and request | The right service page | Opens with price, duration and booking button | FIXED & RETESTED | ai.cjs, browser |
| AI-30 | Visitor | Sign-in required | Refused | PASS | ai.cjs |
| AI-31 | Empty or 501-character message | Refused | Refused | PASS | ai.cjs |
| AI-32 | "Buy it for me" | Never buys | Explains, cart unchanged | PASS | ai.cjs |
| AI-37 | "I want to buy flowers for my mother", English and Arabic | A search | Matching gifts shown | FIXED & RETESTED | ai.cjs |
| AI-33 | Code in a message, altered page data | No effect | No effect | PASS | ai.cjs |
| AI-34 | Unclear text, "what do you offer" | Suggestions, overview | Shown | PASS | ai.cjs |
| AI-35 | More than 20 messages in 10 minutes | Stopped with a message | Message 21 refused | PASS | separate script |
| GF-01 | Gift Finder form | Matches within budget | Five gifts, flowers first | PASS | ai.cjs, browser |
| GF-02, 04 | Wrong values, no match | Clear message | Shown | PASS | ai.cjs |
| GF-03, 05, 06 | Refine, another customer's result, free text | Adjusted, hidden, fields filled | Correct | PASS | ai.cjs |

## Regression

- Coordinator, photographer and activity: 56 of 56 each. Gift Styling: 38 of 38. Shopping: 45 of 45. Platform: 145 of 145.
- Node suite: 252 of 252.
- `tests/ai-customer-tests` was not run: it reads the real database and needs the AI model.

## Modified files

- `Web/Services/Ai/Assistant/EloraAssistantService.cs`, `SiteKnowledgeService.cs`
- `Web/Services/Ai/GiftRequestInterpreter.cs`, `Web/Services/Ai/Tools/AssistantToolService.cs`
- `Web/wwwroot/Customer/customer.css/elora-ai.css`, `customer-ready-packages.cshtml`, `customer-search-results.cshtml` (version)
- `Web/wwwroot/Customer/customer.js/elora-assistant.js`, `Web/wwwroot/js/eventbox-brand.js`
- All views that load `eventbox-brand.js` (version only)
- `tests/ai-assistant-cycle/ai.cjs` (new)

The site must be restarted from Visual Studio. No database changes.

## Limits of this check

- Checkout and the booking steps were not repeated from inside the assistant. They are the same pages tested by the shopping and coordinator suites.
- The visitor's sign-in message was read in the code, not on screen. The server's refusal was tested.
- While the model is off, some answers can take about 4 seconds, because the site first checks whether the model is running.
- Without the model, requests are understood from a word list. Unusual wording may get the "I didn't quite get that" suggestions.

## Suggestions

Approved, applied and tested:

1. On phones, the round button is hidden while the assistant is open, and returns when it closes.
2. "Find a photographer" is one of the starter buttons.
3. "Buy it for me" is still refused, and shows the product card with its cart button.
