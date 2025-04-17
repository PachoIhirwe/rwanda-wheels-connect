
import { useState } from "react";

export const useLoadingState = (initialState = true) => {
  const [isLoading, setIsLoading] = useState(initialState);
  const [processingIds, setProcessingIds] = useState<string[]>([]);
  
  const startLoading = () => setIsLoading(true);
  const stopLoading = () => setIsLoading(false);
  
  const addProcessingId = (id: string) => {
    setProcessingIds(prev => [...prev, id]);
  };
  
  const removeProcessingId = (id: string) => {
    setProcessingIds(prev => prev.filter(item => item !== id));
  };
  
  const isProcessing = (id: string) => processingIds.includes(id);
  
  return {
    isLoading,
    startLoading,
    stopLoading,
    processingIds,
    addProcessingId,
    removeProcessingId,
    isProcessing
  };
};
