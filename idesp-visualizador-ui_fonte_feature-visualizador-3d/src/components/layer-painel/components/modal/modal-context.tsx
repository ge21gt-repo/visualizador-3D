import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface ModalData {
  id: string;
  type: 'legend' | 'custom';
  props: any;
  position: { x: number; y: number };
}

interface ModalContextType {
  modals: ModalData[];
  openModal: (id: string, type: ModalData['type'], props: any, position?: { x: number; y: number }) => void;
  closeModal: (id: string) => void;
  updateModalPosition: (id: string, position: { x: number; y: number }) => void;
  isDragging: boolean;
  setIsDragging: (dragging: boolean) => void;
  activeModalId: string | null;
  setActiveModalId: (id: string | null) => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal deve ser usado dentro de um ModalProvider');
  }
  return context;
}

interface ModalProviderProps {
  children: ReactNode;
}

export function ModalProvider({ children }: ModalProviderProps) {
  const [modals, setModals] = useState<ModalData[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [activeModalId, setActiveModalId] = useState<string | null>(null);

  const openModal = (
    id: string, 
    type: ModalData['type'], 
    props: any, 
    position: { x: number; y: number } = { x: 100, y: 100 }
  ) => {
    setModals(prev => {
      const filtered = prev.filter(modal => modal.id !== id);
      return [...filtered, { id, type, props, position }];
    });
  };

  const closeModal = (id: string) => {
    setModals(prev => prev.filter(modal => modal.id !== id));
    if (activeModalId === id) {
      setActiveModalId(null);
      setIsDragging(false);
    }
  };

  const updateModalPosition = (id: string, position: { x: number; y: number }) => {
    setModals(prev => 
      prev.map(modal => 
        modal.id === id ? { ...modal, position } : modal
      )
    );
  };

  return (
    <ModalContext.Provider
      value={{
        modals,
        openModal,
        closeModal,
        updateModalPosition,
        isDragging,
        setIsDragging,
        activeModalId,
        setActiveModalId
      }}
    >
      {children}
    </ModalContext.Provider>
  );
}