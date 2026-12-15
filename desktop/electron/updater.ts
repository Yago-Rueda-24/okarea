/// <reference types="vite/client" />
import { app, BrowserWindow, ipcMain } from 'electron'
import electronUpdater from 'electron-updater'

const { autoUpdater } = electronUpdater

const CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000

// Versión ya descargada y pendiente de instalar
let pendingVersion: string | null = null

export function setupUpdater() {
  // Se registran siempre para que el renderer pueda llamarlos también en desarrollo
  ipcMain.handle('updater:get-pending', () => pendingVersion)
  ipcMain.handle('updater:install', () => {
    // Instalación silenciosa y reapertura de la app
    if (pendingVersion) autoUpdater.quitAndInstall(true, true)
  })

  if (!app.isPackaged) return

  // El servidor solo entrega las actualizaciones con la clave de administrador
  autoUpdater.requestHeaders = {
    'x-api-key': import.meta.env.VITE_ADMIN_API_KEY || 'okarea_secret_admin_key_2026',
  }
  autoUpdater.disableDifferentialDownload = true

  autoUpdater.on('update-downloaded', ({ version }) => {
    pendingVersion = version
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send('updater:downloaded', version)
    }
  })
  autoUpdater.on('error', (error) => console.error('Error al actualizar:', error))

  const check = () => {
    // El error ya se registra en el evento 'error'
    autoUpdater.checkForUpdates().catch(() => {})
  }
  check()
  setInterval(check, CHECK_INTERVAL_MS)
}
