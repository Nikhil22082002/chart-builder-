# Chart Builder

Chart Builder is an Angular + Chart.js application for creating, previewing, saving, and managing charts from a clean dashboard UI.

## Features

- Dashboard with saved chart cards
- Chart builder with dynamic labels and datasets
- Live chart preview
- Local persistence with `localStorage`
- Quick color choices and manual color input
- Export chart data as JSON
- Export chart preview as PNG
- Responsive Material UI layout

## Tech Stack

- Angular 21
- Angular Material
- Chart.js
- ng2-charts
- RxJS
- TypeScript strict mode

## Development

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm start
```

Open:

```text
http://localhost:4200/
```

## Build

Production build:

```bash
npm run build:prod
```

Standard build:

```bash
npm run build
```

## Tests

Run unit tests:

```bash
npm test
```

## Project Structure

```text
src/app/core
src/app/features/dashboard
src/app/features/chart-builder
src/app/shared/components
src/app/shared/utils
```

## Notes

- Charts are stored locally in the browser.
- No backend server is required.
- The app is designed to work fully on the Angular client side.
