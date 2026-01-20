# JSON Log Viewer

A powerful TUI (Terminal User Interface) application for viewing and analyzing JSON logs from GCP Kubernetes clusters.

Built with TypeScript, React, and Blessed for a modern, interactive terminal experience.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![React](https://img.shields.io/badge/React-18.2-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 📚 Table of Contents
- [Features](#-features)
- [Installation](#installation)
- [Quick Start](#-quick-start)
- [Feature Showcase](#-feature-showcase)
- [Global Installation](#global-installation)
- [Key Bindings](#key-bindings)
- [Usage Examples](#-demo--usage-patterns)
- [Advanced Features](#-advanced-features)
- [Project Structure](#-project-structure)
- [Development](#-development)
- [Contributing](#-contributing)

## ✨ Features

### Core Functionality
- 📊 **Parse Multiple Formats** - Single JSON objects, JSON arrays, and NDJSON (newline-delimited)
- 🌐 **GCP URL Support** - Fetch logs directly from Cloud Logging Console URLs
- 🎨 **Syntax Highlighting** - Color-coded severity levels and stack traces
- 🔍 **Advanced Search** - Real-time highlighting of search terms with yellow background
- 🎯 **Smart Filtering** - Filter by severity, pod, namespace, message content, or file paths
- 📍 **Position Tracking** - Always know where you are with `[current/total]` indicator

### Kubernetes Integration
- ☸️ **Full K8s Metadata** - View cluster, namespace, pod, container, location, and project info
- 🏷️ **Label Support** - Parse and display all Kubernetes labels
- 📦 **Resource Context** - Complete resource information at a glance

### Stack Trace Analysis
- 🐛 **PHP Stack Trace Parsing** - Extracts all frames from PHP exception traces
- 📂 **File References** - Clickable-style file paths with line numbers
- 🔗 **Function Calls** - Full function signatures with parameters
- ⚡ **Internal Functions** - Clearly marked internal function calls

### Navigation & UX
- ⌨️ **Vim-Style Keys** - `j/k`, `g/G` for power users
- 🖱️ **Mouse Support** - Scroll with mouse wheel, click to select text
- 📋 **Copy to Clipboard** - Press `y` or `c` to copy entire log
- ✂️ **Text Selection** - Select and copy text with mouse (terminal-dependent)
- 🎯 **Smart Scrolling** - Auto-scroll to keep selected items visible
- 📊 **Visual Scrollbar** - See your position in long logs
- 🎨 **Focus Indicators** - Blue backgrounds show active input fields
- ⚡ **Auto-focus** - Input dialogs automatically ready to type
- ✅ **Copy Confirmation** - Visual feedback when text is copied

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

### Local Files

Run the viewer with a JSON log file:

```bash
npm start sample-log.json
# or
node dist/index.js sample-log.json
# or (if globally installed)
logviewer sample-log.json
```

### Piped Input

Pipe JSON logs directly:

```bash
cat logs.json | logviewer
kubectl logs pod-name | logviewer
gcloud logging read "severity>=ERROR" --format=json | logviewer
```

Supports both single JSON objects and newline-delimited JSON (NDJSON) format.

### 🆕 GCP Cloud Logging URLs

**Fetch logs directly from GCP Console URLs!**

```bash
# Authenticate with GCP (one-time setup)
gcloud auth application-default login

# Copy a GCP Console Logs URL and pass it directly
logviewer "https://console.cloud.google.com/logs/query?project=my-project&query=..."
```

**How it works:**
1. Open GCP Cloud Logging Console
2. Set up your filters, time range, and query
3. Copy the browser URL
4. Pass it to logviewer - it will:
   - Parse the project, query, and time range
   - Fetch logs using the Cloud Logging API
   - Display them in the TUI viewer

**Example:**
```bash
logviewer "https://console.cloud.google.com/logs/query;\
cursorTimestamp=2026-01-19T20:46:45.631Z;\
duration=PT3H;\
query=labels.\"k8s-pod/app\"=\"prod-www-total\";\
project=my-project"
```

**Features:**
- ✅ Automatically extracts project, query, and time range
- ✅ Supports complex log filters
- ✅ Fetches up to 100 most recent entries
- ✅ Works with any GCP project you have access to
- ✅ No manual JSON export needed!

## 🆚 Why This Tool?

| Feature | JSON Log Viewer | jq | jless | lnav |
|---------|----------------|-----|-------|------|
| JSON Parsing | ✅ Multiple formats | ✅ | ✅ | ⚠️ Limited |
| Interactive UI | ✅ Full TUI | ❌ CLI only | ✅ | ✅ |
| Search Highlighting | ✅ Yellow highlight | ❌ | ✅ | ✅ |
| Stack Trace Parsing | ✅ PHP/Auto | ❌ | ❌ | ⚠️ Basic |
| K8s Metadata | ✅ Native | ❌ | ❌ | ❌ |
| Vim Navigation | ✅ j/k/g/G | ❌ | ⚠️ Basic | ✅ |
| Filter & Search | ✅ Both | ✅ Filter | ✅ Search | ✅ Both |
| Mouse Support | ✅ Full | ❌ | ✅ | ✅ |
| Color Coding | ✅ Severity + syntax | ❌ | ⚠️ Basic | ✅ |
| No Dependencies | ⚠️ Node.js | ✅ | ⚠️ Rust | ✅ C |

## 🎯 Quick Start

```bash
# Install dependencies
npm install --legacy-peer-deps

# Build the project
npm run build

# Run with sample log file
node dist/index.js sample-log.json

# Or use the convenience script
./run-js.sh sample-log.json

# NEW: Fetch logs directly from GCP Console URLs
logviewer "https://console.cloud.google.com/logs/query?project=my-project&query=..."
```

## 🎥 Feature Showcase

### Interactive Log List
```
┌─ Logs ────────────────────────────────────────────────────────────┐
│ Time               Severity   Pod                Namespace  Message│
│ 01/19/2026, 13:25  WARNING    www-total-7bc8f... staging    this...│
│ [1/1] Showing 1 entries                                            │
└────────────────────────────────────────────────────────────────────┘
```

### Detailed Log View with Highlighting
When you press `Enter` on a log, see:
- ✨ Color-coded severity and timestamp
- 📦 Complete Kubernetes metadata
- 🐛 Formatted stack traces with file paths
- 🔍 Search highlights (press `/` to search)
- 📊 Full exception messages and context

### Search in Action
```
Press '/' → Type "Controller" → Press Enter
Result: All "Controller" occurrences highlighted in yellow
```

### Smart Filtering
```
Press 'f' → Type "ERROR" → Press Enter
Result: Only ERROR severity logs shown
Status: [3/42] Showing 3/42 entries (filter: 'ERROR')
```

### Copy to Clipboard
```
Open detail view → Press 'y' or 'c'
Result: ✓ Copied to clipboard!
# Entire log (metadata + stack trace + message) now in clipboard
```

Or select text with mouse:
```
Click and drag in detail view → Use terminal copy shortcut
Result: Selected text copied to clipboard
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
- `y` or `c` - Copy entire log to clipboard (yank/copy)
- `n` - Jump to next search match (when search is active)
- `N` - Jump to previous search match (when search is active)
- `Escape` or `q` - Return to list view (clears search)
- **Mouse scroll** - Scroll through log details
- **Mouse selection** - Click and drag to select text (terminal must support it)
- **Search Highlighting** - All matches are highlighted in yellow with black background
- **Copy Support** - Press `y` or `c` to copy entire log, or use terminal's text selection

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

## 📁 Project Structure

```
json-logviewer/
├── src/
│   ├── components/
│   │   ├── App.tsx            # Main application with state management
│   │   ├── LogList.tsx        # Interactive log table with vim navigation
│   │   ├── LogDetail.tsx      # Detailed view with search highlighting
│   │   ├── FilterPrompt.tsx   # Filter dialog with auto-focus
│   │   └── SearchPrompt.tsx   # Search dialog with auto-focus
│   ├── utils/
│   │   └── logParser.ts       # Comprehensive JSON log parser
│   ├── types/
│   │   └── react-blessed.d.ts # TypeScript definitions for Blessed
│   └── index.tsx              # CLI entry point and screen setup
├── dist/                      # Compiled JavaScript output
├── install.sh                 # Global installation script
├── uninstall.sh              # Global uninstallation script
├── run-js.sh                 # Quick run convenience script
├── sample-log.json           # Example GCP K8s log for testing
├── package.json              # Dependencies and scripts
└── tsconfig.json             # TypeScript configuration
```

## 🎬 Demo & Usage Patterns

### Basic Usage
```bash
# Quick start with sample data
./run-js.sh sample-log.json

# Or after building
node dist/index.js sample-log.json

# Pipe from kubectl or gcloud
kubectl logs pod-name | logviewer
gcloud logging read "resource.type=k8s_container" --format=json | logviewer
```

### Common Workflows

**1. Analyzing Production Errors**
```bash
# Filter K8s logs and view in logviewer
kubectl logs deployment/my-app --tail=1000 | \
  jq -c 'select(.severity=="ERROR")' | \
  logviewer
```

**2. Searching Stack Traces**
- Open log details with `Enter`
- Press `/` to search for "ControllerName"
- All matches highlighted in yellow
- Scroll through stack frames with `j/k`

**3. Filtering by Pod**
- Press `f` in list view
- Type pod name (e.g., "www-total")
- Press `Enter` to filter
- Press `c` to clear filter

## 🚀 Advanced Features

### Search Highlighting
When you press `/` or `s` in detail view, the search term is highlighted throughout:
- ✅ Stack trace frames
- ✅ File paths and line numbers
- ✅ Exception messages
- ✅ Kubernetes metadata
- ✅ Context variables
- ✅ Full log message

All matches appear with **yellow text on black background** for easy spotting.

### Copy to Clipboard
Two ways to copy log content:

**1. Quick Copy (Entire Log)**
- Press `y` (yank, vim-style) or `c` (copy) in detail view
- Entire log content copied to clipboard in plain text
- Includes: metadata, stack trace, context, and full message
- ✅ Confirmation message shows: "✓ Copied to clipboard!"

**2. Mouse Selection (Partial Copy)**
- Click and drag to select specific text
- Use terminal's copy shortcut (Cmd+C on Mac, Ctrl+Shift+C on Linux)
- Works in terminals that support mouse text selection (iTerm2, modern GNOME Terminal, etc.)

**Copy Format:**
```
WARNING | 01/19/2026, 13:25:23

Kubernetes Info
  Cluster: qa-private-cluster
  Namespace: staging
  Pod: www-total-7bc8ffc6dc-twf5l
  ...

Exception
  this is a test

Stack Trace (28 frames)
#0 [internal function]:0
    ProtectedNet\WWWTotal\...
...
```

### Position Indicator
The status bar always shows your position:
```
[1/42] Showing 42 entries
[15/42] Showing 5/42 entries (filter: 'ERROR')
```

### Smart Navigation
- Jump to top: `g` or `Home`
- Jump to bottom: `G` or `End`
- Page up/down: `PageUp`/`PageDown` (10 entries at a time)
- Single step: `↑/↓` or `j/k`

## 🔧 Development

### Building
```bash
npm run build       # Compile TypeScript
npm run watch       # Watch mode for development
```

### Testing
```bash
# Test with sample log
npm run dev sample-log.json

# Test with custom log
npm run dev /path/to/your/log.json
```

## ❓ FAQ & Troubleshooting

### Installation Issues

**Q: Getting "externally-managed-environment" error?**
```bash
# Use --legacy-peer-deps flag
npm install --legacy-peer-deps
```

**Q: TypeScript compilation errors?**
```bash
# Clean and rebuild
rm -rf dist node_modules
npm install --legacy-peer-deps
npm run build
```

**Q: Global command `logviewer` shows "Cannot find module" error?**
```bash
# The wrapper script needs to be regenerated
# Option 1: Reinstall
./uninstall.sh
./install.sh

# Option 2: Fix the wrapper manually
rm -f logviewer-wrapper.sh
./install.sh  # This will recreate the wrapper

# The issue is usually that the symlink resolution was broken
# The new install.sh script fixes this automatically
```

### Runtime Issues

**Q: Search/filter dialog not auto-focusing?**
- Click on the textbox to focus
- This is a known issue with some terminal emulators
- Try updating to the latest version

**Q: Colors not showing correctly?**
- Ensure your terminal supports 256 colors
- Try: `echo $TERM` (should be `xterm-256color` or similar)
- Set with: `export TERM=xterm-256color`

**Q: Log file not parsing?**
```bash
# Verify JSON format
cat your-log.json | jq . > /dev/null

# If valid, check format (single object, array, or NDJSON)
head -5 your-log.json
```

**Q: Mouse scroll not working?**
- Ensure your terminal supports mouse events
- Works in: iTerm2, modern Terminal.app, gnome-terminal
- May not work in: tmux (without mouse mode), screen

### Performance

**Q: Slow with large files?**
- Files >10MB may be slow to parse
- Consider filtering before viewing:
  ```bash
  cat huge.json | jq 'select(.severity=="ERROR")' | logviewer
  ```

**Q: Memory issues?**
- Use NDJSON format for streaming
- Filter logs before piping to viewer
- Process logs in chunks

### GCP URL Issues

**Q: Getting "Authentication failed" error with GCP URLs?**
```bash
# Authenticate with GCP
gcloud auth application-default login

# Or set credentials manually
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account-key.json"
```

**Q: GCP URL not fetching logs?**
```bash
# Check if URL is correctly formatted
# URL should start with: https://console.cloud.google.com/logs/query

# Ensure you have permissions to view logs in the project
gcloud projects get-iam-policy PROJECT_ID

# Check if the query is valid
# Try running the same query in the GCP Console first
```

**Q: Only getting 100 logs from GCP URL?**
- The viewer limits to 100 entries by default for performance
- To get more logs:
  1. Use gcloud CLI to export logs to a file
  2. Open the file in logviewer
```bash
gcloud logging read "your-query" \
  --project=your-project \
  --format=json \
  --limit=1000 > logs.json
logviewer logs.json
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Setup
```bash
git clone <repository>
cd json-logviewer
npm install --legacy-peer-deps
npm run watch  # Start watch mode
```

### Running Tests
```bash
# Test with sample data
npm run dev sample-log.json

# Test different formats
npm run dev test-data/single.json
npm run dev test-data/array.json
npm run dev test-data/ndjson.json
```

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

Built with:
- [Blessed](https://github.com/chjj/blessed) - Terminal UI framework
- [React-Blessed](https://github.com/Yomguithereal/react-blessed) - React renderer for Blessed
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript

Special thanks to:
- GCP Kubernetes for inspiring the log format
- The open-source community for amazing tools

---

**💡 Pro Tip:** Check out [CLAUDE.md](CLAUDE.md) for detailed architecture documentation and implementation notes!

**🐛 Found a bug?** [Open an issue](../../issues)
**💬 Have a question?** [Start a discussion](../../discussions)
