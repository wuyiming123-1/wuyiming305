/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 * 运行环境提示：非本地（如 GitHub Pages 静态演示）时显示提示条，
 * 说明后端与数据库未连接，避免访客误以为功能故障
 */

(function () {
  var wymHost = location.hostname;
  if (wymHost === 'localhost' || wymHost === '127.0.0.1' || wymHost === '') return;

  var wymBar = document.createElement('div');
  wymBar.className = 'wym_env_hint';
  wymBar.innerHTML =
    '🌐 当前为静态演示环境：后端服务与数据库未连接，涉及数据交互的功能（新闻/图库/客服/知识库/图像与语音识别）' +
    '需在本地启动后端后体验；页面浏览与「LLM 实践测试展示」可正常查看。';
  document.body.appendChild(wymBar);
})();
