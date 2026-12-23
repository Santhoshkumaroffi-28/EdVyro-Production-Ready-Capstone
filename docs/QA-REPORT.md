# Quality Assurance Report

> This report records the checks demonstrated during local testing. Items marked Pending still need to be performed before final submission.

## Environment

- Date tested: 27-11-2026
- Operating system: Windows (desktop)
- Node.js version (`node --version`): Not recorded — run `node --version` and add the result.
- Browser and version: Google Chrome 142.0.7444.235 (from the browser environment shown during testing)
- Deployment URL: Local only — `http://localhost:3000`
- Health URL: `http://localhost:3000/health`

## Automated checks

| Check | Command | Actual result | Status |
|---|---|---|---|
| API regression tests | `npm test` | 9 tests; 9 passed; 0 failed; 0 skipped. Output also showed successful application `201`, duplicate rejection `409`, unknown internship target `404`, and health check `200`. | Passed |
| JavaScript syntax | `npm run check` | Command completed and returned to the PowerShell prompt without a syntax error. | Passed |
| Health endpoint | `GET /health` | Browser response reported `status: "success"`, `data.status: "healthy"`, and `data.database: "connected"`. | Passed |

## Manual functional regression

| Scenario | Expected result | Actual result | Status |
|---|---|---|---|
| Initial page load | Cards load from API | Five internship cards were visible in the browser. | Passed |
| Search by keyword | Matching cards remain | Not yet demonstrated in the supplied evidence. | Pending |
| Domain filter | Matching domain only | Filter control is present; filtering behavior still needs a manual check. | Pending |
| Work-mode filter | Matching mode only | Filter control is present; filtering behavior still needs a manual check. | Pending |
| Clear filters | Full list returns | Not yet demonstrated in the supplied evidence. | Pending |
| No matching results | Empty state appears | Not yet demonstrated in the supplied evidence. | Pending |
| API unavailable | Error and retry appear | Not yet demonstrated in the supplied evidence. | Pending |
| Details dialog | Correct role details appear | Details and application dialogs were opened successfully. | Passed |
| Invalid name/email | Client/server reject input | Not yet demonstrated in the supplied evidence. | Pending |
| HTTP portfolio URL | Rejected; HTTPS required | Server validation is implemented, but a manual rejection result has not been shown. | Pending |
| Valid application | Success confirmation appears | Application submission was confirmed; the Network panel showed `201 Created`. | Passed |
| Duplicate application | API returns conflict | Second submission for the same internship/email was rejected with `409 Conflict` and a duplicate-application message. | Passed |
| Closed role | Apply action is unavailable/server rejects | Not yet demonstrated in the supplied evidence. | Pending |

## Accessibility and responsive checks

| Viewport/check | Expected result | Actual result/evidence | Status |
|---|---|---|---|
| 360px mobile | No horizontal scrolling; controls fit | Chrome device emulation was set to 360 × 800. The displayed card and page content fit the emulated viewport; repeat after confirming all assets load without console errors. | Recheck |
| 768px tablet | Cards and filters fit | Not yet demonstrated. | Pending |
| Desktop | Layout remains readable | Desktop layout and internship cards were displayed in the supplied screenshots. | Visually checked |
| Keyboard only | All controls operable; visible focus | Not yet tested. | Pending |
| Dialog keyboard | Escape closes; focus behavior usable | Not yet tested. | Pending |
| Labels/status | Inputs labelled; status updates announced | Form labels are visible in the interface; screen-reader/live-announcement behavior has not been tested. | Partial — test needed |

## Performance and security checks

Performance: 100
Accessibility: 96
Best Practices: 96
SEO: 100
Test device: Mobile
Viewport: 360 × 800
URL: http://localhost:3000
- Response headers inspected: Automated test passed for the `X-Content-Type-Options` security header. A full response-header review is still pending.
- Rate limit behavior verified: Rate-limit middleware is present in the backend; runtime limit behavior has not yet been tested.
- Logs checked for applicant PII/request bodies: Source code review indicates request logs use operational metadata and successful application/internship IDs only. A runtime log review is still pending.
- npm dependency audit (`npm audit`): Passed — 0 vulnerabilities found (27-11-2026).

## Evidence files

Add your screenshots/reports under `docs/evidence/` before submission. Suggested evidence:

- `mobile-360.png` — capture after confirming CSS/JavaScript assets load without console errors.
- `tablet-768.png`
- `desktop.png`
- `application-success.png`
- `duplicate-409.png`
- `health-check.png`
- `test-results.png` — terminal showing 9 passed, 0 failed.
- `syntax-check.png`
- `lighthouse-report.html` or Lighthouse screenshots.

## Final sign-off

- [x] Automated API tests completed; actual result recorded (9 passed, 0 failed).
- [x] JavaScript syntax check completed.
- [ ] Manual functional regression completed.
- [ ] Keyboard and responsive checks completed at 360px, 768px, and desktop.
- [ ] Lighthouse and security checks completed.
- [ ] Live URL opens without login or access request.
- [ ] Walkthrough video is publicly viewable.

## Notes before submission

1. Keep the deployment URL as `Local only` until the app is actually deployed.
2. Update this report after completing each Pending/Recheck item.
3. Do not add Lighthouse scores until you have run Lighthouse.
4. Save genuine screenshots as evidence; do not use placeholder images or invented results.
