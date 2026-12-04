# EventBox — merged release

The application in this folder combines the business logic from `mster codex (5).zip` with the existing EventBox visual design. Open `Customer/customer.html/customer-home.html` using a local static server (for example, Live Server). Keep every role on the same origin and port to share the existing browser-local data.

## Included

- Incoming marketplace, transaction, account/session, order, booking, product, notification, and administration changes.
- Existing EventBox logo, shared brand styles, full-background hero video with playback controls, and Shop Owner studio forms.
- React category carousel using Tailwind CSS and Framer Motion, with stacked cards, dark image overlays, glass blur, six category selectors, subtype links, arrows, pagination, keyboard navigation, touch swipes, and reduced-motion support.
- The retained service create/edit/detail/list screens now use `EventBoxMarketplace`. Updates preserve source collection, record ID, creation time, and unknown metadata. Archive uses the new repository's `status: Archived` convention.

The carousel is already built into local JS/CSS assets; opening the site does not require npm or a CDN for React/Motion/Tailwind. To edit the component, change `ui/GlassyCarousel.jsx` or `ui/carousel.css`, then run `npm ci` and `npm run build` inside `ui/`.

## Verification

- Primary suite: 118 tests passed, zero failures (`node --test tests/*.test.cjs` from this folder).
- Local HTML asset/link audit: zero missing targets; no empty Shop Owner placeholder links.
- Chrome with an isolated test profile: hero playback and reduced motion; carousel categories, next/previous, wrapping, keyboard, swipe, subtype destinations; responsive views at 390px and 1440px; service create/list/details/edit/archive. No JavaScript exceptions or failed HTTP responses in this checked flow.
- Browser checks use test records in a separate profile; the user's browser data is untouched.

Three older scripts outside this application folder (`shopping-test.cjs`, `shopping-handlers-test.cjs`, `customer-transactions-test.cjs`) fail on both the supplied ZIP and this merged version. They assume seeded demo accounts and older DOM mocks. They were preserved; they are not counted among the 118 passing tests. Full coverage of every page and action is not claimed.

This remains the existing browser-storage demo. No backend or real payment processing was added.

## Recovery and evidence

The workspace's `eventbox-review/pre-merge/` contains the complete application before this merge. `eventbox-review/` also contains merge inventories, syntax/link audit results, test output, browser results, and screenshots. The supplied ZIP was only read.

Animation implementation follows the [Motion component](https://motion.dev/docs/react-motion-component) and [reduced-motion](https://motion.dev/docs/react-use-reduced-motion) guidance. Tailwind is compiled locally with its [CLI/build workflow](https://v3.tailwindcss.com/docs/installation).
