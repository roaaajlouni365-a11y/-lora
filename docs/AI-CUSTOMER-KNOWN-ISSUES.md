# Customer AI — known issues and limits

1. "Create My Event" does not exist in the project; the planner lives in Ready Packages. It has no event-date input.
2. Services are never in the planner total: "Custom" services need a quote, "Fixed" ones show as an estimate.
3. Support answers quote the site's English policy pages, also for Arabic customers.
4. "تمر لرمضان" returns nothing: best similarity .403 vs .386 for unrelated text, so a lower threshold is unsafe.
5. Semantic-only scored slightly higher than hybrid in the benchmark (16 queries, hand-labelled); hybrid is kept for exact names.
6. 14 Node tests fail, as before this work.
7. Cold gemma3:4b can make the first assistant answer take several seconds (max seen 13.8 s).
8. Requests over 4 KB return 413; under the Visual Studio debugger this pauses the app (press Continue).
9. NU1902 package advisories pre-date this work.
