import React, { useState, useRef, useEffect } from 'react';
import { Image } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import { useModal } from './modal-context';

interface DraggableLegendModalProps {
  id: string;
  visible: boolean;
  position: { x: number; y: number };
  imageUrl: string;
  title?: string;
}

export function DraggableLegendModal({ 
  id,
  visible, 
  position,
  imageUrl, 
  title = "Legenda da Camada" 
}: DraggableLegendModalProps) {
  const { 
    closeModal, 
    updateModalPosition, 
    isDragging, 
    setIsDragging, 
    activeModalId, 
    setActiveModalId 
  } = useModal();
  
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);
  const isThisModalDragging = isDragging && activeModalId === id;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; 
    
    e.preventDefault();
    e.stopPropagation();
    
    if (!modalRef.current) return;
    
    const rect = modalRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    
    setActiveModalId(id);
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isThisModalDragging) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
      const modalElement = modalRef.current;
      if (!modalElement) return;
      
      const modalRect = modalElement.getBoundingClientRect();
      const modalWidth = modalRect.width;
      const modalHeight = modalRect.height;
      
      // Calcula os limites baseado no tamanho real do modal
      const maxX = window.innerWidth - modalWidth;
      const maxY = window.innerHeight - modalHeight;
      
      const boundedPosition = {
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      };
      
      updateModalPosition(id, boundedPosition);
    };
    
    const handleGlobalMouseUp = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      
      setIsDragging(false);
      setActiveModalId(null);
    };

    document.addEventListener('mousemove', handleGlobalMouseMove, { 
      capture: true, 
      passive: false 
    });
    document.addEventListener('mouseup', handleGlobalMouseUp, { 
      capture: true, 
      passive: false 
    });
    
    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove, { capture: true });
      document.removeEventListener('mouseup', handleGlobalMouseUp, { capture: true });
    };
  }, [isThisModalDragging, dragOffset, id, updateModalPosition, setIsDragging, setActiveModalId]);

  const handleClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    closeModal(id);
  };

  if (!visible) return null;

  return (
    <div
      ref={modalRef}
      className="modal-draggable"
      style={{
        position: 'fixed',
        top: position.y,
        left: position.x,
        zIndex: 9999,
      }}
    >
      <div className="draggable-legend-modal-content">
        <div
          className={`modal-header ${isThisModalDragging ? 'dragging' : ''}`}
          onMouseDown={handleMouseDown}
          onDragStart={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <span className="modal-title">
            {title}
          </span>
          <button
            className="modal-close-button"
            onClick={handleClose}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <CloseOutlined />
          </button>
        </div>
        
        <div className="modal-content">
          <Image
            src={imageUrl}
            alt="Legenda da camada"
            className="modal-legend-image"
            preview={false}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
            onDragStart={(e) => e.preventDefault()}
          />
        </div>
      </div>
    </div>
  );
}