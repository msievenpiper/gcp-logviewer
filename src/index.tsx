#!/usr/bin/env node

import fs from 'fs';
import blessed from 'blessed';
import React from 'react';
import { render } from 'react-blessed';
import { App } from './components/App.js';
import { GCPLogFetcher } from './utils/gcpLogFetcher.js';

async function main() {
  let logContent = '';

  // Check if reading from file, URL, or stdin
  if (process.argv.length > 2) {
    const input = process.argv[2];

    // Check if it's a GCP Console Logs URL
    if (GCPLogFetcher.isGCPLogsURL(input)) {
      try {
        console.error('Fetching logs from GCP Cloud Logging...');
        const fetchedLogs = await GCPLogFetcher.processInput(input);

        if (fetchedLogs) {
          logContent = fetchedLogs;
          console.error('✓ Logs fetched successfully!\n');
        } else {
          console.error('Error: Failed to fetch logs from GCP URL');
          process.exit(1);
        }
      } catch (error: any) {
        console.error(`\nError: ${error.message}\n`);
        process.exit(1);
      }
    } else {
      // Read from file
      if (!fs.existsSync(input)) {
        console.error(`Error: File not found: ${input}`);
        process.exit(1);
      }
      logContent = fs.readFileSync(input, 'utf-8');
    }

    startApp(logContent);
  } else if (!process.stdin.isTTY) {
    // Read from stdin
    const chunks: Buffer[] = [];
    process.stdin.on('data', chunk => chunks.push(chunk));
    process.stdin.on('end', () => {
      logContent = Buffer.concat(chunks).toString('utf-8');
      startApp(logContent);
    });
    return;
  } else {
    console.error('Usage: json-logviewer <log-file.json | gcp-logs-url>');
    console.error('   or: cat logs.json | json-logviewer');
    console.error('');
    console.error('Examples:');
    console.error('  json-logviewer logs.json');
    console.error('  json-logviewer "https://console.cloud.google.com/logs/query?..."');
    console.error('  kubectl logs pod-name | json-logviewer');
    console.error('');
    console.error('For GCP URLs, ensure you are authenticated:');
    console.error('  gcloud auth application-default login');
    process.exit(1);
  }
}

function startApp(logContent: string) {
  // Create blessed screen
  const screen = blessed.screen({
    autoPadding: true,
    smartCSR: true,
    title: 'JSON Log Viewer',
    fullUnicode: true
  });

  // Handle errors
  screen.on('error', (err) => {
    console.error('Screen error:', err);
    process.exit(1);
  });

  // Render the React app
  const component = React.createElement(App, {
    logContent,
    screen
  });

  render(component, screen);
}

// Run the app
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
