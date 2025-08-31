import { contextBridge, ipcRenderer } from 'electron';

// Define the API that will be exposed to the renderer process
interface ElectronAPI {
  // App actions
  quit: () => Promise<void>;
  minimize: () => Promise<void>;
  hide: () => Promise<void>;
  show: () => Promise<void>;
  toggleFullscreen: () => Promise<void>;
  
  // Notifications
  showNotification: (title: string, body: string, type?: string) => Promise<void>;
  
  // Storage
  store: {
    get: (key: string) => Promise<any>;
    set: (key: string, value: any) => Promise<void>;
    delete: (key: string) => Promise<void>;
  };
  
  // Navigation (listen for events from main process)
  onNavigate: (callback: (route: string) => void) => () => void;
  onAction: (callback: (action: string, data?: any) => void) => () => void;
  
  // Platform info
  platform: NodeJS.Platform;
  isWindows: boolean;
  isMac: boolean;
  isLinux: boolean;
}

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
const electronAPI: ElectronAPI = {
  // App actions
  quit: () => ipcRenderer.invoke('app-action', 'quit'),
  minimize: () => ipcRenderer.invoke('app-action', 'minimize'),
  hide: () => ipcRenderer.invoke('app-action', 'hide'),
  show: () => ipcRenderer.invoke('app-action', 'show'),
  toggleFullscreen: () => ipcRenderer.invoke('app-action', 'toggle-fullscreen'),
  
  // Notifications
  showNotification: (title: string, body: string, type?: string) => 
    ipcRenderer.invoke('show-notification', title, body, type),
  
  // Storage
  store: {
    get: (key: string) => ipcRenderer.invoke('store-get', key),
    set: (key: string, value: any) => ipcRenderer.invoke('store-set', key, value),
    delete: (key: string) => ipcRenderer.invoke('store-delete', key)
  },
  
  // Navigation listeners
  onNavigate: (callback: (route: string) => void) => {
    const handleNavigate = (event: any, route: string) => callback(route);
    ipcRenderer.on('navigate-to', handleNavigate);
    
    // Return cleanup function
    return () => {
      ipcRenderer.removeListener('navigate-to', handleNavigate);
    };
  },
  
  onAction: (callback: (action: string, data?: any) => void) => {
    const handleAction = (event: any, action: string, data?: any) => callback(action, data);
    ipcRenderer.on('action', handleAction);
    
    // Return cleanup function
    return () => {
      ipcRenderer.removeListener('action', handleAction);
    };
  },
  
  // Platform info
  platform: process.platform,
  isWindows: process.platform === 'win32',
  isMac: process.platform === 'darwin',
  isLinux: process.platform === 'linux'
};

// Expose the API to the renderer process
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// Type declarations for TypeScript support in renderer
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

// Development helpers
if (process.env.NODE_ENV === 'development') {
  // Allow renderer process to access console for debugging
  contextBridge.exposeInMainWorld('electronDev', {
    log: (...args: any[]) => console.log('[Renderer]', ...args),
    error: (...args: any[]) => console.error('[Renderer]', ...args),
    warn: (...args: any[]) => console.warn('[Renderer]', ...args)
  });
}
