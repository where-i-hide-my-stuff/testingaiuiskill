# Cedar Family Clinic: demo website

A small, dependency-free static site for a doctor's clinic (sample content, fictional clinic).

**Features:** responsive layout, dark mode, services, doctor profile, opening hours, FAQ, accessible booking form with validation (required fields, phone format, no past dates, no Sundays). Requests are stored in `localStorage` as a demo; wire `app.js` to a real backend or email service for production.

## Run
Open `index.html` in a browser, or `python3 -m http.server` in this folder.

## Test
```
npm install        # installs playwright (then: npx playwright install chromium)
npm test           # unit + browser tests
```
Tests follow the testing pack's rules: role/label-based locators, a fresh browser context per test, web-first waiting.

## Files
`index.html` · `styles.css` · `validate.js` (pure logic) · `app.js` (DOM wiring) · `tests/`
