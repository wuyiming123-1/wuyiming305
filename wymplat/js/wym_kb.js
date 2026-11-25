/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 * 知识库管理页逻辑：上传 / 列表 / 删除 / RAG 问答
 */

(function () {
  var WYM_API_UPLOAD = '/api/wym_kb_upload';
  var WYM_API_LIST = '/api/wym_kb_list';
  var WYM_API_ASK = '/api/wym_kb_ask';

  var wymFileInput = document.getElementById('wym_kb_file_input');
  var wymFileName = document.getElementById('wym_kb_file_name');
  var wymUploadBtn = document.getElementById('wym_kb_upload_btn');
  var wymUploadResult = document.getElementById('wym_kb_upload_result');
  var wymTbody = document.getElementById('wym_kb_file_tbody');
  var wymAskInput = document.getElementById('wym_kb_ask_input');
  var wymAskBtn = document.getElementById('wym_kb_ask_btn');
  var wymAnswer = document.getElementById('wym_kb_answer');
  var wymAnswerText = document.getElementById('wym_kb_answer_text');
  var wymSources = document.getElementById('wym_kb_sources');

  /**
   * HTML 转义
   */
  function wymEscapeHtml(wymText) {
    var wymDiv = document.createElement('div');
    wymDiv.textContent = wymText;
    return wymDiv.innerHTML;
  }

  /**
   * 设置上传结果提示
   */
  function wymSetResult(wymOk, wymText) {
    wymUploadResult.textContent = wymText;
    wymUploadResult.className = 'wym_kb_result ' + (wymOk ? 'wym_ok' : 'wym_bad');
  }

  /* ================= 文件上传 ================= */
  wymFileInput.addEventListener('change', function () {
    if (wymFileInput.files.length > 0) {
      wymFileName.textContent = wymFileInput.files[0].name;
      wymUploadBtn.disabled = false;
      wymSetResult(true, '');
    } else {
      wymFileName.textContent = '未选择文件';
      wymUploadBtn.disabled = true;
    }
  });

  wymUploadBtn.addEventListener('click', function () {
    if (wymFileInput.files.length === 0) return;
    var wymFile = wymFileInput.files[0];
    var wymForm = new FormData();
    wymForm.append('file', wymFile);

    wymUploadBtn.disabled = true;
    wymSetResult(true, '上传解析中，请稍候（需调用 AI 向量化，约需数秒）…');

    fetch(WYM_API_UPLOAD, { method: 'POST', body: wymForm })
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('上传接口返回:', wymRes);
        if (wymRes.code === 0) {
          wymSetResult(true, '✔ ' + wymRes.msg + '：' + wymRes.data.filename +
            '（' + wymRes.data.charCount + ' 字符 / ' + wymRes.data.chunkCount + ' 个分块）');
        } else {
          wymSetResult(false, '✘ ' + wymRes.msg);
        }
      })
      .catch(function (err) {
        console.error('上传请求失败:', err);
        wymSetResult(false, '✘ 请求失败：无法连接后端服务（端口 8305）');
      })
      .then(function () {
        wymFileInput.value = '';
        wymFileName.textContent = '未选择文件';
        wymUploadBtn.disabled = true;
        wymLoadList();
      });
  });

  /* ================= 文件列表 ================= */
  function wymLoadList() {
    fetch(WYM_API_LIST)
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('知识库列表接口返回:', wymRes);
        if (wymRes.code !== 0) {
          wymTbody.innerHTML = '<tr><td colspan="7" class="wym_kb_loading">加载失败：' +
            wymEscapeHtml(wymRes.msg) + '</td></tr>';
          return;
        }
        if (wymRes.data.list.length === 0) {
          wymTbody.innerHTML = '<tr><td colspan="7" class="wym_kb_loading">知识库为空，请先上传文件</td></tr>';
          return;
        }
        var wymHtml = '';
        wymRes.data.list.forEach(function (f) {
          var wymSize = (f.wym_filesize / 1024).toFixed(1) + ' KB';
          wymHtml += '<tr>' +
            '<td>' + wymEscapeHtml(f.wym_filename) + '</td>' +
            '<td>' + wymEscapeHtml(f.wym_filetype) + '</td>' +
            '<td>' + wymSize + '</td>' +
            '<td>' + f.wym_char_count + '</td>' +
            '<td>' + f.wym_chunk_count + '</td>' +
            '<td>' + wymEscapeHtml(f.wym_create_time) + '</td>' +
            '<td><button class="wym_kb_del_btn" data-id="' + f.wym_id + '">删除</button></td>' +
            '</tr>';
        });
        wymTbody.innerHTML = wymHtml;
      })
      .catch(function (err) {
        console.error('知识库列表请求失败:', err);
        wymTbody.innerHTML = '<tr><td colspan="7" class="wym_kb_loading">无法连接后端服务（端口 8305）</td></tr>';
      });
  }

  // 删除按钮（事件委托）
  wymTbody.addEventListener('click', function (e) {
    var wymBtn = e.target.closest('.wym_kb_del_btn');
    if (!wymBtn) return;
    var wymId = wymBtn.getAttribute('data-id');
    if (!window.confirm('确定删除该知识库文件及其全部分块吗？')) return;

    fetch(WYM_API_LIST.replace('wym_kb_list', 'wym_kb_delete/') + wymId, { method: 'DELETE' })
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('删除接口返回:', wymRes);
        if (wymRes.code !== 0) {
          window.alert('删除失败：' + wymRes.msg);
        }
        wymLoadList();
      })
      .catch(function (err) {
        console.error('删除请求失败:', err);
        window.alert('请求失败：无法连接后端服务');
      });
  });

  /* ================= 知识库问答 ================= */
  function wymAsk() {
    var wymQuestion = wymAskInput.value.trim();
    if (!wymQuestion) {
      console.error('提问失败：问题为空');
      return;
    }

    wymAskBtn.disabled = true;
    wymAnswer.style.display = 'block';
    wymAnswerText.textContent = '正在检索知识库并调用大模型，请稍候…';
    wymSources.innerHTML = '';

    fetch(WYM_API_ASK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: wymQuestion })
    })
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('知识库问答接口返回:', wymRes);
        if (wymRes.code === 0) {
          wymAnswerText.textContent = '答：' + wymRes.data.answer;
          var wymHtml = '<p class="wym_kb_sources_title">引用来源（向量检索 top3）</p>';
          wymRes.data.sources.forEach(function (s, i) {
            wymHtml += '<div class="wym_kb_source_item">[' + (i + 1) + '] ' +
              '<b>' + wymEscapeHtml(s.filename) + '</b> · 分块#' + s.chunkIndex +
              ' · <span class="wym_kb_source_score">相似度 ' + s.score + '</span><br>' +
              wymEscapeHtml(s.snippet) + '…</div>';
          });
          wymSources.innerHTML = wymHtml;
        } else {
          wymAnswerText.textContent = '✘ ' + wymRes.msg;
        }
      })
      .catch(function (err) {
        console.error('知识库问答请求失败:', err);
        wymAnswer.style.display = 'block';
        wymAnswerText.textContent = '✘ 请求失败：无法连接后端服务（端口 8305）';
      })
      .then(function () {
        wymAskBtn.disabled = false;
      });
  }

  wymAskBtn.addEventListener('click', wymAsk);
  wymAskInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') wymAsk();
  });

  wymLoadList();
})();
