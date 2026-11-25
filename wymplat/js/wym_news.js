/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-20 | 大模型：GLM-5.3
 * 体育新闻列表页逻辑：请求 /api/wym_news_list 并渲染列表
 */

(function () {
  var WYM_API_PATH = '/api/wym_news_list';
  var wymApiLink = document.getElementById('wym_api_link');
  var wymApiTotal = document.getElementById('wym_api_total');
  var wymLoading = document.getElementById('wym_loading');
  var wymNewsList = document.getElementById('wym_news_list');

  /**
   * HTML 转义，防止数据内容破坏页面结构
   * @param {string} wymText 原始文本
   * @returns {string} 转义后的文本
   */
  function wymEscapeHtml(wymText) {
    var wymDiv = document.createElement('div');
    wymDiv.textContent = wymText;
    return wymDiv.innerHTML;
  }

  /**
   * 格式化时间为 yyyy-mm-dd hh:mm
   * @param {string} wymTime 时间字符串
   * @returns {string} 格式化结果
   */
  function wymFormatTime(wymTime) {
    var wymDate = new Date(wymTime.replace(' ', 'T'));
    var wymPad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return wymDate.getFullYear() + '-' + wymPad(wymDate.getMonth() + 1) + '-' +
      wymPad(wymDate.getDate()) + ' ' + wymPad(wymDate.getHours()) + ':' +
      wymPad(wymDate.getMinutes());
  }

  /**
   * 渲染单条新闻卡片
   * @param {Object} wymItem 新闻对象
   * @returns {string} 卡片 HTML
   */
  function wymRenderItem(wymItem) {
    return (
      '<article class="wym_news_item">' +
        '<div class="wym_news_meta">' +
          '<span class="wym_news_category">' + wymEscapeHtml(wymItem.wym_category) + '</span>' +
          '<span class="wym_news_time">' + wymFormatTime(wymItem.wym_publish_time) + '</span>' +
        '</div>' +
        '<h3 class="wym_news_title">' + wymEscapeHtml(wymItem.wym_title) + '</h3>' +
        '<p class="wym_news_summary">' + wymEscapeHtml(wymItem.wym_summary) + '</p>' +
        '<p class="wym_news_source">' + wymEscapeHtml(wymItem.wym_source) + '</p>' +
      '</article>'
    );
  }

  /**
   * 加载新闻列表
   */
  function wymLoadNews() {
    // 接口链接显示完整地址
    wymApiLink.textContent = 'http://localhost:8305' + WYM_API_PATH;
    wymApiLink.href = WYM_API_PATH;

    fetch(WYM_API_PATH)
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('体育新闻接口返回:', wymRes);

        wymLoading.style.display = 'none';

        if (wymRes.code !== 0) {
          wymNewsList.innerHTML =
            '<div class="wym_news_error">新闻数据加载失败：' +
            wymEscapeHtml(wymRes.msg) + '</div>';
          return;
        }

        // 更新接口卡片的条数
        wymApiTotal.textContent = wymRes.data.total;

        if (!wymRes.data.list || wymRes.data.list.length === 0) {
          wymNewsList.innerHTML =
            '<div class="wym_news_error">暂无新闻数据</div>';
          return;
        }

        var wymHtml = '';
        wymRes.data.list.forEach(function (wymItem) {
          wymHtml += wymRenderItem(wymItem);
        });
        wymNewsList.innerHTML = wymHtml;
      })
      .catch(function (err) {
        console.error('新闻列表请求失败:', err);
        wymLoading.style.display = 'none';
        wymNewsList.innerHTML =
          '<div class="wym_news_error">请求失败：无法连接后端服务，请确认服务已启动（端口 8305）</div>';
      });
  }

  wymLoadNews();
})();
