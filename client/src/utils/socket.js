import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

// 단일 소켓 인스턴스 생성
let socketInstance = null;

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!socketInstance) {
      console.log('Initializing new socket connection...');
      socketInstance = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        withCredentials: true
      });
    }

    socketRef.current = socketInstance;

    const onConnect = () => {
      console.log('Socket connected', socketRef.current.id);
      setIsConnected(true);
    };

    const onDisconnect = (reason) => {
      console.log('Socket disconnected:', reason);
      setIsConnected(false);
    };

    const onError = (error) => {
      console.error('Socket error:', error);
      setIsConnected(false);
    };

    const onConnectError = (error) => {
      console.error('Connection error:', error);
      setIsConnected(false);
    };

    socketRef.current.on('connect', onConnect);
    socketRef.current.on('disconnect', onDisconnect);
    socketRef.current.on('error', onError);
    socketRef.current.on('connect_error', onConnectError);

    if (!socketRef.current.connected) {
      console.log('Attempting to connect...');
      socketRef.current.connect();
    }

    return () => {
      console.log('Cleaning up socket listeners...');
      socketRef.current.off('connect', onConnect);
      socketRef.current.off('disconnect', onDisconnect);
      socketRef.current.off('error', onError);
      socketRef.current.off('connect_error', onConnectError);
    };
  }, []);

  return { socket: socketRef.current, isConnected };
};

// 소켓 인스턴스 가져오기
export const getSocket = () => socketInstance;

// 소켓 연결 해제
export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};