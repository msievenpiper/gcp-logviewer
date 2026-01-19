/**
 * Log parser for GCP Kubernetes JSON logs
 */

export interface StackFrame {
  number: string;
  file: string;
  line: string;
  code: string;
}

export interface LogContext {
  userId?: number;
  requestMethod?: string;
  uri?: string;
  routeData?: string;
  isPagletsRequest?: boolean;
  ip?: string;
  [key: string]: any;
}

export interface ResourceLabels {
  cluster_name?: string;
  container_name?: string;
  project_id?: string;
  pod_name?: string;
  location?: string;
  namespace_name?: string;
  [key: string]: any;
}

export interface LogEntryData {
  insertId?: string;
  timestamp?: string;
  severity?: string;
  logName?: string;
  jsonPayload?: {
    channel?: string;
    message?: string;
    context?: LogContext;
    extra?: any;
  };
  resource?: {
    type?: string;
    labels?: ResourceLabels;
  };
  labels?: Record<string, string>;
  receiveTimestamp?: string;
}

export class LogEntry {
  insertId: string;
  timestamp: Date | null;
  severity: string;
  logName: string;
  message: string;
  channel: string;
  context: LogContext;
  extra: any;
  resourceType: string;
  clusterName: string;
  namespace: string;
  podName: string;
  containerName: string;
  location: string;
  projectId: string;
  labels: Record<string, string>;
  stackTrace: StackFrame[];
  exceptionMessage: string;
  fileLocation: string;
  rawData: LogEntryData;

  constructor(rawData: LogEntryData) {
    this.rawData = rawData;

    // Basic fields
    this.insertId = rawData.insertId || '';
    this.timestamp = this.parseTimestamp(rawData.timestamp || '');
    this.severity = rawData.severity || 'INFO';
    this.logName = rawData.logName || '';

    // JSON payload
    const payload = rawData.jsonPayload || {};
    this.message = payload.message || '';
    this.channel = payload.channel || '';
    this.context = payload.context || {};
    this.extra = payload.extra || {};

    // Resource information (K8s metadata)
    const resource = rawData.resource || {};
    const resourceLabels = resource.labels || {};
    this.resourceType = resource.type || '';
    this.clusterName = resourceLabels.cluster_name || '';
    this.namespace = resourceLabels.namespace_name || '';
    this.podName = resourceLabels.pod_name || '';
    this.containerName = resourceLabels.container_name || '';
    this.location = resourceLabels.location || '';
    this.projectId = resourceLabels.project_id || '';

    // Additional labels
    this.labels = rawData.labels || {};

    // Parse stack trace and exception
    this.stackTrace = this.extractStackTrace();
    this.exceptionMessage = this.extractExceptionMessage();
    this.fileLocation = this.extractFileLocation();
  }

  private parseTimestamp(tsString: string): Date | null {
    if (!tsString) return null;
    try {
      return new Date(tsString);
    } catch {
      return null;
    }
  }

  private extractExceptionMessage(): string {
    if (!this.message) return '';

    // Look for "Exception message: ..." pattern
    const match = this.message.match(/Exception message:\s*(.+?)(?:\n|$)/);
    if (match) {
      return match[1].trim();
    }

    // Otherwise return first line
    return this.message.split('\n')[0];
  }

  private extractFileLocation(): string {
    if (!this.message) return '';

    // Look for "File: ..." pattern
    const match = this.message.match(/File:\s*(.+?):(\d+)/);
    if (match) {
      return `${match[1]}:${match[2]}`;
    }

    return '';
  }

  private extractStackTrace(): StackFrame[] {
    if (!this.message || !this.message.includes('Trace:')) {
      return [];
    }

    const traceSection = this.message.split('Trace:')[1];
    const frames: StackFrame[] = [];

    // Split by newlines and process each line
    const lines = traceSection.split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === '{main}') continue;

      // Match frame number
      const frameNumMatch = trimmed.match(/^#(\d+)\s+/);
      if (!frameNumMatch) continue;

      const frameNum = frameNumMatch[1];

      // Check if it's an internal function or has a file path
      if (trimmed.includes('[internal function]')) {
        // Internal function - extract the function call
        const codeMatch = trimmed.match(/\[internal function\]:\s*(.+?)$/);
        frames.push({
          number: frameNum,
          file: '[internal function]',
          line: '0',
          code: codeMatch ? codeMatch[1].trim() : ''
        });
      } else {
        // File path - extract file, line, and code
        const fileMatch = trimmed.match(/#\d+\s+(.+?)\((\d+)\):\s*(.+?)$/);
        if (fileMatch) {
          frames.push({
            number: frameNum,
            file: fileMatch[1].trim(),
            line: fileMatch[2],
            code: fileMatch[3].trim()
          });
        }
      }
    }

    return frames;
  }

  getDisplayTime(): string {
    if (this.timestamp) {
      return this.timestamp.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    }
    return 'N/A';
  }

  getSeverityColor(): string {
    const severityColors: Record<string, string> = {
      'DEBUG': 'cyan',
      'INFO': 'green',
      'NOTICE': 'blue',
      'WARNING': 'yellow',
      'ERROR': 'red',
      'CRITICAL': 'red',
      'ALERT': 'red',
      'EMERGENCY': 'red'
    };
    return severityColors[this.severity] || 'white';
  }

  getShortSummary(maxLength: number = 80): string {
    const msg = this.exceptionMessage || this.message;
    if (msg.length > maxLength) {
      return msg.substring(0, maxLength - 3) + '...';
    }
    return msg;
  }

  matchesFilter(filterText: string): boolean {
    if (!filterText) return true;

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
}

export class LogParser {
  entries: LogEntry[] = [];

  parseFile(content: string): LogEntry[] {
    this.entries = [];
    const trimmed = content.trim();

    try {
      if (trimmed.startsWith('[')) {
        // JSON array
        const data = JSON.parse(trimmed) as LogEntryData[];
        for (const item of data) {
          this.entries.push(new LogEntry(item));
        }
      } else if (trimmed.startsWith('{')) {
        // Try to parse as single JSON object first
        try {
          const data = JSON.parse(trimmed) as LogEntryData;
          this.entries.push(new LogEntry(data));
        } catch {
          // If that fails, try newline-delimited JSON
          const lines = trimmed.split('\n');
          for (const line of lines) {
            if (line.trim()) {
              try {
                const data = JSON.parse(line) as LogEntryData;
                this.entries.push(new LogEntry(data));
              } catch {
                // Skip invalid lines
                continue;
              }
            }
          }
        }
      } else {
        // Newline-delimited JSON (no array brackets, no object start)
        const lines = trimmed.split('\n');
        for (const line of lines) {
          if (line.trim()) {
            try {
              const data = JSON.parse(line) as LogEntryData;
              this.entries.push(new LogEntry(data));
            } catch {
              // Skip invalid lines
              continue;
            }
          }
        }
      }
    } catch (error) {
      throw new Error(`Failed to parse log file: ${error}`);
    }

    return this.entries;
  }

  filterBySeverity(severity: string): LogEntry[] {
    return this.entries.filter(e => e.severity === severity);
  }

  filterByPod(podName: string): LogEntry[] {
    return this.entries.filter(e =>
      e.podName.toLowerCase().includes(podName.toLowerCase())
    );
  }

  filterByNamespace(namespace: string): LogEntry[] {
    return this.entries.filter(e =>
      e.namespace.toLowerCase().includes(namespace.toLowerCase())
    );
  }

  search(query: string): LogEntry[] {
    return this.entries.filter(e => e.matchesFilter(query));
  }
}
