import React, { useState, useRef, useEffect } from 'react';
import { LogEntry } from '../utils/logParser.js';

interface LogDetailProps {
  entry: LogEntry | null;
  onClose: () => void;
  searchTerm: string;
  onSearch: (term: string) => void;
  onCopy?: (text: string) => void;
}

export const LogDetail: React.FC<LogDetailProps> = ({ entry, onClose, searchTerm, onSearch, onCopy }) => {
  const boxRef = useRef<any>(null);
  const [copyStatus, setCopyStatus] = useState<string>('');

  if (!entry) return null;

  // Generate plain text version for copying
  const getPlainTextContent = (): string => {
    let text = `${entry.severity} | ${entry.getDisplayTime()}\n\n`;

    text += `Kubernetes Info\n`;
    text += `  Cluster: ${entry.clusterName}\n`;
    text += `  Namespace: ${entry.namespace}\n`;
    text += `  Pod: ${entry.podName}\n`;
    text += `  Container: ${entry.containerName}\n`;
    text += `  Location: ${entry.location}\n`;
    text += `  Project: ${entry.projectId}\n\n`;

    if (entry.exceptionMessage) {
      text += `Exception\n  ${entry.exceptionMessage}\n\n`;
    }

    if (entry.fileLocation) {
      text += `File Location\n  ${entry.fileLocation}\n\n`;
    }

    if (entry.stackTrace.length > 0) {
      text += `Stack Trace (${entry.stackTrace.length} frames)\n`;
      entry.stackTrace.forEach(frame => {
        text += `#${frame.number} ${frame.file}:${frame.line}\n    ${frame.code}\n\n`;
      });
    }

    if (Object.keys(entry.context).length > 0) {
      text += `Context\n`;
      Object.entries(entry.context).forEach(([key, value]) => {
        text += `  ${key}: ${value}\n`;
      });
      text += '\n';
    }

    text += `Full Message\n${entry.message}\n`;

    return text;
  };

  const handleCopyToClipboard = async () => {
    try {
      const plainText = getPlainTextContent();

      // Try to use clipboard API
      if (onCopy) {
        onCopy(plainText);
        setCopyStatus('Copied to clipboard!');
      } else {
        // Fallback: copy to clipboard using clipboardy
        const clipboardy = await import('clipboardy');
        await clipboardy.default.write(plainText);
        setCopyStatus('Copied to clipboard!');
      }

      // Clear status after 2 seconds
      setTimeout(() => setCopyStatus(''), 2000);
    } catch (error) {
      setCopyStatus('Copy failed - text available for selection');
      setTimeout(() => setCopyStatus(''), 3000);
    }
  };

  // Handle keyboard shortcuts for copying
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const handleKey = (ch: string, key: any) => {
      if (ch === 'y' || ch === 'c') {
        // 'y' for yank (vim), 'c' for copy
        handleCopyToClipboard();
      }
    };

    box.on('keypress', handleKey);
    return () => {
      box.off('keypress', handleKey);
    };
  }, [entry, searchTerm]);

  // Add scroll bounds checking
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const handleScroll = () => {
      const scrollHeight = box.getScrollHeight();
      const height = box.height;

      // Prevent scrolling beyond top
      if (box.childBase < 0) {
        box.childBase = 0;
        box.screen.render();
      }

      // Prevent scrolling beyond bottom
      const maxScroll = Math.max(0, scrollHeight - height);
      if (box.childBase > maxScroll) {
        box.childBase = maxScroll;
        box.screen.render();
      }
    };

    box.on('scroll', handleScroll);
    return () => {
      box.off('scroll', handleScroll);
    };
  }, [entry, searchTerm]);

  const highlightText = (text: string): string => {
    if (!searchTerm || searchTerm.length === 0) return text;

    // Escape special regex characters in search term
    const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedTerm})`, 'gi');

    return text.replace(regex, '{black-bg}{yellow-fg}$1{/yellow-fg}{/black-bg}');
  };

  const renderStackTrace = () => {
    if (entry.stackTrace.length === 0) return '';

    return entry.stackTrace.map(frame => {
      const frameText = `#{cyan-fg}${frame.number}{/cyan-fg} {yellow-fg}${frame.file}:${frame.line}{/yellow-fg}\n    ${frame.code.substring(0, 150)}${frame.code.length > 150 ? '...' : ''}`;
      return highlightText(frameText);
    }).join('\n\n');
  };

  const renderContext = () => {
    if (!entry.context || Object.keys(entry.context).length === 0) return '';

    return Object.entries(entry.context)
      .map(([key, value]) => highlightText(`  {green-fg}${key}:{/green-fg} ${value}`))
      .join('\n');
  };

  const content = `
{bold}{${entry.getSeverityColor()}-fg}${entry.severity}{/} | ${entry.getDisplayTime()}{/bold}

{bold}{cyan-fg}Kubernetes Info{/cyan-fg}{/bold}
  Cluster: ${highlightText(entry.clusterName)}
  Namespace: ${highlightText(entry.namespace)}
  Pod: ${highlightText(entry.podName)}
  Container: ${highlightText(entry.containerName)}
  Location: ${highlightText(entry.location)}
  Project: ${highlightText(entry.projectId)}

${entry.exceptionMessage ? `{bold}{red-fg}Exception{/red-fg}{/bold}\n  ${highlightText(entry.exceptionMessage)}\n` : ''}
${entry.fileLocation ? `{bold}{yellow-fg}File Location{/yellow-fg}{/bold}\n  ${highlightText(entry.fileLocation)}\n` : ''}
${entry.stackTrace.length > 0 ? `{bold}{magenta-fg}Stack Trace (${entry.stackTrace.length} frames){/magenta-fg}{/bold}\n${renderStackTrace()}\n` : ''}
${Object.keys(entry.context).length > 0 ? `{bold}{green-fg}Context{/green-fg}{/bold}\n${renderContext()}\n` : ''}
{bold}{white-fg}Full Message{/white-fg}{/bold}
${highlightText(entry.message)}
${searchTerm ? `\n\n{inverse} Search: ${searchTerm} {/inverse}` : ''}
${copyStatus ? `\n\n{green-bg}{black-fg} ${copyStatus} {/black-fg}{/green-bg}` : ''}

{dim}Press 'y' or 'c' to copy entire log to clipboard{/dim}
`;

  return (
    <box
      ref={boxRef}
      label={` Log Details - ${entry.insertId} ${searchTerm ? `(searching: ${searchTerm})` : ''} `}
      border={{ type: 'line' }}
      style={{
        border: { fg: 'blue' },
        label: { fg: 'blue', bold: true }
      }}
      width="100%"
      height="100%"
      keys={true}
      vi={true}
      mouse={true}
      scrollable={true}
      alwaysScroll={true}
      focusable={true}
      focused={true}
      input={true}
      clickable={true}
      draggable={false}
      scrollbar={{
        ch: '█',
        track: {
          bg: 'gray'
        },
        style: {
          inverse: true
        }
      }}
      tags={true}
      content={content}
    />
  );
};
