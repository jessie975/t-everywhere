const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const YoudaoTranslator = require('./services/youdao');

let mainWindow = null;
let isWindowVisible = false;
let translator = null;

// 加载配置
function loadConfig() {
  try {
    const configPath = path.join(__dirname, '..', 'config.json');
    const configData = fs.readFileSync(configPath, 'utf8');
    return JSON.parse(configData);
  } catch (error) {
    console.error('加载配置文件失败:', error);
    return null;
  }
}

// 初始化翻译器
function initTranslator() {
  const config = loadConfig();
  if (config && config.translation.provider === 'youdao') {
    const { appKey, appSecret } = config.translation.youdao;
    translator = new YoudaoTranslator(appKey, appSecret);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 600,
    height: 80,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // 窗口居中显示
  const { screen } = require('electron');
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;
  const windowBounds = mainWindow.getBounds();
  const x = Math.round((width - windowBounds.width) / 2);
  const y = Math.round(height * 0.3); // 距离顶部 30% 的位置
  mainWindow.setPosition(x, y);

  // 开发时打开开发者工具
  // mainWindow.webContents.openDevTools();
}

function toggleWindow() {
  if (!mainWindow) {
    createWindow();
  }

  if (isWindowVisible) {
    mainWindow.hide();
    isWindowVisible = false;
  } else {
    mainWindow.show();
    mainWindow.focus();
    isWindowVisible = true;
  }
}

app.whenReady().then(() => {
  initTranslator();
  createWindow();

  // 注册全局快捷键 Command+Shift+T (macOS) 或 Ctrl+Shift+T (Windows/Linux)
  const shortcut = process.platform === 'darwin' ? 'Command+Shift+T' : 'Ctrl+Shift+T';
  const ret = globalShortcut.register(shortcut, toggleWindow);

  if (!ret) {
    console.log('快捷键注册失败');
  }

  console.log(`全局快捷键已注册: ${shortcut}`);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// 处理翻译请求
ipcMain.handle('translate', async (event, text, sourceLang, targetLang) => {
  if (!translator) {
    return {
      success: false,
      error: '翻译服务未初始化，请检查配置文件'
    };
  }

  try {
    // 有道翻译语言代码映射
    const langMap = {
      'zh': 'zh-CHS',
      'en': 'en'
    };

    const from = langMap[sourceLang] || sourceLang;
    const to = langMap[targetLang] || targetLang;

    const result = await translator.translate(text, from, to);
    return result;
  } catch (error) {
    console.error('翻译失败:', error);
    return {
      success: false,
      error: error.message || '翻译失败'
    };
  }
});

// 处理窗口大小调整
ipcMain.handle('resize-window', async (event, height) => {
  if (mainWindow) {
    const currentBounds = mainWindow.getBounds();
    mainWindow.setSize(currentBounds.width, height, true);
  }
});
