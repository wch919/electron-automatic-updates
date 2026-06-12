// 更新信息类型定义
export interface UpdateInfo {
  version: string;
  releaseDate?: string;
  releaseNotes?: string;
  files?: Array<{
    url: string;
    size: number;
    sha512: string;
  }>;
}

export interface DownloadProgress {
  percent: number;
  bytesPerSecond: number;
  total: number;
  transferred: number;
}

export type UpdateStatus = 
  | { type: 'checking'; message: string }
  | { type: 'available'; message: string; version: string }
  | { type: 'downloading'; message: string; progress?: DownloadProgress }
  | { type: 'downloaded'; message: string; version: string }
  | { type: 'error'; message: string }
  | { type: 'not-available'; message: string };

// IPC通道定义
export interface ElectronAPI {
  onUpdateStatus: (callback: (status: string) => void) => void;
  onUpdateAvailable: (callback: (info: UpdateInfo) => void) => void;
  onUpdateProgress: (callback: (progress: DownloadProgress) => void) => void;
  onUpdateDownloaded: (callback: (info: UpdateInfo) => void) => void;
  onUpdateError: (callback: (error: string) => void) => void;
  startDownload: () => Promise<void>;
  quitAndInstall: () => Promise<void>;
  checkForUpdates: () => Promise<void>;
  getAppVersion: () => Promise<string>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}