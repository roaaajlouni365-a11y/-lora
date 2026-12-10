# Élora AI design system

`wwwroot/Customer/customer.css/elora-ai.css`, all classes prefixed `elora-ai-`.

- Tokens: `--ai-*` (primary, text, muted, font). Dark theme follows `html.eb-dark`.
- Components: assistant panel and launcher, message, card, chip, button, input, badge, empty state, loading dots, budget totals / line / share bar.
- Used by: the assistant (all Customer pages), smart search results, Ready Packages budget planner.
- The Gift Finder keeps its own existing styles (`customer-ai-phase2.css`).
- Rules: logical alignment (RTL safe), labels on icon buttons, one launcher only, evidence labels instead of percentages, estimates marked as estimates.
