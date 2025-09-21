import { useState, useEffect, useCallback, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import socketService from '../services/socket';

export const useGeneration = () => {
  const [sessionId, setSessionId] = useState(null);
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState([]);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [generatedFiles, setGeneratedFiles] = useState([]);
  const [previewUrl, setPreviewUrl] = useState(null);
  const progressRef = useRef([]);

  // Socket connection management
  useEffect(() => {
    const connectSocket = async () => {
      try {
        await socketService.connect();
        setIsConnected(true);
        setError(null);
      } catch (err) {
        console.error('Failed to connect to socket:', err);
        setError('Failed to connect to server. Please refresh the page.');
        setIsConnected(false);
      }
    };

    connectSocket();

    // Socket event listeners
    const handleStatusUpdate = (data) => {
      if (data.session_id === sessionId) {
        setStatus(data.status);
        if (data.message) {
          const newProgress = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            message: data.message,
            type: 'status'
          };
          progressRef.current = [...progressRef.current, newProgress];
          setProgress([...progressRef.current]);
        }
      }
    };

    const handleRequirementsParsed = (data) => {
      if (data.session_id === sessionId) {
        const newProgress = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          message: 'Requirements parsed successfully',
          type: 'success',
          data: data.parsed_requirements
        };
        progressRef.current = [...progressRef.current, newProgress];
        setProgress([...progressRef.current]);
      }
    };

    const handleTaskStarted = (data) => {
      if (data.session_id === sessionId) {
        const newProgress = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          message: `${data.agent} started: ${data.task}`,
          type: 'info',
          agent: data.agent,
          task: data.task
        };
        progressRef.current = [...progressRef.current, newProgress];
        setProgress([...progressRef.current]);
      }
    };

    const handleTaskCompleted = (data) => {
      if (data.session_id === sessionId) {
        const newProgress = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          message: `${data.agent} completed: ${data.task}`,
          type: 'success',
          agent: data.agent,
          task: data.task,
          output: data.output_preview
        };
        progressRef.current = [...progressRef.current, newProgress];
        setProgress([...progressRef.current]);
      }
    };

    const handleFileGenerated = (data) => {
      if (data.session_id === sessionId) {
        const newFile = {
          id: Date.now(),
          filename: data.filename,
          path: data.file_path,
          timestamp: data.timestamp
        };
        setGeneratedFiles(prev => [...prev, newFile]);
        
        const newProgress = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          message: `Generated file: ${data.filename}`,
          type: 'file',
          filename: data.filename,
          path: data.file_path
        };
        progressRef.current = [...progressRef.current, newProgress];
        setProgress([...progressRef.current]);
      }
    };

    const handleGenerationComplete = (data) => {
      if (data.session_id === sessionId) {
        setStatus('completed');
        setPreviewUrl(data.preview_url);
        
        const newProgress = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          message: 'Code generation completed successfully!',
          type: 'success',
          result: data.result
        };
        progressRef.current = [...progressRef.current, newProgress];
        setProgress([...progressRef.current]);
      }
    };

    const handleGenerationError = (data) => {
      if (data.session_id === sessionId) {
        setStatus('failed');
        setError(data.error);
        
        const newProgress = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          message: `Error: ${data.error}`,
          type: 'error'
        };
        progressRef.current = [...progressRef.current, newProgress];
        setProgress([...progressRef.current]);
      }
    };

    const handleDisconnected = () => {
      setIsConnected(false);
      setError('Connection lost. Attempting to reconnect...');
    };

    // Register event listeners
    socketService.on('status_update', handleStatusUpdate);
    socketService.on('requirements_parsed', handleRequirementsParsed);
    socketService.on('task_started', handleTaskStarted);
    socketService.on('task_completed', handleTaskCompleted);
    socketService.on('file_generated', handleFileGenerated);
    socketService.on('generation_complete', handleGenerationComplete);
    socketService.on('generation_error', handleGenerationError);
    socketService.on('disconnected', handleDisconnected);

    // Cleanup
    return () => {
      socketService.off('status_update', handleStatusUpdate);
      socketService.off('requirements_parsed', handleRequirementsParsed);
      socketService.off('task_started', handleTaskStarted);
      socketService.off('task_completed', handleTaskCompleted);
      socketService.off('file_generated', handleFileGenerated);
      socketService.off('generation_complete', handleGenerationComplete);
      socketService.off('generation_error', handleGenerationError);
      socketService.off('disconnected', handleDisconnected);
    };
  }, [sessionId]);

  // Join session when sessionId changes
  useEffect(() => {
    if (sessionId && isConnected) {
      try {
        socketService.joinSession(sessionId);
      } catch (err) {
        console.error('Failed to join session:', err);
        setError('Failed to join session');
      }
    }
  }, [sessionId, isConnected]);

  // Start generation mutation
  const startGenerationMutation = useMutation({
    mutationFn: apiService.startGeneration,
    onSuccess: (data) => {
      setSessionId(data.session_id);
      setStatus('started');
      setError(null);
      setProgress([]);
      setGeneratedFiles([]);
      setPreviewUrl(null);
      progressRef.current = [];
      
      const initialProgress = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        message: 'Code generation started',
        type: 'info'
      };
      progressRef.current = [initialProgress];
      setProgress([initialProgress]);
    },
    onError: (err) => {
      setError(err.message || 'Failed to start generation');
      setStatus('failed');
    }
  });

  // Session status query
  const { data: sessionData, refetch: refetchSession } = useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => apiService.getSessionStatus(sessionId),
    enabled: !!sessionId && !isConnected, // Only poll if socket is not connected
    refetchInterval: isConnected ? false : 5000, // Poll every 5 seconds if no socket
    retry: 3,
    onError: (err) => {
      console.error('Failed to fetch session status:', err);
    }
  });

  // Health check query
  const { data: healthData, isError: healthError } = useQuery({
    queryKey: ['health'],
    queryFn: apiService.healthCheck,
    refetchInterval: 30000, // Check every 30 seconds
    retry: 2,
    staleTime: 10000
  });

  // Methods
  const startGeneration = useCallback((requirements) => {
    if (!requirements || requirements.trim().length < 10) {
      setError('Requirements must be at least 10 characters long');
      return;
    }

    if (!isConnected && !healthError) {
      setError('Not connected to server. Please check your connection.');
      return;
    }

    startGenerationMutation.mutate(requirements);
  }, [isConnected, healthError, startGenerationMutation]);

  const resetGeneration = useCallback(() => {
    setSessionId(null);
    setStatus('idle');
    setProgress([]);
    setError(null);
    setGeneratedFiles([]);
    setPreviewUrl(null);
    progressRef.current = [];
    startGenerationMutation.reset();
  }, [startGenerationMutation]);

  const getPreviewUrl = useCallback((filename) => {
    if (!sessionId) return null;
    return apiService.getPreviewUrl(sessionId, filename);
  }, [sessionId]);

  return {
    // State
    sessionId,
    status,
    progress,
    error,
    isConnected,
    generatedFiles,
    previewUrl,
    
    // Server status
    isServerHealthy: !healthError && !!healthData,
    healthData,
    
    // Loading states
    isGenerating: startGenerationMutation.isPending || ['started', 'parsing', 'generating'].includes(status),
    isCompleted: status === 'completed',
    isFailed: status === 'failed',
    
    // Methods
    startGeneration,
    resetGeneration,
    getPreviewUrl,
    refetchSession,
    
    // Socket state
    socketState: socketService.getConnectionState()
  };
};
