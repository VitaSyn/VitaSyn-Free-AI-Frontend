import { createContext } from 'react';

export type ToastKind = 'error' | 'success' | 'info';

export interface ToastContextValue {
  notify: (message: string, kind?: ToastKind) => void;
}

export const ToastContext = createContext<ToastContextValue | undefined>(undefined);
