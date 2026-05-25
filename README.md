# SkyGen

SkyGen is a static browser-based flight ticket generator built with React and plain JavaScript. It runs entirely in the browser using CDN libraries and Babel standalone, with no bundler or package manager required.

## Features

- Multi-step flight booking UI
- Passenger form and flight search flow
- Flight result cards with pricing, details, and selection
- Currency support and price override controls
- PDF-friendly booking document preview
- Custom theming, font selection, and API provider settings

## Technology

- HTML5 + CSS3
- React 18 via UMD bundle
- ReactDOM via UMD bundle
- Babel Standalone for JSX in the browser
- jspdf, html2canvas, jszip, QRCode.js, JsBarcode

## Run locally

1. Open `index.html` in your browser.
2. No build step is required.

> Note: The app loads React, Babel, and other dependencies from CDN, so an internet connection is needed for the scripts to load.

## Project structure

- `index.html` — main entry point
- `src/App.jsx` — app shell and state management
- `src/ui.jsx` — UI primitives and reusable components
- `src/StepPassengers.jsx`, `src/StepFlight.jsx`, `src/StepResults.jsx`, `src/StepReview.jsx` — main wizard steps
- `src/BookingDoc.jsx` — printable booking document
- `src/data.js` — flight data, strings, and helper utilities
- `src/styles.css` — application styles
- `screenshots/` — optional project screenshots
- `uploads/` — font assets used by the app

## Notes

- This project is designed as a self-contained static app.
- If you want to adapt it into a modern build workflow, you can migrate the source files into a bundler like Vite, Webpack, or Parcel.
