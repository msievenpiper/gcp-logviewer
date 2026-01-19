import React, { useEffect, useRef } from 'react';

interface SearchPromptProps {
  visible: boolean;
  currentSearch: string;
  onSubmit: (search: string) => void;
  onCancel: () => void;
}

export const SearchPrompt: React.FC<SearchPromptProps> = ({
  visible,
  currentSearch,
  onSubmit,
  onCancel
}) => {
  const textboxRef = useRef<any>(null);

  useEffect(() => {
    if (visible && textboxRef.current) {
      // Use setImmediate to focus after render
      setImmediate(() => {
        textboxRef.current.focus();
        textboxRef.current.readInput();
      });
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <box
      top="center"
      left="center"
      width={60}
      height={7}
      border={{ type: 'line' }}
      style={{
        border: { fg: 'magenta' },
        label: { fg: 'magenta', bold: true }
      }}
      label=" Search in Log "
      keys={true}
      vi={true}
    >
      <text top={0} left={1} content="Enter search term (case-insensitive):" />
      <textbox
        ref={textboxRef}
        top={2}
        left={1}
        width={56}
        height={1}
        inputOnFocus={true}
        keys={true}
        vi={true}
        mouse={true}
        input={true}
        style={{
          fg: 'white',
          bg: 'black',
          focus: {
            fg: 'white',
            bg: 'blue'
          }
        }}
        onSubmit={(value: string) => {
          onSubmit(value);
        }}
      />
      <text
        top={4}
        left={1}
        content="Press Enter to search, Escape to cancel"
        style={{ fg: 'gray' }}
      />
    </box>
  );
};
