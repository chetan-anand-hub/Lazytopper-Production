# BIO-PRODUCT-1: Class 12 Biology (044) Test Series product, dark by default
Copy PHYS-PRODUCT-1 (#2218) and the later Physics fixes that touched the same lists (read `gh api repos/chetan-anand-hub/Lazytopper-Production/pulls/2218 --jq .body` and its diff; then `git log --oneline -40 origin/base/approved-thru-437`
for #2223, #2246 and other PRs that added Physics or PCM somewhere). Worktree `/home/claude/wt/bio-product-1`, branch `feat/desktop-pr-bio-product-1` from `origin/feat/desktop-pr-bio-ingest-1`, then merge
`origin/feat/c12-free-signedout` (#2250) and `origin/feat/admin-series-totals` (#2249) into it: both merge to trunk tonight and touch the same files. `corepack pnpm install --frozen-lockfile --prefer-offline`.
Never edit another worktree. Read CLAUDE.md 4, 4a, 5, 6, 7 first.
- **Product:** SKU `test_series_c12_bio`, family `c12-bio`, tag B, paper keys `TS12B-`, examSubject `biology`, ₹1,499 + GST, valid till 31 Mar 2027, 30 chapter tests + 50 full papers, same allowances and checks as Physics.
- **Dark:** `VITE_C12_BIO` (default OFF) and `TS_C12_BIO_ENABLED` (default off), kill switch `TS_C12_BIO_DISABLED`; on sale only when the flags are on AND papers are pinned. With flags off every page, price list, API answer,
  sitemap and prerendered file is byte-identical to before ("coming soon" stays). Premium only through server-verified payment or an admin grant.
- **Chapter tests:** 13 chapters x 2 = 26, plus a third paper for four chapters. Choose the four by unit marks per chapter and bank depth, say why; the coordinator confirms.
- **Paper shape:** 16 / 5 / 7 / 2 / 3, printed sections D = case, E = long, as Physics. Rules for papers: >= 39 CBQ marks, >= 2 questions showing a figure, >= 2 asking the student to draw. No papers in this PR.
- **Every list of subjects or SKUs:** grep for `phys`, `test_series_c12_phys`, `c12-phys`, `pcm` over src and server and handle each hit (admin totals and buyer areas, abandoned checkout, WhatsApp / GuestPay text, marking reports, checks policy client AND
  server, records, scorecard lenses, PDF names, analytics names, free signed-out sample). List every hit you decided not to change, with the reason.
- **Combos:** do not add PCB or PCMB. Check that the `components` design takes them later without a rewrite and report what each would need (the owner will give prices).
- **Grading (CLAUDE.md 4a):** only the subject stamp. Biology papers must reach the grader as `biology`, never as `physics` or Class 10 Science. Say for all six surfaces whether it is reached, naming the call site. No prompt or rule text changes.
- Board date for Biology 2027: find it from the official CBSE date sheet or two copies of it on the web; if you cannot, leave it out and say so.
- Checks: as #2218's list, but the full suites are left to CI; run tsc app, typecheck:test, build + verify, the server product tests, targeted vitest, mojibake, scope:guard mixed, `git diff --check`. A "flags off" test that compares against trunk.
  One heavy job at a time (8 GB, another builder is running). No live AI calls, no real or test payments.
- Push the branch once at the end. Do NOT open a PR: the coordinator will, after the branches below it merge. It then gets an independent money review.
Report, 30 lines at most: what was added, hits left alone, the four chapters, combo notes, six surfaces, checks, not checked.
