#!/usr/bin/env node

import fs from 'fs';
import blessed from 'blessed';
import React from 'react';
import { render } from 'react-blessed';
import { App } from './components/App.js';

function main() {
  let logContent = '';

  // Check if reading from file or stdin
  if (process.argv.length > 2) {
    // Read from file
    const filePath = process.argv[2];
    if (!fs.existsSync(filePath)) {
      console.error(`Error: File not found: ${filePath}`);
      process.exit(1);
    }
    logContent = fs.readFileSync(filePath, 'utf-8');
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
    console.error('Usage: json-logviewer <log-file.json>');
    console.error('   or: cat logs.json | json-logviewer');
    process.exit(1);
  }

  startApp(logContent);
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
main();
