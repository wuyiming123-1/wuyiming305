/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 * 在线客服页面逻辑：发送消息 -> /api/wym_chat_send -> 渲染 AI 回复
 */

(function () {
  var WYM_API_SEND = '/api/wym_chat_send';
  var WYM_API_HISTORY = '/api/wym_chat_history';

  // 会话 ID：每次进入页面生成新会话，便于区分不同对话
  var WYM_SESSION_ID = 'wym_' + Date.now() + '_' +
    Math.random().toString(36).slice(2, 8);

  var wymApiLink = document.getElementById('wym_api_link');
  var wymModelName = document.getElementById('wym_model_name');
  var wymProviderSelect = document.getElementById('wym_provider_select');
  var wymChatBody = document.getElementById('wym_chat_body');
  var wymInput = document.getElementById('wym_chat_input');
  var wymSendBtn = document.getElementById('wym_chat_send_btn');
  var wymStatus = document.getElementById('wym_chat_status');

  /**
   * HTML 转义，防止消息内容破坏页面结构
   * @param {string} wymText 原始文本
   * @returns {string} 转义后的文本
   */
  function wymEscapeHtml(wymText) {
    var wymDiv = document.createElement('div');
    wymDiv.textContent = wymText;
    return wymDiv.innerHTML;
  }

  /**
   * 滚动到消息列表底部
   */
  function wymScrollBottom() {
    wymChatBody.scrollTop = wymChatBody.scrollHeight;
  }

  /**
   * 渲染一条消息气泡
   * @param {string} wymRole 角色 user/assistant/error
   * @param {string} wymText 消息文本
   * @returns {HTMLElement} 消息行元素
   */
  function wymAppendMsg(wymRole, wymText) {
    var wymRow = document.createElement('div');
    var wymIsBot = wymRole !== 'user';
    wymRow.className = 'wym_msg_row ' +
      (wymRole === 'user' ? 'wym_msg_user' : 'wym_msg_bot') +
      (wymRole === 'error' ? ' wym_msg_error' : '');
    wymRow.innerHTML =
      '<div class="wym_msg_avatar">' + (wymIsBot ? '🤖' : '🙋') + '</div>' +
      '<div class="wym_msg_bubble">' + wymEscapeHtml(wymText) + '</div>';
    wymChatBody.appendChild(wymRow);
    wymScrollBottom();
    return wymRow;
  }

  /**
   * 显示"对方正在输入"占位气泡，返回该元素（可移除）
   * @returns {HTMLElement} 输入中气泡元素
   */
  function wymShowTyping() {
    var wymRow = document.createElement('div');
    wymRow.className = 'wym_msg_row wym_msg_bot wym_msg_typing';
    wymRow.innerHTML =
      '<div class="wym_msg_avatar">🤖</div>' +
      '<div class="wym_msg_bubble">小美正在思考…</div>';
    wymChatBody.appendChild(wymRow);
    wymScrollBottom();
    return wymRow;
  }

  /**
   * 发送消息到后端并渲染 AI 回复
   */
  function wymSend() {
    var wymText = wymInput.value.trim();
    if (!wymText) {
      console.error('发送失败：消息内容为空');
      return;
    }

    // 渲染用户消息并清空输入框
    wymAppendMsg('user', wymText);
    wymInput.value = '';
    wymSendBtn.disabled = true;
    wymInput.disabled = true;
    wymStatus.textContent = '对方正在输入…';

    var wymTypingRow = wymShowTyping();

    fetch(WYM_API_SEND, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: WYM_SESSION_ID,
        message: wymText,
        provider: wymProviderSelect.value
      })
    })
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('客服接口返回:', wymRes);

        // 移除输入中气泡
        if (wymTypingRow && wymTypingRow.parentNode) {
          wymChatBody.removeChild(wymTypingRow);
        }

        if (wymRes.code === 0) {
          wymModelName.textContent = wymRes.data.model + '（' + wymRes.data.provider + '）';
          wymAppendMsg('assistant', wymRes.data.reply);
        } else {
          console.error('客服回复失败:', wymRes.msg);
          wymAppendMsg('error', '客服暂时无法回复：' + wymRes.msg);
        }
      })
      .catch(function (err) {
        console.error('客服请求失败:', err);
        if (wymTypingRow && wymTypingRow.parentNode) {
          wymChatBody.removeChild(wymTypingRow);
        }
        wymAppendMsg('error', '请求失败：无法连接后端服务，请确认服务已启动（端口 8305）');
      })
      .then(function () {
        wymSendBtn.disabled = false;
        wymInput.disabled = false;
        wymStatus.textContent = '在线';
        wymInput.focus();
      });
  }

  /**
   * 拉取当前会话历史（新会话通常为空，用于展示接口能力）
   */
  function wymLoadHistory() {
    fetch(WYM_API_HISTORY + '?sessionId=' + encodeURIComponent(WYM_SESSION_ID) + '&limit=20')
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('客服历史接口返回:', wymRes);
        // 新会话无历史，仅欢迎语；若后端有历史则回显
        if (wymRes.code === 0 && wymRes.data.list.length > 0) {
          wymRes.data.list.forEach(function (wymItem) {
            wymAppendMsg(wymItem.wym_role, wymItem.wym_content);
          });
        } else {
          wymAppendMsg('assistant', '您好，我是中华美食在线客服小美 🤖 很高兴为您服务！您可以问我：营业时间、招牌菜、配送范围等问题。');
        }
      })
      .catch(function (err) {
        console.error('客服历史加载失败:', err);
        wymAppendMsg('assistant', '您好，我是中华美食在线客服小美 🤖 很高兴为您服务！');
      });
  }

  /**
   * 加载服务商下拉框（含各服务商模型名）
   */
  function wymLoadProviders() {
    fetch('/api/wym_chat_providers')
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('服务商列表接口返回:', wymRes);
        if (wymRes.code === 0 && wymRes.data.list.length > 0) {
          wymProviderSelect.innerHTML = '';
          wymRes.data.list.forEach(function (p) {
            var opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = p.label + '（' + p.model + '）';
            wymProviderSelect.appendChild(opt);
          });
        }
        wymModelName.textContent = wymProviderSelect.options[wymProviderSelect.selectedIndex].textContent;
      })
      .catch(function (err) {
        console.error('服务商列表加载失败:', err);
      });
  }

  wymApiLink.textContent = 'http://localhost:8305' + WYM_API_SEND;
  wymProviderSelect.addEventListener('change', function () {
    wymModelName.textContent = wymProviderSelect.options[wymProviderSelect.selectedIndex].textContent;
    console.log('已切换大模型服务商:', wymProviderSelect.value);
  });
  wymSendBtn.addEventListener('click', wymSend);
  wymInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') wymSend();
  });

  wymLoadProviders();
  wymLoadHistory();
})();
