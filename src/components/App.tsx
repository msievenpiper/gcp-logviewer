import React, { useState, useEffect } from 'react';
import { LogEntry, LogParser } from '../utils/logParser.js';
import { LogList } from './LogList.js';
import { LogDetail } from './LogDetail.js';
import { FilterPrompt } from './FilterPrompt.js';
import { SearchPrompt } from './SearchPrompt.js';

interface AppProps {
  logContent: string;
  screen: any;
}

type ViewMode = 'list' | 'detail';

export const App: React.FC<AppProps> = ({ logContent, screen }) => {
  const [parser] = useState(() => new LogParser());
  const [allEntries, setAllEntries] = useState<LogEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<LogEntry[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [currentFilter, setCurrentFilter] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Load logs on mount
  useEffect(() => {
    try {
      const entries = parser.parseFile(logContent);
      setAllEntries(entries);
      setFilteredEntries(entries);
      setStatusMessage(`Loaded ${entries.length} log entries`);
    } catch (error) {
      setStatusMessage(`Error loading logs: ${error}`);
    }
  }, [logContent, parser]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKey = (ch: string, key: any) => {
      if (viewMode === 'list' && !showFilter) {
        if (key.name === 'q') {
          process.exit(0);
        } else if (key.name === 'f') {
          setShowFilter(true);
        } else if (key.name === 'c') {
          setCurrentFilter('');
          setFilteredEntries(allEntries);
          setStatusMessage(`Showing ${allEntries.length} entries`);
        } else if (key.name === 'r') {
          try {
            const entries = parser.parseFile(logContent);
            setAllEntries(entries);
            applyFilter(entries, currentFilter);
          } catch (error) {
            setStatusMessage(`Error reloading logs: ${error}`);
          }
        } else if (key.name === 'up' || ch === 'k') {
          // Navigate up in the list
          if (selectedIndex > 0) {
            setSelectedIndex(selectedIndex - 1);
          }
        } else if (key.name === 'down' || ch === 'j') {
          // Navigate down in the list
          if (selectedIndex < filteredEntries.length - 1) {
            setSelectedIndex(selectedIndex + 1);
          }
        } else if (key.name === 'pageup') {
          // Page up
          setSelectedIndex(Math.max(0, selectedIndex - 10));
        } else if (key.name === 'pagedown') {
          // Page down
          setSelectedIndex(Math.min(filteredEntries.length - 1, selectedIndex + 10));
        } else if (key.name === 'home' || ch === 'g') {
          // Go to first entry
          setSelectedIndex(0);
        } else if (key.name === 'end' || ch === 'G') {
          // Go to last entry
          setSelectedIndex(Math.max(0, filteredEntries.length - 1));
        } else if (key.name === 'return' || key.name === 'enter') {
          if (filteredEntries.length > 0) {
            setViewMode('detail');
          }
        }
      } else if (viewMode === 'detail' && !showSearch) {
        if (key.name === 'escape' || key.name === 'q') {
          setSearchTerm('');
          setViewMode('list');
        } else if (ch === '/' || key.name === 's') {
          setShowSearch(true);
        } else if (ch === 'n' && searchTerm) {
          // Next search match - handled by scrolling
          setStatusMessage(`Searching for: ${searchTerm}`);
        } else if (ch === 'N' && searchTerm) {
          // Previous search match
          setStatusMessage(`Searching backwards for: ${searchTerm}`);
        }
      } else if (showFilter) {
        if (key.name === 'escape') {
          setShowFilter(false);
        }
      } else if (showSearch) {
        if (key.name === 'escape') {
          setShowSearch(false);
        }
      }
    };

    screen.on('keypress', handleKey);
    return () => {
      screen.off('keypress', handleKey);
    };
  }, [viewMode, showFilter, showSearch, allEntries, filteredEntries, currentFilter, searchTerm, logContent, parser, screen, selectedIndex]);

  const applyFilter = (entries: LogEntry[], filter: string) => {
    if (!filter) {
      setFilteredEntries(entries);
      setSelectedIndex(0);
      setStatusMessage(`Showing ${entries.length} entries`);
    } else {
      const filtered = entries.filter(e => e.matchesFilter(filter));
      setFilteredEntries(filtered);
      setSelectedIndex(0);
      setStatusMessage(`Showing ${filtered.length}/${entries.length} entries (filter: '${filter}')`);
    }
  };

  const updateStatusWithPosition = () => {
    if (filteredEntries.length === 0) {
      return `Loaded 0 log entries`;
    }
    const position = `[${selectedIndex + 1}/${filteredEntries.length}]`;
    if (currentFilter) {
      return `${position} Showing ${filteredEntries.length}/${allEntries.length} entries (filter: '${currentFilter}')`;
    }
    return `${position} Showing ${filteredEntries.length} entries`;
  };

  const handleFilterSubmit = (filter: string) => {
    setCurrentFilter(filter);
    applyFilter(allEntries, filter);
    setShowFilter(false);
    setSelectedIndex(0);
  };

  const handleFilterCancel = () => {
    setShowFilter(false);
  };

  const handleSelectLog = (index: number) => {
    setSelectedIndex(index);
    setViewMode('detail');
  };

  const handleCloseDetail = () => {
    setSearchTerm('');
    setViewMode('list');
  };

  const handleSearchSubmit = (search: string) => {
    setSearchTerm(search);
    setShowSearch(false);
    if (search) {
      setStatusMessage(`Highlighting: ${search}`);
    } else {
      setStatusMessage('Search cleared');
    }
  };

  const handleSearchCancel = () => {
    setShowSearch(false);
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  // Update status message when selectedIndex changes
  useEffect(() => {
    if (viewMode === 'list' && filteredEntries.length > 0) {
      setStatusMessage(updateStatusWithPosition());
    }
  }, [selectedIndex, viewMode, filteredEntries, allEntries, currentFilter]);

  const handleCopy = async (text: string) => {
    try {
      const clipboardy = await import('clipboardy');
      await clipboardy.default.write(text);
      setStatusMessage('✓ Copied to clipboard!');
      setTimeout(() => {
        if (filteredEntries.length > 0) {
          setStatusMessage(updateStatusWithPosition());
        }
      }, 2000);
    } catch (error) {
      setStatusMessage('✗ Copy failed - please select text manually');
      setTimeout(() => {
        if (filteredEntries.length > 0) {
          setStatusMessage(updateStatusWithPosition());
        }
      }, 3000);
    }
  };

  const getHeaderContent = () => {
    if (viewMode === 'detail') {
      return " Detail View - /: Search | y/c: Copy | Esc/q: Back | ↑/↓/j/k: Scroll | Mouse: Select text ";
    }
    return " JSON Log Viewer - ↑/↓/j/k: Navigate | Enter: Details | f: Filter | c: Clear | r: Refresh | q: Quit ";
  };

  return (
    <element>
      <box
        top={0}
        left={0}
        width="100%"
        height={1}
        style={{ bg: 'blue', fg: 'white', bold: true }}
        content={getHeaderContent()}
      />

      <box top={1} left={0} width="100%" height="100%-2">
        {viewMode === 'list' ? (
          <LogList
            entries={filteredEntries}
            selectedIndex={selectedIndex}
            onSelect={handleSelectLog}
          />
        ) : (
          <LogDetail
            entry={filteredEntries[selectedIndex] || null}
            onClose={handleCloseDetail}
            searchTerm={searchTerm}
            onSearch={handleSearch}
            onCopy={handleCopy}
          />
        )}
      </box>

      <box
        bottom={0}
        left={0}
        width="100%"
        height={1}
        style={{ bg: 'green', fg: 'black' }}
        content={` ${statusMessage}`}
      />

      <FilterPrompt
        visible={showFilter}
        currentFilter={currentFilter}
        onSubmit={handleFilterSubmit}
        onCancel={handleFilterCancel}
      />

      <SearchPrompt
        visible={showSearch}
        currentSearch={searchTerm}
        onSubmit={handleSearchSubmit}
        onCancel={handleSearchCancel}
      />
    </element>
  );
};
