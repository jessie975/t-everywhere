const { app, BrowserWindow, globalShortcut, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const YoudaoTranslator = require('./services/youdao');

let mainWindow = null;
let configWindow = null;
let tray = null;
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

// 保存配置
function saveConfig(config) {
  try {
    const configPath = path.join(__dirname, '..', 'config.json');
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('保存配置文件失败:', error);
    return false;
  }
}

// 初始化翻译器
function initTranslator() {
  const config = loadConfig();
  if (config && config.translation && config.translation.provider === 'youdao') {
    const { appKey, appSecret } = config.translation.youdao;
    translator = new YoudaoTranslator(appKey, appSecret);
  }
}

// 注册全局快捷键
function registerShortcut() {
  // 先注销所有快捷键
  globalShortcut.unregisterAll();

  // 使用固定的默认快捷键
  const shortcut = process.platform === 'darwin' ? 'Command+Shift+T' : 'Ctrl+Shift+T';

  const ret = globalShortcut.register(shortcut, toggleWindow);

  if (!ret) {
    console.log('快捷键注册失败:', shortcut);
  } else {
    console.log(`全局快捷键已注册: ${shortcut}`);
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
    hasShadow: false,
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

  // 失焦时自动隐藏
  mainWindow.on('blur', () => {
    if (isWindowVisible) {
      mainWindow.hide();
      isWindowVisible = false;
    }
  });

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
    // 确保窗口在所有应用上方显示，但不遮挡输入法
    mainWindow.setAlwaysOnTop(true, 'floating');
    mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    mainWindow.show();
    mainWindow.focus();
    isWindowVisible = true;
  }
}

// 创建配置窗口
function createConfigWindow() {
  if (configWindow) {
    configWindow.focus();
    return;
  }

  configWindow = new BrowserWindow({
    width: 600,
    height: 700,
    title: 'T-Everywhere 配置',
    resizable: false,
    minimizable: false,
    maximizable: false,
    closable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  configWindow.loadFile(path.join(__dirname, 'renderer', 'config.html'));

  configWindow.on('closed', () => {
    configWindow = null;
  });
}

// 创建托盘图标
function createTray() {
  try {
    const iconPath = path.join(__dirname, '..', 'assets', 'icon.png');

    const TRAY_ICON_SIZE = 16;
    let icon = nativeImage.createFromPath(iconPath).resize({ width: TRAY_ICON_SIZE, height: TRAY_ICON_SIZE });

    // 设置为 Template 图标，适配深色/浅色模式
    icon.setTemplateImage(true);

    tray = new Tray(icon);
    tray.setToolTip('T-Everywhere 全局翻译');

    const contextMenu = Menu.buildFromTemplate([
      {
        label: '配置',
        click: createConfigWindow
      },
      {
        type: 'separator'
      },
      {
        label: '退出',
        click: () => {
          app.quit();
        }
      }
    ]);

    tray.setContextMenu(contextMenu);
  } catch (error) {
    console.error('创建托盘图标失败:', error);
  }
}

app.whenReady().then(() => {
  initTranslator();
  createWindow();
  createTray();
  registerShortcut();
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

// 处理窗口大小调整（带平滑动画）
ipcMain.handle('resize-window', async (event, height) => {
  if (mainWindow) {
    const currentBounds = mainWindow.getBounds();
    const targetHeight = Math.min(height, 500); // 限制最大高度

    // 使用 animate 参数实现平滑过渡
    mainWindow.setSize(currentBounds.width, targetHeight, true);
  }
});

// 获取配置
ipcMain.handle('get-config', async () => {
  const config = loadConfig();
  return config || {
    translation: {
      provider: 'youdao',
      youdao: {
        appKey: '',
        appSecret: ''
      }
    }
  };
});

// 保存配置
ipcMain.handle('save-config', async (event, config) => {
  const success = saveConfig(config);
  if (success) {
    // 重新初始化翻译器
    initTranslator();

    // 通知主窗口配置已更新
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('config-updated');
    }
  }
  return { success };
});
