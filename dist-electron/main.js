//#region \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
//#endregion
let electron = require("electron");
let electron_updater = require("electron-updater");
let path = require("path");
path = __toESM(path);
let url = require("url");
//#region electron/main.ts
var __dirname$1 = path.default.dirname((0, url.fileURLToPath)(require("url").pathToFileURL(__filename).href));
var log = (message) => {
	console.log(`[${(/* @__PURE__ */ new Date()).toISOString()}] ${message}`);
};
var mainWindow = null;
function createWindow() {
	mainWindow = new electron.BrowserWindow({
		width: 1200,
		height: 800,
		webPreferences: {
			nodeIntegration: false,
			contextIsolation: true,
			preload: path.default.join(__dirname$1, "preload.js")
		}
	});
	const isDev = !electron.app.isPackaged;
	if (isDev) {
		mainWindow.loadURL("http://localhost:5173");
		mainWindow.webContents.openDevTools();
	} else mainWindow.loadFile(path.default.join(__dirname$1, "../dist/index.html"));
	mainWindow.on("closed", () => {
		mainWindow = null;
	});
	if (!isDev) setupAutoUpdater();
}
function setupAutoUpdater() {
	electron_updater.autoUpdater.setFeedURL({
		provider: "github",
		owner: "wch919",
		repo: "electron-automatic-updates",
		private: false
	});
	setTimeout(() => {
		log("检查更新...");
		electron_updater.autoUpdater.checkForUpdates();
	}, 3e3);
	setInterval(() => {
		log("定时检查更新...");
		electron_updater.autoUpdater.checkForUpdates();
	}, 3600 * 1e3);
	electron_updater.autoUpdater.on("checking-for-update", () => {
		log("正在检查更新...");
		mainWindow?.webContents.send("update-status", "正在检查更新...");
	});
	electron_updater.autoUpdater.on("update-available", (info) => {
		log("发现新版本:", info.version);
		mainWindow?.webContents.send("update-available", info);
	});
	electron_updater.autoUpdater.on("update-not-available", () => {
		log("当前已是最新版本");
		mainWindow?.webContents.send("update-status", "当前已是最新版本");
	});
	electron_updater.autoUpdater.on("error", (err) => {
		log("更新错误:", err.message);
		mainWindow?.webContents.send("update-error", err.message);
	});
	electron_updater.autoUpdater.on("download-progress", (progress) => {
		log(`下载进度: ${progress.percent.toFixed(2)}%`);
		mainWindow?.webContents.send("update-progress", progress);
	});
	electron_updater.autoUpdater.on("update-downloaded", (info) => {
		log("更新下载完成:", info.version);
		mainWindow?.webContents.send("update-downloaded", info);
	});
}
electron.ipcMain.handle("start-download", () => {
	log("开始下载更新");
	electron_updater.autoUpdater.downloadUpdate();
});
electron.ipcMain.handle("quit-and-install", () => {
	log("退出并安装更新");
	electron_updater.autoUpdater.quitAndInstall();
});
electron.ipcMain.handle("check-for-updates", () => {
	log("手动检查更新");
	electron_updater.autoUpdater.checkForUpdates();
});
electron.ipcMain.handle("get-app-version", () => {
	return electron.app.getVersion();
});
electron.app.whenReady().then(() => {
	createWindow();
});
electron.app.on("window-all-closed", () => {
	if (process.platform !== "darwin") electron.app.quit();
});
//#endregion
