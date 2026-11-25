/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 * 图像识别页面逻辑：选择图片预览 -> POST /api/wym_vision -> 展示 AI 描述
 */

(function () {
  var WYM_API = '/api/wym_vision';

  var wymInput = document.getElementById('wym_vision_input');
  var wymFileName = document.getElementById('wym_vision_file_name');
  var wymBtn = document.getElementById('wym_vision_btn');
  var wymResult = document.getElementById('wym_vision_result');
  var wymPreviewWrap = document.getElementById('wym_vision_preview_wrap');
  var wymPreview = document.getElementById('wym_vision_preview');
  var wymAnswer = document.getElementById('wym_vision_answer');
  var wymAnswerText = document.getElementById('wym_vision_answer_text');

  /**
   * 设置结果提示
   */
  function wymSetResult(wymOk, wymText) {
    wymResult.textContent = wymText;
    wymResult.className = 'wym_vision_result ' + (wymOk ? 'wym_ok' : 'wym_bad');
  }

  // 选择图片：预览并启用识别按钮
  wymInput.addEventListener('change', function () {
    if (wymInput.files.length === 0) return;
    var wymFile = wymInput.files[0];

    // 本地预览
    var wymReader = new FileReader();
    wymReader.onload = function (e) {
      wymPreview.src = e.target.result;
      wymPreviewWrap.style.display = 'block';
    };
    wymReader.readAsDataURL(wymFile);

    wymFileName.textContent = wymFile.name + '（' + (wymFile.size / 1024).toFixed(1) + ' KB）';
    wymBtn.disabled = false;
    wymSetResult(true, '');
  });

  // 开始识别
  wymBtn.addEventListener('click', function () {
    if (wymInput.files.length === 0) return;
    var wymFile = wymInput.files[0];
    var wymForm = new FormData();
    wymForm.append('image', wymFile);

    wymBtn.disabled = true;
    wymAnswer.style.display = 'block';
    wymAnswerText.textContent = '正在上传并识别图片，请稍候…';
    wymSetResult(true, '');

    fetch(WYM_API, { method: 'POST', body: wymForm })
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('图像识别接口返回:', wymRes);
        if (wymRes.code === 0) {
          wymSetResult(true, '✔ 识别完成（' + wymRes.data.model + '）');
          wymAnswerText.textContent = wymRes.data.description;
        } else {
          console.error('图像识别失败:', wymRes.msg);
          wymSetResult(false, '✘ ' + wymRes.msg);
          wymAnswer.style.display = 'none';
        }
      })
      .catch(function (err) {
        console.error('图像识别请求失败:', err);
        wymSetResult(false, '✘ 请求失败：无法连接后端服务（端口 8305）');
        wymAnswer.style.display = 'none';
      })
      .then(function () {
        wymBtn.disabled = false;
      });
  });
})();
