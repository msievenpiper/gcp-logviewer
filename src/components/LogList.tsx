import React from 'react';
import { LogEntry } from '../utils/logParser.js';

interface LogListProps {
  entries: LogEntry[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export const LogList: React.FC<LogListProps> = ({ entries, selectedIndex, onSelect }) => {
  return (
    <box
      label=" Logs "
      border={{ type: 'line' }}
      style={{
        border: { fg: 'cyan' },
        label: { fg: 'cyan', bold: true }
      }}
      width="100%"
      height="100%"
      keys={true}
      vi={true}
      mouse={true}
      scrollable={true}
      alwaysScroll={true}
      scrollbar={{
        ch: ' ',
        style: { bg: 'blue' }
      }}
      tags={true}
    >
      <listtable
        rows={[
          ['Time', 'Severity', 'Pod', 'Namespace', 'Message'],
          ...entries.map(entry => [
            entry.getDisplayTime(),
            `{${entry.getSeverityColor()}-fg}${entry.severity}{/}`,
            entry.podName.length > 23 ? entry.podName.substring(0, 23) + '...' : entry.podName,
            entry.namespace,
            entry.getShortSummary(60)
          ])
        ]}
        keys={true}
        vi={true}
        mouse={true}
        tags={true}
        style={{
          header: { fg: 'white', bold: true },
          cell: { fg: 'white' },
          selected: { bg: 'blue', fg: 'white', bold: true }
        }}
        width="100%"
        height="100%"
        interactive={true}
        selected={selectedIndex + 1}
        scrollbar={{
          ch: ' ',
          style: { bg: 'blue' }
        }}
        onSelect={(item: any, index: number) => {
          if (index > 0) {  // Skip header row
            onSelect(index - 1);
          }
        }}
      />
    </box>
  );
};
