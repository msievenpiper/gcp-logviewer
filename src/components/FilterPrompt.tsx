import React, { useEffect, useRef } from 'react';

interface FilterPromptProps {
  visible: boolean;
  currentFilter: string;
  onSubmit: (filter: string) => void;
  onCancel: () => void;
}

export const FilterPrompt: React.FC<FilterPromptProps> = ({
  visible,
  currentFilter,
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
      width={70}
      height={7}
      border={{ type: 'line' }}
      style={{
        border: { fg: 'yellow' },
        label: { fg: 'yellow', bold: true }
      }}
      label=" Filter Logs "
      keys={true}
      vi={true}
    >
      <text top={0} left={1} content="Filter by: severity, pod, namespace, message, file location" />
      <textbox
        ref={textboxRef}
        top={2}
        left={1}
        width={66}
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
        content="Press Enter to apply, Escape to cancel"
        style={{ fg: 'gray' }}
      />
    </box>
  );
};
