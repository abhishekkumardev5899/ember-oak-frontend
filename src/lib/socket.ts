'use client';
import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { WsEvent, Order } from '@/types';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

let socketInstance: Socket | null = null;

const getSocket = (): Socket => {
  if (!socketInstance || !socketInstance.connected) {
    socketInstance = io(WS_URL, { transports: ['websocket', 'polling'] });
  }
  return socketInstance;
};

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    socketRef.current = getSocket();
    return () => {
      // Don't disconnect on unmount — keep connection alive globally
    };
  }, []);

  return socketRef.current ?? getSocket();
}

// Hook to track a specific order's status in real-time
export function useOrderTracking(
  orderId: string | null,
  onStatusUpdate: (order: Order) => void,
) {
  const socket = useSocket();

  useEffect(() => {
    if (!orderId) return;

    socket.emit('join:order', orderId);
    socket.on(WsEvent.ORDER_STATUS_UPDATED, (order: Order) => {
      if (order.id === orderId) onStatusUpdate(order);
    });

    return () => {
      socket.emit('leave:order', orderId);
      socket.off(WsEvent.ORDER_STATUS_UPDATED);
    };
  }, [orderId, onStatusUpdate, socket]);
}

// Hook for kitchen dashboard — receives all order events
export function useKitchenSocket(
  onOrderCreated: (order: Order) => void,
  onOrderUpdated: (order: Order) => void,
) {
  const socket = useSocket();

  useEffect(() => {
    socket.emit('join:kitchen');
    socket.on(WsEvent.ORDER_CREATED, onOrderCreated);
    socket.on(WsEvent.ORDER_STATUS_UPDATED, onOrderUpdated);

    return () => {
      socket.off(WsEvent.ORDER_CREATED, onOrderCreated);
      socket.off(WsEvent.ORDER_STATUS_UPDATED, onOrderUpdated);
    };
  }, [onOrderCreated, onOrderUpdated, socket]);
}
