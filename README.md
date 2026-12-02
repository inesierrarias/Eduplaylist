# EDUPlaylist — AI & Data

Open **index.html** in a browser. No installation, server or internet connection is needed for matching. Official course links require internet access. All questions and results are in English.

## Updating the catalogue

`courses.json` is the editable source of course data. The HTML is a generated, self-contained snapshot for sharing. After changing the dataset, run `node build.mjs` in this folder to rebuild the HTML (Node.js 18 or later). Do not edit its embedded data by hand.

For a quick preview without rebuilding, use **Load updated course data** at the bottom of the page. Select `courses.json`. This updates the current browser session only; rebuild before distributing a changed HTML file.

The 24 courses were checked by the team against the public PoliMi course pages in December 2026 (status per course: verified, previous-year or short). New `matchingBackground` fields are explicit team interpretations of its prerequisite text, not formal admission rules. `expected` means background to check before recommending; `recommended` is advisory; `unknown` means prerequisites are not published yet. Check and revise these mappings against the official syllabus before final submission.

## Course descriptions

`description` and `outcomes` are short English summaries of the official course pages (goals and expected learning outcomes), written by the team in December 2026. For the three new 2026/27 courses only a short description is published, so `outcomes` is empty.

## Matching rules

- A selected topic and teaching language must match. Selecting multiple topics means interest in any of them.
- Topic points: `6 × min(matched topics, 2) / min(selected topics, 2)`.
- Level, practical orientation and coding each contribute up to 2 points. Distance between preferred and course rating: 0 → 2 points; 1 → 1.5; 2 → 1; 3 or 4 → 0.
- Total: 0–12 match points. These points express our rules, not probability or measured suitability. No minimum threshold has been validated; low-scoring results remain visible with the mismatch reasons.
- A chosen semester is a requirement by default. Uncheck **Only this semester** to allow other semesters with a two-point penalty, floored at zero.
- **Under 10 ECTS only** excludes courses with 10 or more ECTS. This is a workload proxy, not a weekly-hours estimate or total playlist credit limit.
- Missing expected foundations, unknown prerequisites, or an estimated difficulty two or more steps above the student's starting point move a course to **Check first**. Unselected foundations mean “not confirmed”, not “incapable”. The original prerequisite text is shown in course details. Recommended preparation generates warnings without moving the course.
- **By semester** groups results by autumn/spring and estimated difficulty. It does not claim to construct a prerequisite-validated learning path.
- Suggestions do not validate programme access, enrolment, timetable clashes, completed courses, or formal eligibility. Check official course pages.

Three contrasting example profiles are included. `node tests.cjs` runs deterministic checks of filtering, score bounds, background warnings, data consistency and explanations.

Verification for this revision: the deterministic checks passed and app syntax was checked. A browser rendering check could not be completed in the authoring environment, so desktop/mobile appearance and browser interactions still need a manual review before the presentation.

No answers are stored, sent, or tracked. No external fonts, libraries or analytics are loaded. Importing a JSON file keeps its contents in browser memory until the page is closed or reloaded.

## Course links

Every card shows **Open course details** (the Teaching Assignment Details page, `detailsUrl`, which opens reliably from a saved link) and **Course overview** (`url`). PoliMi's overview pages depend on a browsing session and may show an error when opened directly; the course code is shown as a search fallback. Three new 2026/27 courses (065223, 065224, 065227) have no details page yet because PoliMi has not assigned lecturers; add `detailsUrl` when it is published.
