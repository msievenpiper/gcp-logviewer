import React from 'react';
import { LogEntry } from '../utils/logParser.js';

interface LogDetailProps {
  entry: LogEntry | null;
  onClose: () => void;
  searchTerm: string;
  onSearch: (term: string) => void;
}

export const LogDetail: React.FC<LogDetailProps> = ({ entry, onClose, searchTerm, onSearch }) => {
  if (!entry) return null;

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
`;

  return (
    <box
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
