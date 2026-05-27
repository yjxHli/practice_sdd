import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const retryCountRef = useRef(0);
  const maxRetries = 10;

  const getBackoffDelay = (retry: number) => Math.min(1000 * Math.pow(2, retry), 30000);

  const connect = useCallback(() => {
    if (socketRef.current?.connected) return;

    const token = localStorage.getItem('auth_token');
    const socket = io('http://localhost:3000/notifications', {
      auth: { token: token || '' },
      reconnection: false,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      retryCountRef.current = 0;
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('connect_error', () => {
      setIsConnected(false);
      if (retryCountRef.current < maxRetries) {
        const delay = getBackoffDelay(retryCountRef.current);
        retryCountRef.current += 1;
        setTimeout(() => {
          connect();
        }, delay);
      }
    });
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setIsConnected(false);
    retryCountRef.current = 0;
  }, []);

  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    connect,
    disconnect,
  };
}
