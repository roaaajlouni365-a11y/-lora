/* ELORA presentation content.
   Edit the text between the quotes, save, and refresh the page.
   To change a picture, put the new file in "images" and change its name here.
   "main" slides come before Thank You. "extra" slides come after it, for questions.
   "notes" is what you say. Press N during the presentation to open the notes window. */
window.ELORA_SLIDES = {
main: [
{ name: 'Introduction',
  html: `<div class="cover"><div class="text"><img class="mark" alt="Élora">
    <h1>Every gift tells a story</h1>
    <p class="by">Roaa Basel Ahmad Ajlouni</p></div>
    <img class="side" src="images/01-boutique-storefront.jpg" alt="ÉLORA 3D boutique"></div>`,
  notes: 'Good evening. My name is Roaa Ajlouni, and this is my graduation project, Élora. It is a website that helps people choose a gift, build a gift package and book event services in one place.' },

{ name: 'About Élora',
  html: `<h2 class="one">About us: one place for gifts and celebrations</h2>
    <div class="side2"><figure><img src="images/08-homepage.jpg" alt="Homepage"></figure>
    <div class="keys"><div><h3>Customers</h3><p>Shop, order and book</p></div>
    <div><h3>Shop owners</h3><p>Sell products and prepare orders</p></div>
    <div><h3>Service providers</h3><p>Events, photography and activities</p></div>
    <div><h3>Administrators</h3><p>Approve and manage</p></div></div></div>`,
  notes: 'Élora is a gifting and celebration platform for Jordan. It serves four roles: customers, shop owners, event service providers and administrators. A service provider can be an event planner, a photographer or an activity provider. Each role has its own workspace in the same application. I built it as my individual graduation project at Orange Coding Academy.' },

{ name: 'Problem',
  html: `<h2>Choosing a gift takes too many separate steps</h2>
    <div class="cols three tall"><div><h3>Too many choices</h3><p>A long product list does not help someone who knows only the person, the occasion and the budget.</p></div>
    <div><h3>Everything is separate</h3><p>Flowers, cake, chocolate and the event planner often mean different shops, orders and messages.</p></div>
    <div><h3>Dates are forgotten</h3><p>The customer must remember every birthday and leave enough time to order.</p></div></div>`,
  notes: 'The problem has three parts. First, a customer knows the person and the budget, but does not know what to choose. Second, one gift can need several shops, and an event needs another contact. Third, people forget dates and then order too late.' },

{ name: 'Vision',
  html: `<h2 class="one">Our vision: from an idea to a finished gift</h2>
    <div class="side2"><figure><img src="images/06-gift-reveal.jpg" alt="Finished gift"></figure>
    <div class="keys"><div><h3>Guided choice</h3><p>The right gift, inside the budget</p></div>
    <div><h3>One package</h3><p>Flowers, cake, chocolate and gifts</p></div>
    <div><h3>A real experience</h3><p>A boutique, not only a product list</p></div></div></div>`,
  notes: 'Our vision is simple. The customer gets help to choose, builds one personal package, and enjoys the experience. The gift box you see in this presentation comes from the same idea: every detail is placed with care.' },

{ name: 'Shop and package',
  html: `<h2>Shopping and gift packages are in one place</h2>
    <div class="pair"><figure><img src="images/10-shop.jpg" alt="Shop"><figcaption>Shop by category</figcaption></figure>
    <figure><img src="images/12-build-your-package.jpg" alt="Build Your Package"><figcaption>Build Your Package</figcaption></figure></div>
    <div class="nums"><div><b>4</b> product categories</div><div><b>6</b> order stages to follow</div><div><b>3 JD</b> fixed delivery fee</div></div>`,
  notes: 'On the left is the shop with four categories. On the right is Build Your Package. The customer selects a cake, flowers, chocolate or a gift, and the total updates at once. The order can contain products from several shops, and each shop follows its own part. Payment now is cash on delivery.' },

{ name: 'AI gift finder',
  html: `<h2 class="one">The AI suggests only gifts we really have</h2>
    <div class="shots"><figure><img src="images/33-gift-finder-results.jpg" alt="Gift finder results"><figcaption>Gift finder: a birthday, up to 40 JD</figcaption></figure>
    <figure><img src="images/30-assistant-products.jpg" alt="Assistant"><figcaption>Élora Assistant</figcaption></figure></div>
    <div class="keys row4"><div><h3>Real products</h3><p>Taken from the database</p></div>
    <div><h3>Clear reasons</h3><p>Ranked and explained by AI</p></div>
    <div><h3>Checked again</h3><p>Price and stock</p></div>
    <div><h3>Two languages</h3><p>Arabic and English</p></div></div>`,
  notes: 'The customer gives the person, the occasion and the budget, or writes one sentence. The database selects up to 15 available products. Then the local AI model, which runs on my computer with Ollama, returns three to six gifts with reasons, and the server checks them again. In my test with a 40 dinar budget, it returned four gifts, all inside the budget. There is also an assistant, smart search and a budget planner. If the AI is off, the database ranking still works.' },

{ name: '3D boutique',
  html: `<h2>The visitor walks into a 3D boutique</h2>
    <div class="tour"><img class="wide" src="images/03-boutique-explore-b.jpg" alt="Inside the boutique">
    <img src="images/05-assembly-stage-1.jpg" alt="Gift box"><img src="images/05-assembly-stage-4.jpg" alt="Chocolates">
    <img src="images/05-assembly-stage-5.jpg" alt="Flowers"><img src="images/05-assembly-stage-8.jpg" alt="Ribbon"></div>
    <p class="under">Scrolling moves from the street to the shelves, then builds one gift in eight stages. It is made with Three.js, and every shape is created by code.</p>`,
  notes: 'This is the part that makes Élora different. The visitor scrolls, the doors open, and we move between the shelves. Then the gift is assembled in eight stages, from the empty box to the satin ribbon. If the visitor scrolls back, everything reverses. All shapes are made by code with Three.js. Heavy scenes run at about 21 frames per second on my laptop, so speed is a next step.' },

{ name: 'Events, photography and activities',
  html: `<h2>Élora also covers the event itself</h2>
    <div class="kinds"><div><img src="images/events.jpg" alt="Birthday decoration"><h3>Events</h3><p>Weddings, engagements, birthdays, graduations and more.</p></div>
    <div><img src="images/photography.jpg" alt="Camera"><h3>Photography</h3><p>Photo sessions or event coverage, with editing and a digital gallery.</p></div>
    <div><img src="images/flower-workshop.webp" alt="Flower workshop"><h3>Activities</h3><p>Workshops with materials, equipment and an instructor.</p></div>
    <div><img src="images/venues.jpg" alt="Outdoor table"><h3>Venues</h3><p>The planner can arrange the place, decoration and catering.</p></div></div>`,
  notes: 'Élora is not only a gift shop. The customer can also find an event planner, a photographer or an activity, such as a workshop. Each provider registers with a type, waits for the administrator approval, and then adds services with a price, a duration and pictures. A planner can also include venue coordination, decoration and catering. All of them use the same booking steps, which I show next.' },

{ name: 'Booking',
  html: `<h2>A booking is confirmed only when both sides agree</h2>
    <div class="split wideimg"><ol class="steps"><li><h3>Request</h3><p>The customer sends the date, guests and place.</p></li>
    <li><h3>Price offer</h3><p>The provider sends a price and terms.</p></li>
    <li><h3>Acceptance</h3><p>The customer accepts or declines.</p></li>
    <li><h3>Confirmation</h3><p>The server checks that the time is still free.</p></li></ol>
    <figure><img src="images/26-booking-price-offer.jpg" alt="Price offer"><figcaption>A price offer waiting for the customer</figcaption></figure></div>`,
  notes: 'For an event, the price depends on the details. So the customer sends a request first, and the provider answers with a price offer. The booking is confirmed only after the customer accepts. The server checks the time twice, so two customers cannot book the same slot.' },

{ name: 'Reminders and Celebration Studio',
  html: `<h2 class="one">Special dates are remembered and planned</h2>
    <div class="pair same"><figure><img src="images/plan-reminders.jpg" alt="Reminders"><figcaption>Reminders</figcaption></figure>
    <figure><img src="images/plan-studio.jpg" alt="Celebration Studio"><figcaption>Celebration Studio</figcaption></figure></div>
    <div class="keys row4"><div><h3>On time</h3><p>30, 14, 7 or 1 day before</p></div>
    <div><h3>One budget</h3><p>Gifts and services together</p></div>
    <div><h3>Saved people</h3><p>Recipients and favourites</p></div>
    <div><h3>In contact</h3><p>Messages and reviews</p></div></div>`,
  notes: 'The customer saves the people they care about and their dates, and Élora reminds them 30, 14, 7 or 1 day before. In the Celebration Studio, the customer writes the occasion, the city, the style and the budget. The studio suggests available products and services, and the AI adds an idea with four colours. It does not order or book anything alone. The customer always decides.' },

{ name: 'Workspaces',
  html: `<h2>Shops run their business, and admins keep it safe</h2>
    <div class="pair"><figure><img src="images/41-shop-inventory.jpg" alt="Shop inventory"><figcaption><strong>Shop owner:</strong> products, stock, orders and low-stock alerts</figcaption></figure>
    <figure><img src="images/60-admin-dashboard.jpg" alt="Admin dashboard"><figcaption><strong>Administrator:</strong> approvals, orders, reviews and cash confirmation</figcaption></figure></div>`,
  notes: 'The shop owner manages products, stock and order status, and sees only the shop\'s own part of each order. The administrator approves shops and coordinators, publishes reviews and confirms cash payments. Names of other accounts are hidden in this picture.' },

{ name: 'Architecture and technologies',
  html: `<h2>Built with ASP.NET Core MVC and SQL Server</h2>
    <div class="archi"><div class="layers"><div class="layer"><strong>Browser</strong><span>HTML, CSS, JavaScript, Three.js</span></div>
    <i>pages and JSON</i>
    <div class="layer core"><strong>ASP.NET Core MVC, .NET 10</strong><span>Page controllers and API controllers</span><span>Business services: orders, bookings, accounts, AI</span><span>Entity Framework Core 10 and Identity</span></div>
    <i>data and model requests</i>
    <div class="row"><div class="layer"><strong>SQL Server</strong><span>orders, products, users</span></div><div class="layer"><strong>Ollama</strong><span>local AI models</span></div><div class="layer"><strong>Stripe</strong><span>test mode, not active yet</span></div></div></div>
    <div class="facts"><div><b>60</b><span>database tables</span></div><div><b>11</b><span>migrations</span></div><div><b>4</b><span>user roles</span></div></div></div>`,
  notes: 'The project uses ASP.NET Core MVC on .NET 10. Page controllers return Razor views, and API controllers return JSON. The rules are in services, and Entity Framework Core connects to SQL Server with 60 tables. The AI models run on the same computer with Ollama. Stripe is written for test mode, but its keys are not configured yet.' },

{ name: 'Business model',
  html: `<h2>Élora business model (proposed)</h2>
    <div class="canvas"><div class="a"><h4>Key partners</h4><p>Local gift shops</p><p>Event coordinators</p><p>Delivery companies</p><p>Payment provider</p></div>
    <div class="b"><h4>Key activities</h4><p>Approve providers</p><p>Improve the platform and AI</p></div>
    <div class="c"><h4>Key resources</h4><p>Website and 3D boutique</p><p>Shop and service network</p></div>
    <div class="d"><h4>Value proposition</h4><p>Gifts and events in one place</p><p>Personal packages</p><p>Suggestions inside the budget</p><p>A boutique experience online</p></div>
    <div class="e"><h4>Relationships</h4><p>AI assistant</p><p>Reminders and messages</p></div>
    <div class="f"><h4>Channels</h4><p>Website</p><p>Social media</p></div>
    <div class="g"><h4>Customers</h4><p>People buying gifts</p><p>Families planning events</p><p>Shops and coordinators</p></div>
    <div class="h"><h4>Costs</h4><p>Hosting, database, AI server, support and marketing</p></div>
    <div class="i"><h4>Income</h4><p>Provider plans: 10 or 25 JD for 30 days</p><p>Elora Plus for customers: 24.99 JD per year</p></div></div>`,
  notes: 'This is the proposed business model. Customers get gifts and event services in one place. Income can come from provider plans, which are 10 or 25 dinars for 30 days, and from the yearly Elora Plus plan for customers. The plans exist in the system, but online payment is not active yet, so there is no real income today.' },

{ name: 'Future and conclusion',
  html: `<h2>Future vision and wrap-up</h2>
    <div class="split future"><dl class="next"><div><dt>Public hosting</dt><dd>Put the site online with HTTPS and email</dd></div>
    <div><dt>Card payment</dt><dd>Finish the Stripe tests, then go live</dd></div>
    <div><dt>Faster 3D</dt><dd>Lighter models for weaker devices</dd></div>
    <div><dt>Real users</dt><dd>Test with customers, shops and coordinators</dd></div>
    <div><dt>Full Arabic</dt><dd>Translate the labels that are still in English</dd></div></dl>
    <div class="wrap"><h3>What works today</h3><p>A customer can find a gift, build a package, order it and follow it.</p><p>A coordinator can agree on a price and confirm a booking.</p><p>Shops and administrators manage their work in the same platform.</p></div></div>`,
  notes: 'To wrap up: shopping, personal packages, AI help and event booking already work together in one website. I also want to be clear about what is not finished. The site runs on my computer only, card payment and email are not active, some Arabic labels are missing, and some dashboard counters still show zero. The first step after graduation is to fix these points and put the site online.' }
],

closing: { title: 'Thank You', text: 'Every detail makes a moment unforgettable.',
  notes: 'Thank you for listening. I am ready for your questions, and I can show the live website now. Demo order: boutique, shop, Build Your Package, gift finder, checkout, order tracking, booking offer, then the shop and admin pages. Press the right arrow only if you need the extra slides.' },

extra: [
{ name: 'Extra: customer journey',
  html: `<h2>Extra: how an order moves from idea to delivery</h2>
    <div class="flow"><div class="on"><strong>Discover</strong><span>boutique, shop or gift finder</span></div><div><strong>Choose</strong><span>one product or a package</span></div><div><strong>Sign in</strong><span>the guest cart is kept</span></div><div><strong>Checkout</strong><span>address and cash on delivery</span></div>
    <div><strong>Server check</strong><span>price, stock and duplicates</span></div><div><strong>Shop prepares</strong><span>confirmed, preparing, ready</span></div><div><strong>Delivery</strong><span>customer follows the status</span></div><div class="on"><strong>Review</strong><span>only after delivery</span></div></div>
    <p class="under">If a price changed or the stock is low, nothing is saved, and the customer sees the reason.</p>`,
  notes: 'This is the main flow. A visitor can browse and fill a cart without an account. Before the order, the customer signs in. The server checks the price and stock again and saves everything together. The shop then moves the order forward one stage at a time. A review is possible only after delivery.' },
{ name: 'Extra: security and tests',
  html: `<h2>Extra: security and test results</h2>
    <div class="split sec"><div class="points"><div><h3>Accounts</h3><p>Hashed passwords, and a lock after five failed attempts.</p></div>
    <div><h3>Safe orders</h3><p>The server uses its own prices and refuses duplicate orders.</p></div>
    <div><h3>Permissions</h3><p>Each role reaches only its own pages and data.</p></div></div>
    <div class="tests"><div class="nums col"><div><b>261</b> of 261 Node tests passed</div><div><b>818</b> C# checks passed</div><div><b>28</b> of 39 test cases passed</div></div>
    <p>5 cases failed and 4 were not executed. The other 2 need email and Stripe, which are not configured yet. One automated HTTP run also failed. All are listed in the report.</p></div></div>`,
  notes: 'The browser is not trusted. The server uses its own prices, and one order cannot be saved twice. On 24 December, all 261 Node tests passed, and 818 C# checks passed. One HTTP test run failed because it uses an old page address. From 39 test cases, 28 passed and 5 failed. The known problems are written in my documentation.' }
]};
