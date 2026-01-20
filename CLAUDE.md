# JSON Log Viewer - Claude Code Project Documentation

> A comprehensive TUI application for analyzing GCP Kubernetes JSON logs, built with TypeScript, React, and Blessed.

## 📋 Table of Contents
- [Overview](#overview)
- [Architecture](#architecture)
- [Features Deep Dive](#features-deep-dive)
- [Implementation Details](#implementation-details)
- [User Guide](#user-guide)
- [Development Notes](#development-notes)

---

## 🎯 Overview

### Purpose
This application solves the problem of analyzing complex JSON log files from GCP Kubernetes clusters in the terminal. It transforms raw JSON into a readable, navigable interface with features like:
- Interactive log browsing
- Real-time search with highlighting
- Advanced filtering
- Stack trace parsing
- Kubernetes metadata extraction

### Key Benefits
1. **No Browser Required** - Works entirely in the terminal
2. **Fast Navigation** - Vim-style keyboard shortcuts for power users
3. **Visual Clarity** - Color-coded severity levels and syntax highlighting
4. **Search & Filter** - Quickly find what matters
5. **Kubernetes-Aware** - Understands K8s resource structure

---

## 🏗️ Architecture

### Technology Stack

```
┌─────────────────────────────────────┐
│         User Interface              │
│    (Blessed + React-Blessed)        │
├─────────────────────────────────────┤
│       React Components              │
│  App → LogList/LogDetail → Prompts  │
├─────────────────────────────────────┤
│       Business Logic                │
│   LogParser → LogEntry → Filters    │
├─────────────────────────────────────┤
│         TypeScript                  │
│    (Type Safety & Compilation)      │
└─────────────────────────────────────┘
```

### Component Hierarchy

```
<App>
  ├── <Header> (Navigation hints)
  ├── <MainView>
  │   ├── <LogList> (Table view)
  │   │   └── <ListTable> (Blessed widget)
  │   └── <LogDetail> (Detail view)
  │       └── <Box> (Scrollable content)
  ├── <StatusBar> (Position indicator)
  ├── <FilterPrompt> (Filter dialog)
  └── <SearchPrompt> (Search dialog)
```

### Data Flow

```
JSON File → LogParser.parseFile()
    ↓
LogEntry[] (Parsed objects)
    ↓
App State (React hooks)
    ↓
Filtering/Searching
    ↓
Rendered Components
    ↓
User Interaction
    ↓
State Updates → Re-render
```

---

## ✨ Features Deep Dive

### 1. Multi-Format Input Support

**Supported Input Types:**
- ✅ Local JSON files (single object, array, or NDJSON)
- ✅ Piped input from stdin
- ✅ GCP Cloud Logging Console URLs (NEW!)

**Supported JSON Formats:**
- ✅ Single JSON object
- ✅ JSON array `[{...}, {...}]`
- ✅ NDJSON (newline-delimited) - one JSON object per line

**Parser Intelligence:**
```typescript
// Auto-detects format
if (content.startsWith('[')) {
  // Parse as array
} else if (content.startsWith('{')) {
  // Try single object, fallback to NDJSON
}
```

**Example Inputs:**

Single object:
```json
{"severity": "ERROR", "message": "Failed", ...}
```

Array:
```json
[
  {"severity": "ERROR", ...},
  {"severity": "WARNING", ...}
]
```

NDJSON:
```
{"severity": "ERROR", ...}
{"severity": "WARNING", ...}
```

### 2. GCP Cloud Logging URL Support

**NEW FEATURE: Direct URL Integration**

Users can now copy a GCP Console Logs URL and pass it directly to the viewer:

```bash
logviewer "https://console.cloud.google.com/logs/query?project=my-project&query=..."
```

**Implementation:**

1. **URL Detection:**
```typescript
static isGCPLogsURL(input: string): boolean {
  const url = new URL(input);
  return url.hostname === 'console.cloud.google.com' &&
         url.pathname.includes('/logs/query');
}
```

2. **URL Parsing:**
- Extracts `project` from query params
- Decodes `query` parameter (URL-encoded filter)
- Parses `cursorTimestamp` for time range
- Parses `duration` (e.g., PT3H = 3 hours)

3. **API Integration:**
```typescript
const logging = new Logging({ projectId: queryInfo.project });
const [entries] = await logging.getEntries({
  filter: queryInfo.query,
  pageSize: 100,
  orderBy: 'timestamp desc'
});
```

4. **Format Conversion:**
- Converts GCP Log Entry format to our LogEntry format
- Preserves all metadata (severity, resource, labels)
- Returns as NDJSON for efficient parsing

**Authentication:**
- Uses Application Default Credentials (ADC)
- Requires: `gcloud auth application-default login`
- Or: `GOOGLE_APPLICATION_CREDENTIALS` environment variable

**Features:**
- ✅ Automatic time range extraction from URL
- ✅ Complex filter support
- ✅ Project detection
- ✅ Error handling with helpful messages
- ✅ Progress indicators during fetch

**Limitations:**
- Maximum 100 entries per fetch (configurable)
- Requires gcloud authentication
- Network dependency (vs. local files)

### 3. Stack Trace Parsing

**PHP Stack Trace Support:**

Parses complex PHP stack traces into structured frames:

```
Input:
#0 [internal function]: Controller->method(...)
#1 /path/to/file.php(255): Class->method(...)

Output:
{
  number: "0",
  file: "[internal function]",
  line: "0",
  code: "Controller->method(...)"
}
```

**Features:**
- Extracts file paths with line numbers
- Handles internal functions
- Preserves function signatures
- Truncates long parameter lists

### 3. Search & Highlighting

**How It Works:**

1. User presses `/` in detail view
2. Search dialog opens with auto-focus
3. User types search term (e.g., "Controller")
4. On Enter, term is highlighted throughout log

**Highlighting Implementation:**

```typescript
const highlightText = (text: string): string => {
  if (!searchTerm) return text;

  const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedTerm})`, 'gi');

  return text.replace(regex, '{black-bg}{yellow-fg}$1{/yellow-fg}{/black-bg}');
};
```

**Highlighting Applies To:**
- Stack trace frames
- File paths
- Exception messages
- Kubernetes metadata
- Context variables
- Full message content

### 4. Keyboard Navigation

**List View Navigation:**

| Key | Action | Description |
|-----|--------|-------------|
| `↑/↓` | Move selection | Navigate one entry at a time |
| `j/k` | Move selection | Vim-style navigation |
| `PageUp/PageDown` | Jump 10 entries | Fast scrolling |
| `g` or `Home` | Jump to first | Go to top |
| `G` or `End` | Jump to last | Go to bottom |
| `Enter` | Open details | View selected log |

**Detail View Navigation:**

| Key | Action | Description |
|-----|--------|-------------|
| `↑/↓` or `j/k` | Scroll content | Navigate through details |
| `PageUp/PageDown` | Page scroll | Faster scrolling |
| `/` or `s` | Open search | Search within log |
| `y` or `c` | Copy to clipboard | Copy entire log content |
| `n` | Next match | Jump to next (future) |
| `N` | Previous match | Jump to previous (future) |
| `Esc` or `q` | Back to list | Exit detail view |
| **Mouse drag** | Select text | Terminal-dependent text selection |

**Dialog Navigation:**

| Key | Action | Description |
|-----|--------|-------------|
| `Type` | Enter text | Input filter/search term |
| `Enter` | Submit | Apply filter/search |
| `Esc` | Cancel | Close dialog |

### 5. Filtering System

**Filter Capabilities:**

Searches across multiple fields:
- Severity level
- Pod name
- Namespace
- Cluster name
- Exception message
- File location
- Full message content

**Filter Examples:**

```bash
# Show only errors
Filter: ERROR

# Find specific pod
Filter: www-total-7bc8ffc6dc

# Search by namespace
Filter: staging

# Find by file
Filter: TAVHomeController.php

# Search message content
Filter: Exception
```

**Implementation:**

```typescript
matchesFilter(filterText: string): boolean {
  const filterLower = filterText.toLowerCase();
  const searchable = [
    this.message,
    this.severity,
    this.podName,
    this.namespace,
    this.clusterName,
    this.exceptionMessage,
    this.fileLocation
  ];

  return searchable.some(field =>
    field && field.toLowerCase().includes(filterLower)
  );
}
```

### 6. Kubernetes Metadata Extraction

**Extracted Fields:**

From `resource.labels`:
- Cluster name
- Namespace name
- Pod name
- Container name
- Location (zone)
- Project ID

From `labels`:
- All K8s labels
- GKE-specific annotations

**Display Format:**

```
Kubernetes Info
  Cluster: qa-private-cluster
  Namespace: staging
  Pod: www-total-7bc8ffc6dc-twf5l
  Container: fpm
  Location: europe-west2-b
  Project: protected-qa
```

### 7. Copy to Clipboard

**Quick Copy Feature:**

Users can press `y` (yank, vim-style) or `c` (copy) to copy the entire log content to clipboard.

**Implementation:**

```typescript
const getPlainTextContent = (): string => {
  // Generate plain text version without blessed tags
  let text = `${entry.severity} | ${entry.getDisplayTime()}\n\n`;
  // Add all sections: K8s info, exception, stack trace, context, message
  return text;
};

const handleCopyToClipboard = async () => {
  const plainText = getPlainTextContent();
  const clipboardy = await import('clipboardy');
  await clipboardy.default.write(plainText);
  setCopyStatus('Copied to clipboard!');
};
```

**Features:**
- Strips all blessed formatting tags
- Preserves structure and readability
- Shows confirmation message
- Falls back gracefully if clipboard unavailable
- Cross-platform support (macOS, Linux, Windows)

**Mouse Selection:**

Blessed supports text selection when:
- `mouse={true}` is enabled
- `clickable={true}` is set
- Terminal emulator supports mouse events

Users can click and drag to select text, then use their terminal's copy shortcut (Cmd+C, Ctrl+Shift+C, etc.).

### 8. Color Scheme

**Severity Colors:**

| Severity | Color | Use Case |
|----------|-------|----------|
| DEBUG | Cyan | Development debugging |
| INFO | Green | Normal operations |
| NOTICE | Blue | Noteworthy events |
| WARNING | Yellow | Potential issues |
| ERROR | Red | Application errors |
| CRITICAL | Red Bold | Critical failures |
| ALERT | Red Bold | Immediate attention |
| EMERGENCY | Red Bold Inverse | System unusable |

**UI Colors:**

- **Border colors:**
  - Cyan: Log list
  - Blue: Detail view
  - Yellow: Filter dialog
  - Magenta: Search dialog

- **Highlights:**
  - Yellow on black: Search matches
  - Blue background: Selected row/focused input
  - Green status: Success messages
  - Red status: Error messages

---

## 🔧 Implementation Details

### State Management

**React Hooks Used:**

```typescript
// Core state
const [allEntries, setAllEntries] = useState<LogEntry[]>([]);
const [filteredEntries, setFilteredEntries] = useState<LogEntry[]>([]);
const [selectedIndex, setSelectedIndex] = useState(0);
const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');

// UI state
const [currentFilter, setCurrentFilter] = useState('');
const [showFilter, setShowFilter] = useState(false);
const [searchTerm, setSearchTerm] = useState('');
const [showSearch, setShowSearch] = useState(false);
const [statusMessage, setStatusMessage] = useState('');
```

**Effect Hooks:**

1. **Load logs on mount:**
```typescript
useEffect(() => {
  const entries = parser.parseFile(logContent);
  setAllEntries(entries);
  setFilteredEntries(entries);
}, [logContent]);
```

2. **Keyboard event handling:**
```typescript
useEffect(() => {
  screen.on('keypress', handleKey);
  return () => screen.off('keypress', handleKey);
}, [viewMode, selectedIndex, ...]);
```

3. **Auto-focus textboxes:**
```typescript
useEffect(() => {
  if (visible && textboxRef.current) {
    setImmediate(() => {
      textboxRef.current.focus();
      textboxRef.current.readInput();
    });
  }
}, [visible]);
```

### LogEntry Class

**Core Properties:**

```typescript
class LogEntry {
  // Identifiers
  insertId: string;
  timestamp: Date | null;

  // Log content
  severity: string;
  message: string;
  channel: string;

  // K8s metadata
  clusterName: string;
  namespace: string;
  podName: string;
  containerName: string;

  // Parsed data
  stackTrace: StackFrame[];
  exceptionMessage: string;
  fileLocation: string;

  // Context
  context: LogContext;
  labels: Record<string, string>;
}
```

**Key Methods:**

```typescript
// Get formatted timestamp
getDisplayTime(): string

// Get color for severity
getSeverityColor(): string

// Get truncated message
getShortSummary(maxLength: number): string

// Check if matches filter
matchesFilter(filterText: string): boolean
```

### Blessed Widget Configuration

**ListTable (Log List):**

```typescript
<listtable
  rows={[headers, ...data]}
  keys={true}           // Enable keyboard
  vi={true}             // Vim-style keys
  mouse={true}          // Mouse support
  tags={true}           // Color tags
  interactive={true}    // Enable selection
  selected={index}      // Current selection
  scrollbar={{...}}     // Scrollbar config
  onSelect={handler}    // Selection callback
/>
```

**Textbox (Input Fields):**

```typescript
<textbox
  ref={textboxRef}      // React ref
  focused={true}        // Auto-focus
  input={true}          // Enable input
  keys={true}           // Keyboard events
  inputOnFocus={true}   // Start input on focus
  onSubmit={handler}    // Submit callback
/>
```

**Scrollable Box (Detail View):**

```typescript
<box
  scrollable={true}     // Enable scrolling
  alwaysScroll={true}   // Always show scrollbar
  keys={true}           // Keyboard scroll
  vi={true}             // Vim keys
  mouse={true}          // Mouse scroll
  tags={true}           // Color tags
  content={text}        // Formatted content
/>
```

---

## 👤 User Guide

### Getting Started

**1. Installation:**
```bash
git clone <repository>
cd json-logviewer
npm install --legacy-peer-deps
npm run build
```

**2. Quick Test:**
```bash
./run-js.sh sample-log.json
```

**3. Global Installation:**
```bash
./install.sh
# Now use 'logviewer' from anywhere
```

### Workflow Examples

**Scenario 1: Analyzing Errors in Production**

1. Export logs from GCP:
```bash
gcloud logging read \
  "resource.type=k8s_container AND severity>=ERROR" \
  --format=json \
  --limit=100 > errors.json
```

2. Open in viewer:
```bash
logviewer errors.json
```

3. Navigate to specific error (use `j/k`)
4. Press `Enter` to see full stack trace
5. Press `/` and search for specific class/method
6. All occurrences highlighted in yellow

**Scenario 2: Debugging a Specific Pod**

1. Get pod logs:
```bash
kubectl logs pod-name --tail=500 > pod-logs.json
```

2. Open in viewer:
```bash
logviewer pod-logs.json
```

3. Press `f` to filter
4. Type "ERROR" to see only errors
5. Navigate through errors with `j/k`
6. Press `c` to clear filter and see all logs

**Scenario 3: Finding Slow Queries**

1. Press `f` to filter
2. Type "slow query" or specific time threshold
3. Press `Enter` to filter
4. Review each match with `Enter` key
5. Press `/` in detail to search for table names
6. Analyze query patterns

### Tips & Tricks

**Fast Navigation:**
- Use `g` to jump to top, `G` to jump to bottom
- Use `PageUp`/`PageDown` to skip through 10 entries at a time
- Use `/` for quick search instead of scrolling

**Effective Filtering:**
- Start broad (e.g., "ERROR"), then refine
- Use pod name prefixes (e.g., "www-" to match all www pods)
- Combine with grep before piping to logviewer

**Search Tips:**
- Search is case-insensitive
- Use partial matches (e.g., "Control" finds "Controller", "ControllerName")
- Search works across entire log content including stack traces

---

## 🛠️ Development Notes

### Project Evolution

**Initial Implementation:**
- Started with Python + Textual
- Migrated to TypeScript + Blessed for better performance
- Added React for state management

**Key Challenges Solved:**

1. **Textbox focus issue:**
   - Problem: Textbox not auto-focusing in dialogs
   - Solution: useRef + useEffect with setImmediate

2. **Width calculation errors:**
   - Problem: Percentage widths causing "Cannot read properties of null" errors
   - Solution: Use fixed numeric widths

3. **Stack trace parsing:**
   - Problem: Regex not matching PHP format
   - Solution: Updated regex to handle parentheses in line numbers

4. **Search highlighting:**
   - Problem: Blessed tags within highlights breaking
   - Solution: Escape regex special characters, apply to raw text

### Completed Features

**Recently Implemented:**
- [x] Copy to clipboard (y/c shortcut)
- [x] Mouse text selection support
- [x] Auto-focus on input dialogs
- [x] Search with highlighting
- [x] Vim-style navigation
- [x] Stack trace parsing
- [x] Multi-format JSON support

### Future Enhancements

**Planned Features:**
- [ ] Export filtered/searched results to JSON
- [ ] Tail mode for live log monitoring
- [ ] Custom color schemes
- [ ] Bookmark important log entries
- [ ] Session history/recent files
- [ ] Log comparison view
- [ ] Performance metrics dashboard
- [ ] Plugin system for custom parsers
- [ ] Copy selected text only (not entire log)
- [ ] Multiple clipboard formats (JSON, Markdown, etc.)

**Performance Optimizations:**
- [ ] Virtual scrolling for very large log files (10k+ entries)
- [ ] Lazy loading of stack traces
- [ ] Memoization of search results
- [ ] Worker threads for parsing

### Testing Checklist

**Manual Testing:**
- [ ] Single JSON object parsing
- [ ] JSON array parsing
- [ ] NDJSON parsing
- [ ] Keyboard navigation in list view
- [ ] Mouse scrolling in list view
- [ ] Detail view navigation
- [ ] Filter functionality
- [ ] Search with highlighting
- [ ] Global installation
- [ ] Stdin piping

**Edge Cases:**
- [ ] Empty log file
- [ ] Malformed JSON
- [ ] Very long messages (>10k chars)
- [ ] Large files (>1MB)
- [ ] Unicode characters
- [ ] Logs without stack traces
- [ ] Missing K8s metadata

---

## 📚 References

### Documentation Links
- [Blessed Documentation](https://github.com/chjj/blessed)
- [React-Blessed](https://github.com/Yomguithereal/react-blessed)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [GCP Logging Format](https://cloud.google.com/logging/docs/reference/v2/rest/v2/LogEntry)

### Related Projects
- [lnav](https://lnav.org/) - Advanced log file navigator
- [jless](https://jless.io/) - JSON viewer for terminal
- [fx](https://github.com/antonmedv/fx) - Terminal JSON viewer

---

**Built with ❤️ for developers who live in the terminal**

*Last updated: January 19, 2026*
