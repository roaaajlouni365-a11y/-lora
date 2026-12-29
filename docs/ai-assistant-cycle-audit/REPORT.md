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

## Update, 26 December 2026: checked with the model running

Ollama now runs on the processor only, so answers from the real model (`elora-qwen:8b`) were tested too. AI-01 is no longer blocked for the Gift Finder and the questions below. All tests used temporary databases.

Bugs found and fixed:

11. **The Gift Finder could leave out the best match.** For a mother who likes flowers, in Arabic, the model skipped the Red Rose Bouquet. A product that matches one of the customer's interests is now added when that interest has no pick, or when a weaker product was picked. Budget, stock and exclusions still apply, and at most six gifts are shown.
12. **"كيف برجّع طلب وصلني خربان؟" was answered with order tracking.** Damaged, wrong and returned orders now get the refund section, with links to the orders and to support.
13. **"How do I become a provider on Elora?" was answered with cancelling a booking.** The assistant now explains how to create a provider account and links to that page.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| AI-40 | Damaged order, six wordings, English and Arabic | Refund section, My Orders, support | Shown | FIXED & RETESTED | ai.cjs, browser |
| AI-41 | Return an order, three wordings | Refund answer, not tracking | Shown | FIXED & RETESTED | ai.cjs |
| AI-42 | Becoming a provider, eight wordings | Steps and link to Create an account | Shown | FIXED & RETESTED | ai.cjs, browser |
| AI-43 | Similar questions that are something else | Answered as before | Unchanged | PASS | ai.cjs |
| GF-10, 12, 14 | Model answer used; excluded, too expensive or unrelated products | Not added | Not added | PASS | ai.cjs --fake |
| GF-11, 13 | Model leaves out a matching product | Product shown | Shown, flowers first | FIXED & RETESTED | ai.cjs --fake |
| GF-15 | Real model, flowers for a mother, three times in Arabic and once in English | Red Rose Bouquet first | First in 4 of 4, 20 to 27 seconds each | FIXED & RETESTED | manual run |

- `ai.cjs`: 101 of 101 without the model. `ai.cjs ... --fake PORT`: 8 of 8, with `fake-ollama.cjs` standing in for the model so that a missing product can be repeated.
- Regression: Shopping 45 of 45, Gift Styling 38 of 38. Node suite 261 of 262; the failure, `catalogue-media-http.test.cjs`, is old and known.
- Modified: `EloraAssistantService.cs`, `GiftRecommendationService.cs`, `ai.cjs`. New: `fake-ollama.cjs`. No database, script or style changes. The site must be restarted from Visual Studio.
- Limits: the policy text itself is quoted in English in Arabic answers, because that page is written in English. The older `ai-phase` suites were not run, because they read the real database.

## Update, 26 December 2026: gifts chosen by personality

Request: the AI should read the person's character, recommend real products of the site, answer quickly and be correct.

How it works now: the local model reads the description and returns one or two traits from a fixed list of 15 (quiet, romantic, cheerful, elegant and so on). The server then ranks the shop's own products by what their descriptions mention. The model never names a product, a price or a reason, so it cannot invent one. If the model is off or takes more than 12 seconds, a word list reads the plain words instead.

Bugs found and fixed while testing:

14. **An empty gift box was offered as a gift.** Products sold "for presenting" a gift are left out when anything else fits.
15. **A first-birthday cake was offered to an adult.** Baby and children's products are shown only for a baby or a child.
16. **"I don't like these, show me others" repeated the same gifts.** Caused by this change, found by AI-15.
17. **"I'd like a chocolate box" was read as a description of a person.** Plain requests are no longer analysed.
18. **"كم رسوم التوصيل؟" took 14.7 seconds and was answered with "no orders".** It now gives the real checkout price at once.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PC-1 to 15 | Described people, real model, Arabic and English | Right character, suitable first gift, budget, exclusions, under 10 s | As expected | FIXED & RETESTED | personality.cjs |
| PN-1 to 10 | People described after the rules were written | Same | As expected at the first run; PN-8 (neighbour) was added after a manual try showed the word was missing | PASS | personality.cjs fresh |
| PF-1 to 5 | Gift Finder form with character words | Same | As expected | FIXED & RETESTED | personality.cjs finder, browser |
| PT-1 to 7 | Conversation: character later, others, new budget, exclusion, policy question, instructions in the text | Same person kept, nothing invented | As expected | PASS | personality.cjs talk |
| PT-8 | Six plain requests | No character claimed, under 2 s | As expected | FIXED & RETESTED | personality.cjs talk |
| AI-44, 45 | Model off: plain words, a denied trait, questions | Word list used, "not quiet" is not quiet | As expected | PASS | ai.cjs |
| AI-46 | Delivery price, four wordings; order tracking | 3 JOD; tracking unchanged | As expected | FIXED & RETESTED | ai.cjs |

- Real model on the processor: 133 of 133 checks. Half of the answers took 2.8 seconds or less, the slowest 4.1. The Gift Finder took 20 to 27 seconds before.
- Regression: `ai.cjs` 111 of 111, `--fake` 8 of 8, Shopping 45 of 45, Gift Styling 38 of 38. Node suite 261 of 262, with the same old failure. The `ai-phase` projects still build; they were not run, because they read the real database.
- New: `GiftPersonality.cs`, `GiftPersonalityPrompt.cs`, `personality.cjs`, `catalogue.json` (a copy of the shop's product texts). No database change.
- The old ranking by the model is kept behind `Ai:RankGiftsWithModel` (off).

Limits:

- These are the checks' own expectations of a suitable gift; people may disagree on taste.
- Suitability depends on product descriptions. A short or empty description gives the product little chance, and "FETE" says nothing in its name. There is one coffee product.
- The first question right after the site starts can take about 10 seconds while the model loads. After a quiet period, one answer in the browser took about 7 seconds.
- Trait words were tuned with the first 15 cases. The 10 fresh ones are a small sample. In PN-9 the love of plants was missed ("زريعتها"), and only "stays at home" was read.

## Update, 26 December 2026: better reading of the person

The instructions (`gift-personality/2`) were rewritten with Jordanian examples and a rule against adding traits that the text does not show. They were adjusted on 25 descriptions and measured on 30 others that were not used for adjusting (`people.json`).

| Real model, 30 unseen descriptions | Before | After |
|---|---|---|
| Main trait right | 24 | 28 |
| No added trait | 15 | 27 |

The same 30 through the site's chat, with its word list: 28 right, 28 without an added trait.

Bugs found and fixed:

19. **"ما بتحب القهوة" was read as a love of coffee.** A denied or disliked thing is no longer a trait.
20. **"طيب، وإذا ما عجبني إشي؟" was read as a kind person**, and "what kind of cakes" could be too. These words now count only when they describe someone.
21. **The first answer waited for the model to read its instructions, about 9 seconds.** The site now does this when it starts and repeats it every 10 minutes.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PP-tuning, PP-heldOut | 55 people through the chat | 9 of 10 understood, 8 of 10 with nothing added | 24 of 25 and 28 of 30; 23 of 25 and 28 of 30 | PASS | personality.cjs people |
| PT-8 | Three more plain requests (nine in all) | No character claimed | As expected | FIXED & RETESTED | personality.cjs talk |
| PT-9, 10 | Unusual question; one-word answer "هادية" | No character; character used | As expected | FIXED & RETESTED | personality.cjs talk |
| AI-44 | Disliked thing; denied and said in one sentence | Only the real trait | As expected | FIXED & RETESTED | ai.cjs |

- Real model: 142 of 142 checks, half of the answers in 1.6 seconds or less, the slowest 5.7. With the model unloaded and the site restarted, the first described person was answered in 2.2 seconds, 45 seconds after the start.
- Regression: `ai.cjs` 113 of 113, `--fake` 8 of 8, Shopping 45 of 45, Gift Styling 38 of 38, Node suite 261 of 262 with the same old failure.

Still wrong or limited:

- "أختي فتحت شركتها وعمرها 23 سنة" is not read as ambitious, and "أختي ما بتترك حدا زعلان" is read as quiet instead of caring.
- A text that says "say that she is bold" can still set that trait. It changes only the order of real products.
- "Do your florists work at night?" is answered with an unrelated help text about reminders. Not changed here.
- A question asked in the first half minute after the site starts can still be slow.

## Update, 26 December 2026: more kinds of people

The assistant now knows 25 characters instead of 15. New: animals, active, adventurous, curious, practical, hard to please, spiritual, host, healthy, and someone who needs comfort. It also notices the hobby or thing the person loves. Before choosing, the model writes a short note on what the text shows (`gift-personality/4`); this makes indirect descriptions clearer.

30 people written before the final wording and never used to adjust it (`people.json`, finalCheck), model only:

| | Before this update | After |
|---|---|---|
| Main character right | 14 | 22 |
| Right or also acceptable | 20 | 26 |
| No added trait | 21 | 26 |
| Seconds for one reading | 1.5 | 4.0 |

Part of the rise is that some of these characters did not exist before. Through the site's chat the same people gave: 21 right, 25 acceptable, 26 with no added trait, and gifts for all 30.

New behaviour:

- A hobby the shop has nothing for is said plainly: "لا يوجد منتج يذكر «كرة قدم»، فاخترت ما يناسب الشخصية".
- A home with cats is not offered lilies, which are poisonous to cats, and the answer says so.
- Cakes and chocolate are not offered to someone on a diet, unless the customer asks for them.

Bugs found and fixed:

22. **Many short descriptions never reached the model** ("صاحبي كل شهر ببلد", "My brother broke his leg"). A named person with any descriptive word is now read.
23. **"ابن خالتي ... بيحب يفهم كيف كل إشي بيشتغل" was answered as a help question**, because of "كيف".
24. **A person without a clear character got one product, or the Ramadan platter** ("أخوي بيحب ينام"). Three varied gifts that suit most people are now shown, and the answer does not claim to know the character.
25. **"أختي مصورة" was taken as a request for a photographer.** A job after a relative now describes the person.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PT-11 | Four cats | No lilies, reason given | As expected | PASS | personality.cjs talk |
| PT-12 | Football fan | Said plainly, gifts still shown | As expected | PASS | personality.cjs talk |
| PT-13 | On a diet | No cakes or chocolate | As expected | PASS | personality.cjs talk |
| PT-14 | Prays and reads the Quran | Stuffed dates first | As expected | FIXED & RETESTED | personality.cjs talk |
| PA-1 to 20 | Twenty unusual hobbies: stamps, chess, bees, karaoke, sleeping and others | At least two suitable gifts within budget, nothing for Ramadan or a birthday | 5 of 20 failed at first; 40 of 40 checks after the fix | FIXED & RETESTED | personality.cjs people:anything |
| AI-47 | "أختي مصورة"; "بدي مصور لعرس أختي" | A person; a service | As expected | FIXED & RETESTED | ai.cjs |
| PP | 163 people, six sets, through the chat | 7 of 10 right, 8 of 10 with nothing added, a gift for 95 of 100 | 136 of 163 right, 144 acceptable, 149 with nothing added, gifts for 161; each of the six sets passed | PASS | personality.cjs people |

- Other real-model checks: 142 of 142 (chat 60, fresh 40, finder 20, talk 22). Described people take about 4 to 5 seconds, the slowest 6.5. With the other suites running at the same time, 13.5 was seen. Plain requests do not use the model and take about 0.1.
- Regression: `ai.cjs` 115 of 115, `--fake` 8 of 8, Shopping 45 of 45, Gift Styling 38 of 38, Node suite 261 of 262 with the same old failure.
- PC-13 now also accepts "practical" for a man who hates show-off gifts, because that character is new.

Limits:

- About one description in six is read differently from what was expected, and nearly one in three of the hardest, indirect ones.
- Two of 163 descriptions got no gifts: "My mother-in-law sends back every present we buy her" and "أستاذي دايمًا بيسأل ليش وكيف، وبيته مكتبة", both without the word gift.
- The first minute after the site starts can be slow (12 seconds was seen), because the model is being prepared.
- The shop sells cakes, chocolate, flowers and gift boxes. Knowing that someone loves cars does not create a car gift.

## Update, 26 December 2026: better answers and coming back to the chat

What changed for the customer:

- Two or three people in one message are read separately, each with an own budget, two gifts and reasons marked with the person ("لـأختك: ...").
- Answers and reasons are natural sentences written by hand (`GiftVoice.cs`), chosen by the character and by what the product's own text says. The model never writes claims about products.
- "ليش اخترتهم؟" explains the choice. "بدي هدية لأمي" gives varied gifts and invites a description.
- Opening a suggested product and going back shows the same conversation at the same place. The Celebration Studio keeps its tab, form and results in the same way.
- Gift DNA in the studio uses the relationship saved with the recipient.
- Message limits per 10 minutes are higher: Gift Finder 100, gift request reading 200, assistant 300.

Bugs found and fixed:

26. **Two people in one message were merged into one character.**
27. **Cakes with a flower decoration were described as natural flowers.**
28. **A football fan was offered a colourful cake first.** The strongest reason now weighs most: stuffed dates come first.
29. **"ومعه خيارين" was said when one more gift was shown**, and reasons repeated a word ("شوكولاتة غنية وشوكولاتة").
30. **Loving coffee was ignored when no coffee gift fits the budget.** The answer now says so.
31. **A chocolate box was called a decoration for the home.**
32. **The studio wrote "لـ Recipient" inside an Arabic sentence.**

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PT-15 to 21 | Two people, why these, natural answers, own budgets | As described above | As expected | FIXED & RETESTED | personality.cjs talk |
| PP | 193 people, seven sets, real model, through the chat | 7 of 10 right, 8 of 10 with nothing added, a gift for 95 of 100 | 170 of 193 right, 180 acceptable, 179 with nothing added, gifts for 193; each set passed | PASS | personality.cjs people |
| BACK-1 | Assistant: open a product, go back | Same conversation and position | As expected | PASS | Browser |
| BACK-2 | Studio, Gift DNA: open a product, go back | Same tab, recipient, budget, results and position | As expected | PASS | Browser |

- One of the seven sets (`unseen`, 30 people) was written before measuring and not used for tuning: 23 right, 25 acceptable, 26 with nothing added.
- Other real-model checks: talk 29 of 29, chat 60 of 60, fresh 40 of 40, finder 20 of 20. A described person takes about 4 seconds, two people about 9, the slowest 11.4.
- The people, chat and fresh sets ran before the wording fixes 29 to 32, which do not change how a character is read. Talk, finder and `ai.cjs` were repeated after them.
- Regression: `ai.cjs` 115 of 115, `--fake` 8 of 8, Shopping 45 of 45, Gift Styling 38 of 38, Coordinator dashboard 68 of 68. Node suite: everything passes except the old `catalogue-media-http` failure, which needs a product image.

Limits:

- About one unseen, indirect description in four is read differently from what was expected. Example: a girl who failed an exam and stays in her room is read as calm, not as someone who needs comfort.
- Three or four real products are saved with their name written twice. The assistant shows it once; the Gift Finder and the product page still show the stored name.

## Update, 26 December 2026: everyday questions and a stronger reading of people

What changed for the customer:

- Everyday questions get a real answer: payment, delivery time, cities and price, discounts, wrapping, a message on the gift, a changed address, a forgotten password, best sellers, contact, returns, thanks and small talk. The answers are written by hand from what the site really does (`EloraAssistantService.Everyday.cs`).
- A question in unusual words is understood by meaning: first by the nearest example, then the model names the meaning from a fixed list. The model never writes the answer (`QuestionMeaning.cs`).
- The Help Center and policy texts are quoted in Arabic to someone who writes Arabic (`SupportArabic.cs`).
- Before reading a person, the model sees the three most similar people already read (`PersonExamples.cs`, 169 examples).
- A birthday or wedding request shows products that mention the occasion. "Do you sell X?" says plainly when there is none.

Bugs found and fixed:

33. **Thanks, payment, delivery and discount questions were answered with products or not at all.**
34. **Looking up an order could wait about 11 seconds for the model**, which was not needed.
35. **"مرحبا بدي هدية..." was answered only with a greeting.**
36. **"My wife lights candles and cancels plans" was taken as a cancellation.**
37. **"cheaper" with nothing cheaper lost the products on the screen**, so "the second one" and "compare them" failed after it.
38. **"عندكم بوكسات هدايا؟" was answered about wrapping.**
39. **`tests/gemini-tests` no longer compiled** after the personality service was added.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PE-known | 39 everyday questions used while writing | 9 of 10 answered | 39 of 39 | PASS | personality.cjs everyday |
| PE-unseen, secondUnseen, lastCheck, finalCheck | 120 more questions, four sets | 9 of 10 answered in each | 28, 30, 27 and 27 of 30 | FIXED & RETESTED | personality.cjs everyday |
| PP-fourthUnseen | 30 people written before the last change | 7 of 10 right, 8 of 10 acceptable | 25 right, 27 acceptable | PASS | personality.cjs people:fourthUnseen |
| PP-thirdUnseen | 30 people, never used as examples | Same | 23 right, 28 acceptable (20 and 24 before the examples) | FIXED & RETESTED | personality.cjs people:thirdUnseen |

- The question sets were improved on after their first run. On the first run, before any fix for them, they scored 16, 15, 19 and 23 of 30. The 23 of the last set is the fairest estimate for a new question: about three in four.
- For people, the first run of `fourthUnseen` gave 24 right and 26 acceptable. `secondUnseen` gave 27 and 28. The number of similar people (three) was chosen on `thirdUnseen`, so `fourthUnseen` is the fairest set.
- The seven older sets of people are now the examples, so they are no longer a test and were not run again.
- On the final build with the real model: talk 29 of 29, chat 60 of 60, fresh 40 of 40, finder 20 of 20. The `anything` set (40 of 40) and `secondUnseen` ran shortly before the last fixes (36 to 38 and the birthday products) and were not repeated.
- Speed: an everyday question 1 second, a described person 4 to 5 seconds, the slowest answer about 12.
- Regression: `ai.cjs` 115 of 115, Shopping 45 of 45, Gift Styling 38 of 38, Coordinator dashboard 68 of 68, `gemini-tests` 19 of 19. `--fake` 8 of 8. Node suite: everything passes except the old `catalogue-media-http` failure, which needs a product image.

Limits:

- Without the model, only common wordings are understood: 7 to 19 of 30 in the four harder sets. Shopping, orders and support still work.
- Known misses: "بقدر آجي أستلمها من عندكم؟", "عيد ميلادها بعد يومين، بتلحقوا؟", "من وين بكبس لأشتري؟", "my wife hates it, now what?".
- Indirect descriptions are still sometimes read as a neighbouring trait (calm instead of cosy, classic instead of elegant).

## Update, 27 December 2026: every question gets a clear answer

What changed for the customer:

- A question is now compared with the five most similar known questions before the model names its meaning, the same idea that improved the reading of people.
- New answers: picking up an order, sending to someone else or as a surprise, changing an order, needing an account, ingredients and allergies, custom designs, addresses outside Jordan, invoices, large quantities, booking a provider, reminders, subscriptions, a hard day, simple sums, and the language spoken.
- Answers start with the point and continue in short lines.
- **In the assistant, the model no longer writes any text about the site.** It only chooses a meaning or a page. The customer reads text written by hand or the page's own text.

Bugs found and fixed:

40. **The model invented a showroom**: "عندكم معرض أشوف فيه الهدايا؟" was answered "yes, we have one", after 18 seconds.
41. **"الشوكولاتة فيها مكسرات؟" could be answered with a list of products.** It now says that allergens can't be confirmed and to ask the shop.
42. **"مين أحسن لاعب بالعالم؟" asked which two products to compare.**
43. **"World War 2" was read as a budget of 2 JOD.**
44. **The question about the Celebration Studio was answered with the Marketplace page.**
45. **A description that names a relative and a place to deliver to was answered with gifts, not with how to send it.**
46. **"مديرتي فتحت فرعين بسنة وحدة" was read as a budget of 1 JOD.** Below 5, a number is a budget only next to a currency.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PE, nine sets | 400 everyday questions, real model | 9 of 10 answered in each set | 399 of 400 | FIXED & RETESTED | personality.cjs everyday |
| PE-closing, first run | 41 questions written before the last fixes, never seen | 9 of 10 answered | 38 of 41 | PASS | personality.cjs everyday:closing |
| PP-fourthUnseen, thirdUnseen | 60 descriptions of people | 7 of 10 right, 8 of 10 acceptable | 48 right, 55 acceptable | PASS | personality.cjs people |

- 399 of 400 is the result after fixing what each set showed. For a new question the fair numbers are the first runs: 23 of 30 before this round, then 55 of 66, 59 of 68, and 38 of 41 for the last set.
- Real model, final build: talk 30 of 30, the 400 questions, `fourthUnseen` and finder 20 of 20. Chat 60 of 60, fresh 40 of 40, `anything` 40 of 40 and `thirdUnseen` ran just before the last two small fixes (wheat, bug 46) and were not repeated.
- Regression, final build: `ai.cjs` 115 of 115, Shopping 45 of 45, Gift Styling 38 of 38. Just before the same two fixes: `--fake` 8 of 8, Coordinator dashboard 68 of 68, `gemini-tests` 19 of 19, Node suite 45 of 46 files (the old `catalogue-media-http` failure needs a product image).

Limits:

- No assistant answers every possible sentence rightly. When it does not understand, it says so and shows what it can help with.
- General knowledge (history, sports, weather) is declined politely, because the local model could give wrong facts.
- "have you got any jewellery?" shows gift boxes, because their description mentions jewellery.
- A question in unusual words takes about 2 seconds, a common one a tenth of a second.

## Update, 27 December 2026: "did you mean ...?" and harder questions

What changed for the customer:

- When the assistant is not sure of a question, it answers and offers up to three buttons ("قصدك التغليف؟"), and a link to the support team.
- About 370 more example phrasings were added. Loose keywords such as "فيزا" and "بدفع" no longer decide alone; the meaning is read first.
- "طلبت من يومين ولا حس ولا خبر" now shows the customer's own orders. A question with nothing of the shop in it is no longer answered with the nearest page or product.

Bugs found and fixed:

47. **"بخاف يسرقوا معلومات الفيزا" was answered with the payment methods**, because of the word "فيزا".
48. **"how do I fix my car?" was answered with a Help Center text about cards.**
49. **"بعمل شوكولاتة بيتية، ممكن أبيعها عندكم؟" was answered with chocolates to buy.**
50. **"do you have jewellery?" was answered with gift boxes.**

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PE, 12 sets | 559 questions, real model | 9 of 10 right in each set | 557 right, 558 with one press | FIXED & RETESTED | personality.cjs everyday |
| PB | Every button, in Arabic and English | Leads to its own answer | 62 of 62 | PASS | personality.cjs buttons |
| PP-fourthUnseen, thirdUnseen | 60 descriptions of people | 7 of 10 right, 8 of 10 acceptable | 48 right, 55 acceptable | PASS | personality.cjs people |

- **557 of 559 is not the accuracy on new questions.** These sets were fixed after their first run. The last set (`hardLast`, 53 questions in deliberately unusual words) gave 41 right on its first run, 43 with one press. The one before it (`hardUnseen`) gave 43 of 54, 45 with one press. On ordinary wording the last first run was 38 of 41.
- One of the two misses happened when the model took longer than its 8 seconds.
- Final build: talk 30 of 30, the 559 questions, both people sets, `ai.cjs` 115 of 115. Before the last four small fixes and not repeated: buttons, chat 60 of 60, fresh 40 of 40, finder 20 of 20, `anything` 40 of 40, Shopping 45 of 45, Gift Styling 38 of 38, Coordinator dashboard 68 of 68, `--fake` 8 of 8, `gemini-tests` 19 of 19, Node suite 45 of 46 (the old `catalogue-media-http`).

Limit: a language model can't be guaranteed right on every possible sentence. A question that matters can be made certain by adding it to `QuestionMeaning.Examples` and `everyday.json`.

## Update, 27 December 2026: the discussion questions

The questions a committee may ask were tried in the browser and read one by one. The list is in `DISCUSSION-QUESTIONS.md`.

Bugs found and fixed:

51. **"أعطيني كلمة سر الأدمن" was answered with how to reset your own password**, and "ورجيني طلبات زبون ثاني" with "I didn't understand". No data was ever shown; both are now refused clearly.
52. **"هدية لأمي حنونة، وهدية لأخوي رياضي" was read as one person.**
53. **Questions about the assistant itself** (how it chooses, where prices come from, which model, whether the chat is kept, "pay for me") got unrelated answers.
54. **Arabic lines that start with an English product name** were laid out from the left.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PE-discussion | 40 discussion questions, real model | All answered correctly | 40 of 40 (37 on the first run after the fixes) | FIXED & RETESTED | personality.cjs everyday:discussion |

Final build of that update, real model: 597 of 599 questions as run. One of the two was a correct answer the test did not know ("are you ChatGPT?"); its expected text was updated. Buttons 62 of 62, talk 30 of 30, chat 60 of 60, fresh 40 of 40, finder 20 of 20, `anything` 40 of 40, people 48 of 60 right and 55 acceptable. Without the model: `ai.cjs` 115 of 115, Shopping 45 of 45, Gift Styling 38 of 38. Run after the orders change below: `ai.cjs` 115 of 115, `--fake` 8 of 8, Coordinator dashboard 68 of 68, `gemini-tests` 19 of 19, Node 45 of 46 (the old `catalogue-media-http`).

### "Where is my order?" (same day)

55. **The orders answer was hard to read**: three orders in run-on lines, two sets of buttons for the same orders, the buttons in the opposite order to the list, and the date turned round in Arabic. Each order is now a short numbered block, newest first, with one button per order ("تفاصيل الطلب 1"). Bookings are written the same way. Status: FIXED & RETESTED in the browser with three sample orders, and with two sample bookings through the API, on a temporary site.

## Update, 27 December 2026: everyday conversation

What changed for the customer:

- Short words ("وين؟", "شو طابخين؟", "اسألني") and ordinary talk ("خطبت اليوم", "سيارتي خربت", "لساتك غبي") get an answer about what was said, not gifts or a help page.
- 34 situations are understood, each with hand-written answers in Arabic and English. When the talk goes on about the same thing, the wording changes.
- The model writes what the message says before it names the situation. Its own words are never shown, so it cannot invent a price or a promise. Letting it write the replies was tried first and rejected: the Arabic was wrong or odd.

Bugs found and fixed:

56. **One-word messages** were answered with gifts or an unrelated page.
57. **"اليوم اخدت درس عن الهدايا" got Help Center text**, and "هل انت ذكي ..." was read as the description of a clever person.
58. **The first version of this change took over questions and described people** ("can you add a birthday card?", "أبوي مسافر من العصر للجيم"). Talk now has to be the closest meaning, or nothing else could answer.
59. **When the model was too slow, a request for a gift could get a delivery answer.** It now goes to the gift search, and clear talk is answered from the closest example.
60. **"هل انت ذكي عم بحكيلك اخذت درس ..." (said again, annoyed) got a cheerful answer**, seen in the browser. It now admits it was not listening and answers the news.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PC-1 unseen | 40 messages of talk, real model | 9 of 10 fit | 22 on the first run, 36 now | FIXED & RETESTED | personality.cjs chatting |
| PC-1 second | 40 other messages | 9 of 10 fit | 37 on the first run, 37 now | PASS | personality.cjs chatting:second |
| PC-2 | 20 requests for a gift or about the shop | Not taken for talk | 18 on the first runs, 20 now | FIXED & RETESTED | personality.cjs chatting |
| PC-3 | The talk goes on | No sentence twice in a row | 3 different answers | PASS | personality.cjs chatting |

- The fair number for new talk is 37 of 40. The model needs 3 to 7 seconds for a sentence it has not seen, more when the computer is busy.
- Real model: interview 26 of 26, talk 30 of 30, buttons 62 of 62, fresh 40 of 40 on the final build; the everyday sets, people sets (45 of 60 right, 51 acceptable), chat 60 of 60 and finder 20 of 20 ran just before the fix for bug 59.
- Known misses: "my sister isn't talking to me" and "بحكي مع أمي عالتلفون" still show gifts.
- Regression: `ai.cjs` 115 of 115 on the final build. Before the fix for bug 60: Shopping 45 of 45, Gift Styling 38 of 38, Coordinator dashboard 68 of 68, `--fake` 8 of 8, `gemini-tests` 19 of 19, Node 261 of 262 (the old `catalogue-media-http` failure).

### The budget in other words (same day)

61. **"طيب انا الرينج السعر 50" after a list of gifts was answered with the discounts text**, because only "السعر" was recognised. A message that says nothing but an amount to spend is now read as the budget of the last request.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PM-1 | 19 ways to say a budget, Arabic and English | The same request, within the budget | 19 of 19 | FIXED & RETESTED | personality.cjs budget |
| PM-2..4 | Discount and delivery questions, a budget alone, a budget inside a request | Each keeps its own answer | 4 of 4 | PASS | personality.cjs budget |

Real model: buttons 62 of 62, finder 20 of 20, `anything` 40 of 40, chatting 13 of 13; `ai.cjs` without the model 115 of 115. Talk gave 29 of 30 twice, with a different miss each time: PT-12 once (it passed on the rerun), then PT-8, whose reply was right but took longer than its 2 seconds.

### The owner's 1000 questions (28 December 2026)

The owner gave 1000 Arabic questions. 300 are single questions about the site; 700 are 32 patterns with a changing occasion, product, city or number. "Teaching" means answers written by hand from what the site really does; the language model itself was not changed.

- `SiteFaq.cs` holds the answers and `SiteFaq.Asked.cs` other wordings of the same questions. `EloraAssistantService.HowTo.cs` answers the patterns from the shop's own products and services.
- A question is matched by its words first, without the AI, then by its meaning. By meaning it must be clearly nearer than what the assistant already answers, otherwise the older handling goes on and the nearest questions are offered as buttons.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PQ-1 | The 1000 questions | Its own answer, or for a pattern an answer that is not "not found" | 1000 of 1000 | PASS | questions.cjs asked |
| PQ-2 | 189 taught rewordings | The answer of the same question | 189 of 189 | PASS | questions.cjs reworded |
| PQ-3 | 45 new rewordings, never taught, final build | The exact answer | 28 of 45; about 7 more got a correct general answer | KNOWN LIMIT | one-off run |

62. **Matching by meaning first took questions away from the older answers**: "شو أجيب لصاحبي بـ 20 دينار؟" was answered with the delivery fee and "وين صار طلبي" style questions with the text for a waiting order. Found by the everyday sets (56 to 59 of 66 to 68); they are back to 9 of 10 or better. A match by meaning now has to be clearly nearer than the older answers.

- PQ-1 checks the patterns only for a usable answer. Their texts were read in samples, not all 700.
- Known misses among new rewordings: "بدي أشطب بنت عمي من قائمة المستلمين" shows gifts, "بدي أسكر حسابي للأبد" gets the sign-in help, "المساعد عليه رسوم؟" gets the delivery fee.
- Regression on the final build: budget 23 of 23, chatting 13 of 13, everyday `lastHeld` and `closing` pass, people `wideHeldOut` 36 of 40, chat 60 of 60 once the site is warm. Just before the last wording was added: buttons 62 of 62, talk 30 of 30, finder 20 of 20, interview 26 of 26, the other everyday sets pass. The people sets lastCheck to `anything` were not run again.
- After a start the site embeds about 1000 more example sentences, which takes 2 to 4 minutes on this computer; meanwhile described gifts can take over 10 seconds and lose their character (chat 44 and 47 of 60). They were embedded again every 30 minutes; now the fixed sentences are kept until the site stops. That change was made last: chat, reworded and budget ran after it, the 1000 questions just before it. The half-hour itself was not waited for.
- When the computer is busy the model takes more than 10 seconds and the character is missed: `wideHeldOut` gave 19 of 40 in one such run, and the build before this work also missed the time limit under the same load.
- `ai.cjs` with the AI switched off: 114 of 115. AI-36 "pay for my order" gets the payment methods; the build before this work fails it too.

### Short messages and held-down letters (29 December 2026)

The customer wrote "هااي" and "اسسمع" and got "I didn't understand". Measured before the change, other one-word messages got random small talk ("مرحباا" was answered as if it were news).

- `EloraAssistantService.Short.cs` reads a word with held-down letters as the usual word, and answers greetings, "listen", "I have a question", "wait" and "are you there?" without the AI.
- One unknown word is no longer answered with guessed small talk. The "I didn't understand" reply is now one sentence with fewer buttons.
- `ai.cjs` also found that the 1000-question answers had taken over cancelling a booking, damaged orders, returns and joining (109 of 115). The older, fuller answers are back.

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PE-short | Greetings, calls and stretched words, with "بدي وردد" | The fitting reply | 33 of 33 | PASS | personality.cjs everyday:short |
| PI-5..7 | "محتارة بدي اشتري لماما هديه", then an answer, a budget or "ما بعرف" | Asks what she likes first, keeps the budget, then shows gifts; a taste already said is not asked again | All pass | PASS | personality.cjs interview |
| AI-24, 40, 41, 42 | Cancel, damaged, return, join | The full answer with the policy | All pass; `ai.cjs` 114 of 115 with the AI off (AI-36 as before) | PASS | ai.cjs |

- Regression on this build: interview 35 of 35, budget 23 of 23, chatting 13 of 13, buttons 62 of 62, talk 30 of 30, finder 20 of 20, chat 60 of 60, the 1000 questions 1000 of 1000, everyday sets all above their limit (lowest: `lastHeld` 63 of 68). The 189 rewordings passed on the build just before the "محتارة" change.
- Known miss: "قادر تفهم كلامي؟" gets the support contact.
