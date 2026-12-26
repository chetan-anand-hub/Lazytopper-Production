# BIO-SOLUTION-FIGURES-2 (owner, 26 Dec 17:10: "in bio, ensure to include diagram based questions and solutions")
The 111 draw-type rows are done and reviewed on contact sheets: good work. Now cover answers where the question does NOT ask for a drawing but a diagram makes the answer clearer (owner 20 Dec: diagrams wherever applicable, in questions and model solutions).

Branch: new `feat/desktop-pr-bio-diagrams-2` from your f1645368, same worktree. Same kit, same guards, same three allowlist files.

1. Go through all rows of 2+ marks without a `Diagram:` step (about 250 mention structure, stages, cycle, process, development, labelled and so on; read the rest quickly too). List each row as: REUSE an existing drawing, NEW drawing needed, or NONE.
2. REUSE first: bind an existing drawing only if every label on it is right for that row's answer and it does not contradict the row's wording. Never bind a near miss.
3. NEW drawings only where one drawing serves two or more rows, or the row is 5 marks. Cap: 40 new drawings.
4. These are "helpful" figures: display only. Do NOT add or edit any solutionSteps, marks, keys, questionText or finalAnswer. The grader must see nothing new: a student who does not draw loses nothing. Show in your report how you proved that (which call sites read the binding).
5. The caption must say it is a help, not a requirement, if the existing component supports a caption variant; if it does not, STOP that part and report, do not change shared components.
6. Never bind a drawing that gives away the answer in the QUESTION view: it shows only with the model solution. Prove it with a test.
7. Reproductive Health has 0 drawings: look there specifically.
8. View EVERY new drawing one at a time at phone width (340 px). Labels must be readable.
Also from your first report: C12B-CFPQ1-215 stays as CBSE's key says. View the remaining 72 first-batch drawings at 340 px and fix what is unreadable (separate commit on this branch).
Targeted tests only (registry, orphan, biology bank), both type checks, mojibake. Commit after every chapter and push. No PR. Report in under 25 lines: counts by chapter, reuse vs new, anything unsure.
