# JSON Log Viewer

A TUI (Terminal User Interface) application for viewing and analyzing JSON logs from GCP Kubernetes clusters.

Built with TypeScript, React, and Blessed.

## Features

- Parse and display JSON logs in a readable format
- Stack trace formatting with syntax highlighting
- Filter by severity, pod name, namespace, and timestamp
- Search and highlight within log details
- View Kubernetes metadata (pod, namespace, cluster, container)
- Extract and highlight file paths
- Interactive navigation with keyboard shortcuts
- Visual scrollbar and position indicator
- Mouse and keyboard navigation support

## Installation

Install dependencies using npm, yarn, pnpm, or bun:

```bash
npm install
# or
bun install
```

## Build

Compile the TypeScript code:

```bash
npm run build
# or
bun run build
```

## Usage

After building, run the viewer with a JSON log file:

```bash
npm start sample-log.json
# or
node dist/index.js sample-log.json
```

Or pipe JSON logs directly:

```bash
cat logs.json | npm start
# or
cat logs.json | node dist/index.js
```

Supports both single JSON objects and newline-delimited JSON (NDJSON) format.

## Quick Start

```bash
# Install dependencies
npm install --legacy-peer-deps

# Build the project
npm run build

# Run with sample log
node dist/index.js sample-log.json

# Or use the convenience script
./run-js.sh sample-log.json
```

## Global Installation

You can install the log viewer globally to use it from anywhere in your terminal.

### Method 1: Using install script (Recommended)

```bash
# Install globally
./install.sh

# Now you can run from anywhere
logviewer /path/to/logs.json
cat logs.json | logviewer

# Uninstall when needed
./uninstall.sh
```

### Method 2: Using npm link

```bash
# Install globally via npm
npm run install:global

# Now you can run from anywhere
logviewer /path/to/logs.json

# Uninstall when needed
npm run uninstall:global
```

## Key Bindings

### List View
- `↑/↓` or `j/k` - Navigate up/down through logs
- `PageUp/PageDown` - Navigate by 10 entries
- `Home/g` - Jump to first log entry
- `End/G` - Jump to last log entry
- `Enter` - View full log details
- `f` - Open filter dialog
- `c` - Clear current filter
- `r` - Refresh/reload logs
- `q` - Quit application
- **Mouse scroll** - Scroll through logs (works alongside keyboard)

### Detail View
- `↑/↓` or `j/k` - Scroll through details
- `PageUp/PageDown` - Scroll by page
- `/` or `s` - Open search dialog
- `n` - Jump to next search match (when search is active)
- `N` - Jump to previous search match (when search is active)
- `Escape` or `q` - Return to list view (clears search)
- **Mouse scroll** - Scroll through log details
- **Search Highlighting** - All matches are highlighted in yellow with black background

### Filter Dialog
- Type to enter filter text
- `Enter` - Apply filter
- `Escape` - Cancel filter

## Filter Examples

In list view (press `f`):
- `ERROR` - Show only ERROR severity logs
- `www-total` - Filter by pod name
- `staging` - Filter by namespace
- `Exception` - Search in message content
- `TAVHomeController.php` - Find specific file

## Search Examples

In detail view (press `/` or `s`):
- `Controller` - Highlight all occurrences of "Controller"
- `php:65` - Find specific line references
- `Object` - Highlight function parameters
- Search is case-insensitive and highlights all matches in yellow

## Project Structure

```
src/
├── components/
│   ├── App.tsx           # Main application component
│   ├── LogList.tsx       # Log list view
│   ├── LogDetail.tsx     # Detailed log view
│   └── FilterPrompt.tsx  # Filter dialog
├── utils/
│   └── logParser.ts      # Log parsing logic
├── types/
│   └── react-blessed.d.ts # Type definitions
└── index.tsx             # Entry point
```
