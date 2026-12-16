# Placement tracker design rules

Rules for `prep/index.html`. Each one comes from a choice the owner made; *inferred* reasons are awaiting their confirmation.

## Process

- **Never publish the claude.ai copy or push `/prep` with a UI or motion change the owner hasn't reviewed.** Build locally, show it, wait for a yes.
  Why: the owner reviews every animation and UI change themselves.
  <!-- 2026-12-15: "i will review every animation and ui change first" -->

- **Every UI pass runs through the Emil Kowalski skills (break-ui, fix-layout-shift, mobile-native, animate, review-animations, emil-design-eng), applying each one's fixes before the next.**
  Why: the owner asked for this workflow twice.
  <!-- 2026-12-15: "run /break-ui, /fix-layout-shift, /mobile-native, /review-animations, and /emil-design-eng on this app, in that order. Apply each one's fixes before starting the next" -->

- **Prototype rounds add variants; they never replace the ones already shown.** When asked for more options, keep A, B, C… and append.
  Why (*inferred*): the owner compares across rounds and may combine any of them.
  <!-- 2026-12-15: "keep these, give more" -->

- **When a review lists improvements as "for you to decide", default to applying them all, then show the result for review.**
  Why (*inferred*): the owner would rather react to finished work than pre-approve each small UI decision.
  <!-- 2026-12-15: "do everything, what is there to fix" -->

## Layout

- **A redesign never replaces the existing design. It ships as another choice: the first visit asks which design to use, and Settings (the button in every design's header) switches it later. Today there are three: Simple (preselected), Classic (one page) and Views (one chosen view). The choice is saved with the ticks.**
  Why (*inferred*): the owner wants the original kept for anyone who prefers it.
  <!-- 2026-12-15: "keep the default design also, when a user first visits the website, ask him to select a design, which can later be changed from settings" -->

- **Simple answers one question: "when will I finish?" It shows one finish date, today's tasks and how the date moved each day. Everything else stays folded; don't add numbers, charts or per-subject dates to it.**
  Why: the owner found the other designs cluttered, unfocused and confusing.
  <!-- 2026-12-16: "i need a simple way of tracking so i can know my eta daily" -->

- **Choosing Views also asks which single view to show ("Show": Today, Board, Week, Timeline, Streak, Plan), in the same first-visit box. The page has no tab bar and no other way to switch views; only Settings changes it. Any new view is added to that list.**
  Why (*inferred*): the view is a setting the visitor picks once, not navigation on the page.
  <!-- 2026-12-15: "in views add option for today, board week etc" → chose "Choose on first visit"; then, circling the tab bar: "remove this user cant change it" -->

- **The Views design is one page with several views of the same data (Today, Board, Week, Timeline, Streak, Plan, plus Focus mode from Today). A new idea becomes a view or a part of one; it never replaces an existing view.**
  Why (*inferred*): the owner likes seeing progress several ways and chose all six designs over picking one.
  <!-- 2026-12-15: "can we do all in one ? i like all the designs" -->

## Motion

- **Motion is feedback only: a progress bar grows from its old width when a tick changes it (240ms), a subject's details fade in when opened (180ms), Focus mode and the design chooser open like a modal. Switching designs is instant. Nothing animates on page load or when switching views.**
  Why: the owner approved exactly these and nothing else.
  <!-- 2026-12-15: approved proposals A (bar grows on tick) and B (list fades in) with "do everything" -->
