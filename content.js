// content.js - 注入小红书页面的脚本

(function() {
  'use strict';

  // 提取笔记数据
  function extractNote() {
    try {
      const data = {
        url: location.href,
        title: '',
        content: '',
        images: [],
        author: '',
        likes: '',
        tags: []
      };

      // 标题
      const titleEl = document.querySelector('#detail-title, .title, [class*="title"]');
      if (titleEl) data.title = titleEl.innerText.trim();

      // 正文
      const contentEl = document.querySelector('#detail-desc, .desc, [class*="desc"], [class*="content"]');
      if (contentEl) data.content = contentEl.innerText.trim();

      // 图片
      const imgEls = document.querySelectorAll('.swiper-slide img, [class*="slide"] img, .note-slider img');
      imgEls.forEach(img => {
        const src = img.src || img.dataset.src;
        if (src && !src.includes('avatar') && !data.images.includes(src)) {
          data.images.push(src);
        }
      });

      // 作者
      const authorEl = document.querySelector('[class*="author"] [class*="name"], .author-name');
      if (authorEl) data.author = authorEl.innerText.trim();

      // 点赞数
      const likeEl = document.querySelector('[class*="like"] [class*="count"], .like-count');
      if (likeEl) data.likes = likeEl.innerText.trim();

      // 话题标签
      const tagEls = document.querySelectorAll('[class*="tag"], a[href*="search"]');
      tagEls.forEach(tag => {
        const text = tag.innerText.trim();
        if (text.startsWith('#')) data.tags.push(text);
      });

      return data;
    } catch (e) {
      console.error('[小红书助手] 提取失败:', e);
      return null;
    }
  }

  // 悬浮工具栏
  function createToolbar() {
    if (document.getElementById('xhs-helper-toolbar')) return;

    const toolbar = document.createElement('div');
    toolbar.id = 'xhs-helper-toolbar';
    toolbar.innerHTML = `
      <div class="xhs-toolbar-inner">
        <span class="xhs-logo">📕</span>
        <button class="xhs-btn" id="xhs-btn-copy">复制</button>
        <button class="xhs-btn" id="xhs-btn-save">收藏</button>
        <button class="xhs-btn xhs-btn-close" id="xhs-btn-close">×</button>
      </div>
    `;
    document.body.appendChild(toolbar);

    document.getElementById('xhs-btn-copy').addEventListener('click', () => {
      const data = extractNote();
      if (data) {
        navigator.clipboard.writeText(`${data.title}\n\n${data.content}`).then(() => {
          showToast('✅ 已复制！');
        });
      }
    });

    document.getElementById('xhs-btn-save').addEventListener('click', () => {
      const data = extractNote();
      if (data) {
        chrome.runtime.sendMessage({ action: 'saveNote', data }, (response) => {
          showToast(`⭐ 已收藏！共 ${response?.count || 0} 篇`);
        });
      }
    });

    document.getElementById('xhs-btn-close').addEventListener('click', () => {
      toolbar.remove();
    });
  }

  // Toast 提示
  function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'xhs-toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  // 监听来自 popup 的消息
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'extractNote') {
      const data = extractNote();
      sendResponse({ success: !!data, data });
    }

    if (message.action === 'copyText') {
      const data = extractNote();
      if (data) {
        sendResponse({ success: true, data: `${data.title}\n\n${data.content}` });
      } else {
        sendResponse({ success: false });
      }
    }

    if (message.action === 'copyImages') {
      const data = extractNote();
      if (data && data.images.length > 0) {
        sendResponse({ success: true, data: data.images });
      } else {
        sendResponse({ success: false });
      }
    }

    return true;
  });

  // 页面加载后初始化
  chrome.storage.local.get(['toolbar'], (result) => {
    if (result.toolbar !== false) {
      // 延迟加载，等页面渲染完成
      setTimeout(createToolbar, 1500);
    }
  });

})();
