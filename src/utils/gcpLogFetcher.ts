/**
 * GCP Cloud Logging URL parser and fetcher
 */

import { Logging } from '@google-cloud/logging';

interface GCPLogQuery {
  project: string;
  query: string;
  cursorTimestamp?: string;
  duration?: string;
}

export class GCPLogFetcher {
  /**
   * Check if the input is a GCP Console Logs URL
   */
  static isGCPLogsURL(input: string): boolean {
    try {
      const url = new URL(input);
      return url.hostname === 'console.cloud.google.com' &&
             url.pathname.includes('/logs/query');
    } catch {
      return false;
    }
  }

  /**
   * Parse GCP Console Logs URL
   */
  static parseGCPLogsURL(urlString: string): GCPLogQuery | null {
    try {
      const url = new URL(urlString);
      const params = url.searchParams;

      // Extract project from URL or query params
      let project = params.get('project');
      if (!project) {
        // Try to extract from hash fragment if present
        const match = urlString.match(/project=([^&\s]+)/);
        if (match) {
          project = match[1];
        }
      }

      // Extract query (it's URL encoded)
      let query = params.get('query');
      if (!query) {
        // Try to extract from the path/hash
        const queryMatch = urlString.match(/query=([^;]+)/);
        if (queryMatch) {
          query = decodeURIComponent(queryMatch[1]);
        }
      } else {
        query = decodeURIComponent(query);
      }

      if (!project || !query) {
        return null;
      }

      return {
        project,
        query,
        cursorTimestamp: params.get('cursorTimestamp') || undefined,
        duration: params.get('duration') || undefined
      };
    } catch (error) {
      console.error('Failed to parse GCP logs URL:', error);
      return null;
    }
  }

  /**
   * Fetch logs from GCP using the Logging API
   */
  static async fetchLogs(queryInfo: GCPLogQuery, maxResults: number = 100): Promise<string> {
    try {
      // Initialize the Logging client
      const logging = new Logging({ projectId: queryInfo.project });

      // Parse the query to extract filters
      const filter = queryInfo.query;

      // Calculate time range
      let options: any = {
        filter,
        pageSize: maxResults,
        orderBy: 'timestamp desc'
      };

      // If we have a cursor timestamp, add it to filter
      if (queryInfo.cursorTimestamp) {
        const timestamp = new Date(queryInfo.cursorTimestamp);

        // Parse duration (e.g., PT3H = 3 hours)
        let startTime = new Date(timestamp);
        if (queryInfo.duration) {
          const durationMatch = queryInfo.duration.match(/PT(\d+)H/);
          if (durationMatch) {
            const hours = parseInt(durationMatch[1]);
            startTime = new Date(timestamp.getTime() - hours * 60 * 60 * 1000);
          }
        }

        // Add timestamp filter
        options.filter = `${filter}\ntimestamp >= "${startTime.toISOString()}"`;
        options.filter += `\ntimestamp <= "${timestamp.toISOString()}"`;
      }

      console.error(`Fetching logs from project: ${queryInfo.project}`);
      console.error(`Filter: ${options.filter}`);
      console.error('Authenticating with GCP (using Application Default Credentials)...');

      // Get log entries
      const [entries] = await logging.getEntries(options);

      if (entries.length === 0) {
        console.error('No log entries found matching the query.');
        return '[]';
      }

      console.error(`Found ${entries.length} log entries`);

      // Convert entries to JSON format compatible with our parser
      const jsonEntries = entries.map(entry => {
        const metadata = entry.metadata as any;
        const data = entry.data as any;

        return {
          insertId: metadata.insertId,
          timestamp: metadata.timestamp,
          severity: metadata.severity,
          logName: metadata.logName,
          resource: metadata.resource,
          labels: metadata.labels,
          jsonPayload: data,
          receiveTimestamp: metadata.receiveTimestamp
        };
      });

      // Return as NDJSON (newline-delimited JSON)
      return jsonEntries.map(e => JSON.stringify(e)).join('\n');

    } catch (error: any) {
      if (error.code === 7) {
        throw new Error(
          'Authentication failed. Please authenticate with GCP:\n' +
          '  gcloud auth application-default login\n' +
          'Or set GOOGLE_APPLICATION_CREDENTIALS environment variable.'
        );
      }
      throw new Error(`Failed to fetch logs from GCP: ${error.message}`);
    }
  }

  /**
   * Main entry point: detect URL, fetch logs, return JSON string
   */
  static async processInput(input: string): Promise<string | null> {
    if (!this.isGCPLogsURL(input)) {
      return null; // Not a GCP URL, let other handlers process it
    }

    const queryInfo = this.parseGCPLogsURL(input);
    if (!queryInfo) {
      throw new Error('Failed to parse GCP Logs URL. Please check the URL format.');
    }

    console.error(`\n🔍 Detected GCP Cloud Logging URL`);
    console.error(`   Project: ${queryInfo.project}`);
    console.error(`   Query: ${queryInfo.query.substring(0, 100)}...`);
    console.error('');

    return await this.fetchLogs(queryInfo);
  }
}
