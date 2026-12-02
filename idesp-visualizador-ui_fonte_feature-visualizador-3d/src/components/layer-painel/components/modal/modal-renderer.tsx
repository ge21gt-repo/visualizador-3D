import React, { useEffect } from 'react';
import { useModal } from './modal-context';
import { DraggableLegendModal } from './draggable-legend';

export function ModalRenderer() {
  const { modals, isDragging } = useModal();

  useEffect(() => {
    if (isDragging) {
      document.body.style.userSelect = 'none';
      document.body.classList.add('modal-dragging');
      
      const styleElement = document.createElement('style');
      styleElement.id = 'global-modal-drag-styles';
      styleElement.textContent = `
        body.modal-dragging {
          cursor: grabbing !important;
        }
        
        body.modal-dragging *:not(.modal-draggable):not(.modal-draggable *) {
          pointer-events: none !important;
          user-select: none !important;
        }
        
        .modal-draggable {
          pointer-events: all !important;
        }
        
        .modal-draggable * {
          pointer-events: all !important;
        }
      `;
      document.head.appendChild(styleElement);
    } else {
      document.body.style.userSelect = '';
      document.body.classList.remove('modal-dragging');
      
      const existingStyles = document.getElementById('global-modal-drag-styles');
      if (existingStyles) {
        existingStyles.remove();
      }
    }

    return () => {
      document.body.style.userSelect = '';
      document.body.classList.remove('modal-dragging');
      
      const existingStyles = document.getElementById('global-modal-drag-styles');
      if (existingStyles) {
        existingStyles.remove();
      }
    };
  }, [isDragging]);

  if (modals.length === 0) return null;

  return (
    <>
      {modals.map((modal) => {
        switch (modal.type) {
          case 'legend':
            return (
              <DraggableLegendModal
                key={modal.id}
                id={modal.id}
                visible={true}
                position={modal.position}
                imageUrl={modal.props.imageUrl}
                title={modal.props.title}
              />
            );
          default:
            return null;
        }
      })}
    </>
  );
}