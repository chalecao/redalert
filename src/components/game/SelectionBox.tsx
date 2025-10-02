import React from 'react';

interface SelectionBoxProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

const SelectionBox: React.FC<SelectionBoxProps> = ({ startX, startY, endX, endY }) => {
  // Calculate dimensions ensuring positive values
  const width = Math.abs(endX - startX);
  const height = Math.abs(endY - startY);
  
  // Calculate position (top-left corner)
  const left = Math.min(startX, endX);
  const top = Math.min(startY, endY);
  
  return (
    <div 
      style={{
        position: 'absolute',
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        border: '2px dashed #3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        pointerEvents: 'none',
        zIndex: 9000,
      }}
    />
  );
};

export default SelectionBox;