import React, { useState, useEffect, useRef } from 'react';
import { X, Minus, Square, Maximize2 } from 'lucide-react';
import { WindowState } from '../../types';

interface WindowFrameProps {
  windowState: WindowState;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onFocus: () => void;
  onMove: (x: number, y: number) => void;
  children: React.ReactNode;
  icon: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  windowState,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onMove,
  children,
  icon
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const isMax = windowState.isMaximized;
  
  // Handle Dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isMax) return;
    e.stopPropagation(); // Prevent triggering other click events
    onFocus();
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - windowState.position.x,
      y: e.clientY - windowState.position.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        onMove(e.clientX - dragOffset.x, e.clientY - dragOffset.y);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, onMove]);


  if (!windowState.isOpen || windowState.isMinimized) return null;

  return (
    <div
      className={`absolute flex flex-col bg-white/95 backdrop-blur-sm rounded-lg shadow-2xl border border-white/40 overflow-hidden transition-all duration-75 ease-out pointer-events-auto ${isDragging ? 'select-none' : ''}`}
      style={{
        zIndex: windowState.zIndex,
        left: isMax ? 0 : windowState.position.x,
        top: isMax ? 0 : windowState.position.y,
        width: isMax ? '100%' : windowState.size.width,
        height: isMax ? '100%' : windowState.size.height,
        bottom: isMax ? '48px' : 'auto',
        boxShadow: '0 20px 50px -12px rgba(0, 0, 0, 0.5)'
      }}
      onMouseDown={onFocus}
    >
      {/* Title Bar */}
      <div 
        onMouseDown={handleMouseDown}
        className={`h-10 flex items-center justify-between px-3 select-none ${isMax ? '' : 'cursor-default'} bg-slate-100 border-b border-slate-200`}
      >
        <div className="flex items-center gap-3 text-slate-700 font-medium text-sm pointer-events-none">
          <span className="drop-shadow-sm">{icon}</span>
          <span>{windowState.title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={(e) => { e.stopPropagation(); onMinimize(); }} className="p-1.5 hover:bg-slate-200 rounded text-slate-500 transition-colors">
            <Minus size={14} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onMaximize(); }} className="p-1.5 hover:bg-slate-200 rounded text-slate-500 transition-colors">
            {isMax ? <Square size={12} /> : <Maximize2 size={12} />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); onClose(); }} className="p-1.5 hover:bg-red-500 hover:text-white rounded text-slate-500 transition-colors">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative bg-slate-50/50">
        {children}
      </div>
    </div>
  );
};