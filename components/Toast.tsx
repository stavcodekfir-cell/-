import React from 'react';
import { useToast } from '../hooks/useToast';
import { CloseIcon } from './icons/CloseIcon';

const Toast: React.FC<{ message: string, type: 'success' | 'error', onDismiss: () => void }> = ({ message, type, onDismiss }) => {
  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
  return (
    <div className={`relative flex items-center justify-between w-full max-w-sm p-4 text-white ${bgColor} rounded-lg shadow-lg animate-fade-in-up`}>
      <p>{message}</p>
      <button onClick={onDismiss} className="p-1 -mr-2 rounded-full hover:bg-white/20">
        <CloseIcon className="w-5 h-5" />
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-5 right-5 z-[100] space-y-2">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onDismiss={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
};