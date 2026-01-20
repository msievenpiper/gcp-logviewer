import React, { useRef, useEffect } from 'react';
import { LogEntry } from '../utils/logParser.js';

interface LogListProps {
  entries: LogEntry[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export const LogList: React.FC<LogListProps> = ({ entries, selectedIndex, onSelect }) => {
  const boxRef = useRef<any>(null);

  // Add scroll bounds checking
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const handleScroll = () => {
      const scrollTop = box.getScrollPerc();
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
  }, []);

  return (
    <box
      ref={boxRef}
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
