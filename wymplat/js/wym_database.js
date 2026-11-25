/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-20 | 大模型：GLM-5.3
 * 数据库连接测试页逻辑：提交表单 -> 调用 /api/wym_db_connect -> 展示结果
 */

(function () {
  var wymUserInput = document.getElementById('wym_db_user');
  var wymPwdInput = document.getElementById('wym_db_pwd');
  var wymBtn = document.getElementById('wym_db_btn');
  var wymResultArea = document.getElementById('wym_result_area');
  var wymResultMsg = document.getElementById('wym_result_msg');
  var wymResultDetail = document.getElementById('wym_result_detail');

  /**
   * 展示连接结果
   * @param {boolean} wymOk 是否成功
   * @param {string} wymText 提示文本
   * @param {string} wymHtml 详情 HTML
   */
  function wymShowResult(wymOk, wymText, wymHtml) {
    wymResultArea.style.display = 'block';
    wymResultArea.className = 'wym_result_area ' +
      (wymOk ? 'wym_result_success' : 'wym_result_error');
    wymResultMsg.textContent = wymText;
    wymResultDetail.innerHTML = wymHtml || '';
  }

  /**
   * 提交连接测试
   */
  function wymTestConnect() {
    var wymUser = wymUserInput.value.trim();
    var wymPwd = wymPwdInput.value;

    // 前端简单校验
    if (!wymUser || !wymPwd) {
      wymShowResult(false, '请输入用户名和密码', '');
      console.error('表单校验失败：用户名或密码为空');
      return;
    }

    wymBtn.disabled = true;
    wymBtn.textContent = '连接中...';

    // 调用后端接口测试连接
    fetch('/api/wym_db_connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: wymUser, password: wymPwd })
    })
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('数据库连接测试返回:', wymRes);

        if (wymRes.code === 0) {
          var wymHtml =
            '用户名：' + wymRes.data.username + '<br>' +
            '服务器版本：MySQL ' + wymRes.data.version + '<br>' +
            '数据库列表：' + wymRes.data.databases.join('、');
          wymShowResult(true, '✔ ' + wymRes.msg, wymHtml);
        } else {
          wymShowResult(false, '✘ ' + wymRes.msg, '');
        }
      })
      .catch(function (err) {
        console.error('请求失败:', err);
        wymShowResult(false, '✘ 请求失败：无法连接到后端服务', String(err));
      })
      .then(function () {
        wymBtn.disabled = false;
        wymBtn.textContent = '测试连接';
      });
  }

  wymBtn.addEventListener('click', wymTestConnect);

  // 回车快捷提交
  wymPwdInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') wymTestConnect();
  });
})();
