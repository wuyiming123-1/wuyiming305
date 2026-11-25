/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 * 语音识别页面逻辑：选择语音预览 -> POST /api/wym_asr -> 展示识别文字
 */

(function () {
  var WYM_API = '/api/wym_asr';

  var wymInput = document.getElementById('wym_asr_input');
  var wymFileName = document.getElementById('wym_asr_file_name');
  var wymBtn = document.getElementById('wym_asr_btn');
  var wymResult = document.getElementById('wym_asr_result');
  var wymPreviewWrap = document.getElementById('wym_asr_preview_wrap');
  var wymPlayer = document.getElementById('wym_asr_player');
  var wymAnswer = document.getElementById('wym_asr_answer');
  var wymAnswerText = document.getElementById('wym_asr_answer_text');

  /**
   * 设置结果提示
   */
  function wymSetResult(wymOk, wymText) {
    wymResult.textContent = wymText;
    wymResult.className = 'wym_asr_result ' + (wymOk ? 'wym_ok' : 'wym_bad');
  }

  // 选择语音：播放器预览并启用识别按钮
  wymInput.addEventListener('change', function () {
    if (wymInput.files.length === 0) return;
    var wymFile = wymInput.files[0];

    wymPlayer.src = URL.createObjectURL(wymFile);
    wymPreviewWrap.style.display = 'block';

    wymFileName.textContent = wymFile.name + '（' + (wymFile.size / 1024).toFixed(1) + ' KB）';
    wymBtn.disabled = false;
    wymSetResult(true, '');
  });

  // 开始识别
  wymBtn.addEventListener('click', function () {
    if (wymInput.files.length === 0) return;
    var wymFile = wymInput.files[0];
    var wymForm = new FormData();
    wymForm.append('audio', wymFile);

    wymBtn.disabled = true;
    wymAnswer.style.display = 'block';
    wymAnswerText.textContent = '正在上传并识别语音，请稍候…';
    wymSetResult(true, '');

    fetch(WYM_API, { method: 'POST', body: wymForm })
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('语音识别接口返回:', wymRes);
        if (wymRes.code === 0) {
          wymSetResult(true, '✔ 识别完成（' + wymRes.data.model + '）');
          wymAnswerText.textContent = wymRes.data.text;
        } else {
          console.error('语音识别失败:', wymRes.msg);
          wymSetResult(false, '✘ ' + wymRes.msg);
          wymAnswer.style.display = 'none';
        }
      })
      .catch(function (err) {
        console.error('语音识别请求失败:', err);
        wymSetResult(false, '✘ 请求失败：无法连接后端服务（端口 8305）');
        wymAnswer.style.display = 'none';
      })
      .then(function () {
        wymBtn.disabled = false;
      });
  });
})();
