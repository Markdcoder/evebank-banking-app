import { app, BrowserWindow, Menu, Tray, shell, ipcMain, dialog, nativeImage, Notification } from 'electron';
import { autoUpdater } from 'electron-updater';
import * as path from 'path';
import * as fs from 'fs';
import Store from 'electron-store';

// Initialize persistent storage
const store = new Store();

// Keep a global reference of the window objects
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;

// App configuration
const isDevelopment = process.env.NODE_ENV === 'development';
const isWindows = process.platform === 'win32';
const isMac = process.platform === 'darwin';

// App paths
const getAppPath = () => {
  if (isDevelopment) {
    return path.join(__dirname, '../src/renderer');
  }
  return path.join(process.resourcesPath, 'app');
};

const getAssetPath = (asset: string) => {
  if (isDevelopment) {
    return path.join(__dirname, '../assets', asset);
  }
  return path.join(process.resourcesPath, 'assets', asset);
};

// Create the main application window
function createMainWindow(): BrowserWindow {
  // Restore window state
  const windowState = store.get('windowState', {
    width: 1400,
    height: 900,
    x: undefined,
    y: undefined,
    maximized: false
  }) as any;

  const window = new BrowserWindow({
    width: windowState.width,
    height: windowState.height,
    x: windowState.x,
    y: windowState.y,
    minWidth: 1200,
    minHeight: 800,
    show: false, // Don't show until ready
    autoHideMenuBar: !isDevelopment,
    title: 'EveBank - Professional Banking',
    icon: getIconPath(),
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      // enableRemoteModule is deprecated
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true,
      allowRunningInsecureContent: false,
      experimentalFeatures: false
    }
  });

  // Restore maximized state
  if (windowState.maximized) {
    window.maximize();
  }

  // Load the banking application
  const appPath = getAppPath();
  const indexPath = path.join(appPath, 'index.html');
  
  if (fs.existsSync(indexPath)) {
    window.loadFile(indexPath);
  } else {
    // Fallback to development server or error page
    window.loadURL('data:text/html,<h1>EveBank Loading...</h1><p>Banking application is starting up...</p>');
  }

  // Window event handlers
  window.once('ready-to-show', () => {
    window.show();
    window.focus();
    
    // Check for updates
    if (!isDevelopment) {
      autoUpdater.checkForUpdatesAndNotify();
    }
  });

  window.on('close', (event) => {
    if (!isQuitting && (isMac || store.get('minimizeToTray', true))) {
      event.preventDefault();
      window.hide();
      
      // Show notification about minimizing to tray
      if (tray && !store.get('trayNotificationShown', false)) {
        showNotification('EveBank', 'Application minimized to system tray', 'info');
        store.set('trayNotificationShown', true);
      }
    }
  });

  window.on('closed', () => {
    mainWindow = null;
  });

  // Save window state on resize/move
  const saveWindowState = () => {
    const bounds = window.getBounds();
    store.set('windowState', {
      ...bounds,
      maximized: window.isMaximized()
    });
  };

  window.on('resize', saveWindowState);
  window.on('move', saveWindowState);
  window.on('maximize', saveWindowState);
  window.on('unmaximize', saveWindowState);

  // Security: prevent new window creation
  window.webContents.setWindowOpenHandler(() => {
    return { action: 'deny' };
  });

  // Handle external links
  window.webContents.on('will-navigate', (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);
    if (parsedUrl.origin !== 'file://' && !navigationUrl.startsWith(appPath)) {
      event.preventDefault();
      shell.openExternal(navigationUrl);
    }
  });

  return window;
}

// Get appropriate icon path for platform
function getIconPath(): string {
  if (isMac) {
    return getAssetPath('icon.icns');
  } else if (isWindows) {
    return getAssetPath('icon.ico');
  } else {
    return getAssetPath('icon.png');
  }
}

// Create system tray
function createTray(): void {
  const trayIconPath = isMac ? getAssetPath('tray-icon.png') : getIconPath();
  
  // Create tray icon from app icon if tray icon doesn't exist
  let trayIcon: Electron.NativeImage;
  if (fs.existsSync(trayIconPath)) {
    trayIcon = nativeImage.createFromPath(trayIconPath);
  } else {
    // Use app icon as fallback
    trayIcon = nativeImage.createFromPath(getIconPath());
  }
  
  if (isMac) {
    trayIcon = trayIcon.resize({ width: 16, height: 16 });
  }
  
  tray = new Tray(trayIcon);
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show EveBank',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Dashboard',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.send('navigate-to', '/dashboard');
        }
      }
    },
    {
      label: 'Transactions',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.send('navigate-to', '/transactions');
        }
      }
    },
    {
      label: 'Notifications',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.send('navigate-to', '/notifications');
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Preferences',
      click: () => {
        // Open preferences dialog
        dialog.showMessageBox(mainWindow!, {
          type: 'info',
          title: 'Preferences',
          message: 'Preferences will be available in a future update.',
          buttons: ['OK']
        });
      }
    },
    { type: 'separator' },
    {
      label: 'Quit EveBank',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  
  tray.setContextMenu(contextMenu);
  tray.setToolTip('EveBank - Professional Banking');
  
  // Double-click to show window
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

// Create application menu
function createMenu(): void {
  const template: any[] = [];
  
  if (isMac) {
    template.push({
      label: 'EveBank',
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        {
          label: 'Preferences...',
          accelerator: 'Cmd+,',
          click: () => {
            // Open preferences
          }
        },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideothers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    });
  }
  
  template.push(
    {
      label: 'File',
      submenu: [
        {
          label: 'New Transaction',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('action', 'new-transaction');
            }
          }
        },
        { type: 'separator' },
        {
          label: 'Export Transactions',
          accelerator: 'CmdOrCtrl+E',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('action', 'export-transactions');
            }
          }
        },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectall' }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Dashboard',
          accelerator: 'CmdOrCtrl+1',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('navigate-to', '/dashboard');
            }
          }
        },
        {
          label: 'Transactions',
          accelerator: 'CmdOrCtrl+2',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('navigate-to', '/transactions');
            }
          }
        },
        {
          label: 'Profile',
          accelerator: 'CmdOrCtrl+3',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('navigate-to', '/profile');
            }
          }
        },
        { type: 'separator' },
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomin' },
        { role: 'zoomout' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Banking',
      submenu: [
        {
          label: 'Quick Transfer',
          accelerator: 'CmdOrCtrl+T',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('action', 'quick-transfer');
            }
          }
        },
        {
          label: 'Pay Bills',
          accelerator: 'CmdOrCtrl+B',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('action', 'pay-bills');
            }
          }
        },
        {
          label: 'Wire Transfer',
          accelerator: 'CmdOrCtrl+W',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('action', 'wire-transfer');
            }
          }
        },
        {
          label: 'Deposit',
          accelerator: 'CmdOrCtrl+D',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('action', 'deposit');
            }
          }
        }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'close' },
        ...(isMac ? [
          { type: 'separator' },
          { role: 'front' },
          { type: 'separator' },
          { role: 'window' }
        ] : [
          { role: 'zoom' }
        ])
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About EveBank',
          click: () => {
            dialog.showMessageBox(mainWindow!, {
              type: 'info',
              title: 'About EveBank',
              message: 'EveBank Desktop',
              detail: 'Professional Banking Application\nVersion 1.0.0\n\nCopyright © 2025 EveBank'
            });
          }
        },
        {
          label: 'Learn More',
          click: () => {
            shell.openExternal('https://evebank.com');
          }
        },
        { type: 'separator' },
        {
          label: 'Support',
          click: () => {
            shell.openExternal('https://evebank.com/support');
          }
        }
      ]
    }
  );
  
  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// Show native notification
function showNotification(title: string, body: string, type: 'info' | 'success' | 'warning' | 'error' = 'info'): void {
  if (Notification.isSupported()) {
    const notification = new Notification({
      title,
      body,
      icon: getIconPath(),
      silent: false
    });
    
    notification.on('click', () => {
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      }
    });
    
    notification.show();
  }
}

// IPC handlers
function setupIpcHandlers(): void {
  // Handle notifications from renderer
  ipcMain.handle('show-notification', async (event, title: string, body: string, type?: string) => {
    showNotification(title, body, type as any);
  });
  
  // Handle app actions
  ipcMain.handle('app-action', async (event, action: string, data?: any) => {
    switch (action) {
      case 'quit':
        isQuitting = true;
        app.quit();
        break;
      case 'minimize':
        if (mainWindow) {
          mainWindow.minimize();
        }
        break;
      case 'hide':
        if (mainWindow) {
          mainWindow.hide();
        }
        break;
      case 'show':
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
        break;
      case 'toggle-fullscreen':
        if (mainWindow) {
          mainWindow.setFullScreen(!mainWindow.isFullScreen());
        }
        break;
    }
  });
  
  // Handle storage operations
  ipcMain.handle('store-get', async (event, key: string) => {
    return store.get(key);
  });
  
  ipcMain.handle('store-set', async (event, key: string, value: any) => {
    store.set(key, value);
  });
  
  ipcMain.handle('store-delete', async (event, key: string) => {
    store.delete(key);
  });
}

// Auto updater setup
function setupAutoUpdater(): void {
  if (isDevelopment) return;
  
  autoUpdater.checkForUpdatesAndNotify();
  
  autoUpdater.on('update-available', () => {
    dialog.showMessageBox(mainWindow!, {
      type: 'info',
      title: 'Update Available',
      message: 'A new version of EveBank is available. It will be downloaded in the background.',
      buttons: ['OK']
    });
  });
  
  autoUpdater.on('update-downloaded', () => {
    dialog.showMessageBox(mainWindow!, {
      type: 'info',
      title: 'Update Ready',
      message: 'Update downloaded. EveBank will restart to apply the update.',
      buttons: ['Restart Now', 'Later']
    }).then((result) => {
      if (result.response === 0) {
        autoUpdater.quitAndInstall();
      }
    });
  });
}

// App event handlers
app.whenReady().then(() => {
  createMainWindow();
  mainWindow = createMainWindow();
  createMenu();
  createTray();
  setupIpcHandlers();
  setupAutoUpdater();
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow();
    } else if (mainWindow) {
      mainWindow.show();
    }
  });
});

app.on('window-all-closed', () => {
  if (!isMac) {
    app.quit();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
});

// Handle certificate errors
app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
  if (isDevelopment) {
    // In development, ignore certificate errors
    event.preventDefault();
    callback(true);
  } else {
    // In production, use default behavior
    callback(false);
  }
});
