// background.js - Service Worker 后台脚本

// 安装时初始化
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set({
      'auto-extract': true,
      'toolbar': true,
      'watermark': false,
      'dark': false,
      savedNotes: []
    });
    console.log('[小红书助手] 安装完成！');
  }
});

// 监听来自 content script 的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'saveNote') {
    chrome.storage.local.get(['savedNotes'], (result) => {
      const notes = result.savedNotes || [];
      notes.unshift({ ...message.data, savedAt: Date.now() });
      chrome.storage.local.set({ savedNotes: notes }, () => {
        sendResponse({ success: true, count: notes.length });
      });
    });
    return true; // 保持消息通道开放
  }

  if (message.action === 'notify') {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: '小红书助手',
      message: message.text || '操作完成'
    });
    sendResponse({ success: true });
  }
});

// 右键菜单
chrome.contextMenus.create({
  id: 'xhs-save',
  title: '📕 收藏到小红书助手',
  contexts: ['selection', 'image']
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'xhs-save') {
    chrome.tabs.sendMessage(tab.id, {
      action: 'saveSelection',
      data: {
        text: info.selectionText,
        imageUrl: info.srcUrl,
        pageUrl: tab.url,
        pageTitle: tab.title
      }
    });
  }
});
