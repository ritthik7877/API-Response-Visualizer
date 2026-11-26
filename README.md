# API Response Visualizer

A browser-only React app for inspecting JSON responses. Paste JSON, upload a `.json` file, pick a sample, or fetch a JSON endpoint; the app detects the response shape and presents object arrays as a searchable table.

## Features

- Paste JSON or upload a `.json` file with line and column parse errors.
- Fetch JSON from a URL with GET or POST, custom headers, and a request body. Cross-origin requests require a CORS-enabled API or proxy.
- Explore sample users, weather, GitHub repositories, and sales data.
- Detect arrays, objects, nested fields, date-like fields, numbers, nullable values, and mixed arrays; show a recommended view.
- Inspect arrays of records in a sortable, searchable table with pagination, column visibility, formatted dates and numbers, and expandable nested values.
- Virtualize visible table rows to keep large responses responsive.
- Review recent inputs (up to 10) and switch between light and dark themes. Data stays in the browser.

## Setup

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The app does not require a backend.

## System architecture

The app is a client-side React single-page application. Vite serves and builds the frontend; Tailwind CSS provides styling. There is no application server or database. JSON parsing, shape detection, visualization, and local history are handled in the browser. URL requests go directly from the browser to the selected API, so cross-origin endpoints must permit CORS.

```mermaid
flowchart LR
    User[User] --> Input[InputPanel]
    Input --> Paste[Paste JSON]
    Input --> File[Upload JSON file]
    Input --> Samples[Sample datasets]
    Input --> Fetch[Fetch API URL]
    Fetch --> Cors{CORS permitted?}
    Cors -->|Yes| Response[JSON response]
    Cors -->|No| Error[CORS guidance]
    Paste --> Parse[Parse and validate JSON]
    File --> Parse
    Samples --> Parse
    Response --> Parse
    Parse -->|Invalid| Validation[Line and column error]
    Parse -->|Valid| Detect[detectShape analyzer]
    Detect --> Types[Detected types and recommendation]
    Detect --> Switch[ViewSwitcher]
    Switch --> Table[TableView]
    Switch --> Raw[JSON fallback view]
    Table --> Search[Search, sort, paginate]
    Table --> Virtual[Virtualized rows]
    Input <--> History[localStorage history]
    Theme[Light / dark theme] <--> Preferences[localStorage preference]
```

### Main modules

| Area | Responsibility |
| --- | --- |
| `src/App.jsx` | App state, detected-shape summary, and active view |
| `src/components/InputPanel.jsx` | Paste/upload, samples, validation, URL requests, and recent inputs |
| `src/components/TableView.jsx` | Search, sorting, pagination, column visibility, formatting, and virtualized rows |
| `src/components/ViewSwitcher.jsx` | Switch between the table and JSON fallback |
| `src/components/RequestInfo.jsx` | Status, response time, response size, and headers for fetched responses |
| `src/analyzers/detectShape.js` | Pure JSON-shape analysis and recommended view |
| `src/analyzers/detectDates.js` | Date-like value detection |
| `src/data/sampleData.js` | Built-in sample responses |
| `src/hooks/useFetchApi.js` | Browser fetch state and response metadata |
| `src/hooks/useLocalHistory.js` | Recent input history in localStorage |

Charts, tree, schema, and export views are not part of this initial implementation.

## Tests and production build

```bash
npm test
npm run lint
npm run build
```

## Screenshots

Screenshots will be added after the visualizer views are complete.

## License

This project is distributed under the MIT License. See [LICENSE](./LICENSE).
