# LinkedIn Job Shortlister

Search LinkedIn Jobs from a signed-in Chrome profile, save each job description by ID, and build one ranked Markdown shortlist with application links. The included profile targets QA automation roles for a candidate with 21 months of experience who will consider openings asking for up to six years.

## Quick start

Use Node.js 24, npm, and Google Chrome. Run these commands from the project directory.

```powershell
npm ci
```

Start Chrome with a dedicated profile and a local debugging port. On Windows PowerShell, use:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="$env:LOCALAPPDATA\LinkedInJobChrome"
```

Sign in to LinkedIn in that window once and leave it open. If you already have a signed-in debugging profile, reuse its directory. The script connects to port 9222 by default. To use another port, set `$env:LINKEDIN_CDP_ENDPOINT = "http://127.0.0.1:9333"` in the PowerShell session where you run npm.

```powershell
npm run capture -- "Automation test engineer" "Past 24 hours"
npm run convert
npm run shortlist
```

Open **`captures/job-shortlist.md`** to review the jobs from highest to lowest priority. Each entry gives the ranking reason, matched skills, and the employer application link or LinkedIn listing.

## Commands and files

| Command | What it does | Local output |
| --- | --- | --- |
| `npm start` | Checks the Chrome connection by opening LinkedIn in a new tab | Browser tab |
| `npm run capture -- "<query>" "<date>"` | Searches, verifies the selected posting window, and visits job cards across result pages | `captures/<job-id>.html` |
| `npm run convert` | Reads the saved HTML and extracts the company, role, apply method, links, description, and available requirements or benefits | `captures/text/<job-id>.txt` |
| `npm run shortlist` | Compares every saved job text against the candidate profile and rebuilds the report | `captures/job-shortlist.md` |

The capture command accepts `Past 24 hours`, `Past week`, and `Past month`. Captures accumulate across searches. Capturing the same job again refreshes its file. Conversion and ranking run offline, so you can change the ranking and regenerate the report without repeating the search.

## How the ranking works

The ranker checks the title and description for testing responsibilities, automation tools, résumé skills, and experience requirements. QA automation positions remain eligible when only some skills match. A posting asking for 5–8 years counts as a stretch with a five-year minimum. Roles above the six-year minimum threshold, roles outside QA, and jobs already marked as submitted appear in lower tiers. The report flags missing experience requirements for manual review.

To adapt the profile, edit `monthsWorked`, `maxRequestedYears`, and the skill patterns in [src/shortlist.js](src/shortlist.js). The résumé-specific examples and report introduction in that file should also be updated when changing candidates. The PDF is not needed at runtime.

## Troubleshooting

- **Chrome connection failed.** Check the profile and port you launched. With the default port, `(Invoke-RestMethod 'http://127.0.0.1:9222/json/version').Browser` should print the Chrome version.
- **A capture timed out.** Confirm that the debugging profile can open the LinkedIn search. The capture command reports failed job IDs. The selectors for the job list and detail pane are in [src/locators.js](src/locators.js).
- **An employer URL is missing.** Easy Apply uses the LinkedIn listing. Some employer-apply buttons omit the destination from their saved HTML. The converter reports this and the shortlist links back to the listing.

Generated captures, reports, local HTML samples, and résumé PDFs stay outside version control.
