import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  connect(url = import.meta.env.VITE_API_URL || 'http://localhost:8000') {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      try {
        this.socket = io(url, {
          transports: ['websocket', 'polling'],
          timeout: 20000,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
        });

        // Connection events
        this.socket.on('connect', () => {
          console.log('Socket connected:', this.socket.id);
          this.isConnected = true;
          this.reconnectAttempts = 0;
          resolve();
        });

        this.socket.on('disconnect', (reason) => {
          console.log('Socket disconnected:', reason);
          this.isConnected = false;
          this.emit('disconnected', { reason });
        });

        this.socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
          this.isConnected = false;
          
          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            reject(new Error('Failed to connect to server after multiple attempts'));
          } else {
            this.reconnectAttempts++;
          }
        });

        // Server events
        this.socket.on('connection_established', (data) => {
          console.log('Connection established:', data);
          this.emit('connection_established', data);
        });

        this.socket.on('status_update', (data) => {
          console.log('Status update:', data);
          this.emit('status_update', data);
        });

        this.socket.on('requirements_parsed', (data) => {
          console.log('Requirements parsed:', data);
          this.emit('requirements_parsed', data);
        });

        this.socket.on('task_started', (data) => {
          console.log('Task started:', data);
          this.emit('task_started', data);
        });

        this.socket.on('task_completed', (data) => {
          console.log('Task completed:', data);
          this.emit('task_completed', data);
        });

        this.socket.on('file_generated', (data) => {
          console.log('File generated:', data);
          this.emit('file_generated', data);
        });

        this.socket.on('generation_complete', (data) => {
          console.log('Generation complete:', data);
          this.emit('generation_complete', data);
        });

        this.socket.on('generation_error', (data) => {
          console.error('Generation error:', data);
          this.emit('generation_error', data);
        });

        this.socket.on('error', (data) => {
          console.error('Socket error:', data);
          this.emit('error', data);
        });

        // Timeout for initial connection
        setTimeout(() => {
          if (!this.isConnected) {
            reject(new Error('Connection timeout'));
          }
        }, 10000);

      } catch (error) {
        console.error('Failed to create socket connection:', error);
        reject(error);
      }
    });
  }

  disconnect() {
    if (this.socket) {
      console.log('Disconnecting socket');
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.listeners.clear();
    }
  }

  joinSession(sessionId) {
    if (!this.socket || !this.isConnected) {
      throw new Error('Socket not connected');
    }

    if (!sessionId) {
      throw new Error('Session ID is required');
    }

    console.log('Joining session:', sessionId);
    this.socket.emit('join_session', { session_id: sessionId });
  }

  // Event listener management
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  // Utility methods
  isSocketConnected() {
    return this.isConnected && this.socket?.connected;
  }

  getConnectionState() {
    return {
      connected: this.isConnected,
      socketId: this.socket?.id,
      reconnectAttempts: this.reconnectAttempts,
    };
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
