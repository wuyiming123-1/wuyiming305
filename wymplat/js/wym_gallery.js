/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-20 | 大模型：GLM-5.3
 * 图文列表页逻辑：请求 /api/wym_gallery_list 并渲染图文网格
 */

(function () {
  var WYM_API_PATH = '/api/wym_gallery_list';
  var wymApiLink = document.getElementById('wym_api_link');
  var wymApiTotal = document.getElementById('wym_api_total');
  var wymLoading = document.getElementById('wym_loading');
  var wymGrid = document.getElementById('wym_gallery_grid');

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
   * 渲染单个图文卡片（图片带占位层与自动重试）
   * @param {Object} wymItem 图文对象
   * @returns {string} 卡片 HTML
   */
  function wymRenderItem(wymItem) {
    return (
      '<figure class="wym_gallery_item">' +
        '<div class="wym_img_wrap">' +
          '<div class="wym_img_placeholder">图片生成中，稍后自动重试…</div>' +
          '<img class="wym_gallery_img" data-url="' + wymEscapeHtml(wymItem.wym_image_url) + '"' +
            ' src="' + wymEscapeHtml(wymItem.wym_image_url) + '"' +
            ' alt="' + wymEscapeHtml(wymItem.wym_title) + '" loading="lazy">' +
        '</div>' +
        '<figcaption class="wym_gallery_body">' +
          '<h3 class="wym_gallery_title">' + wymEscapeHtml(wymItem.wym_title) + '</h3>' +
          '<p class="wym_gallery_desc">' + wymEscapeHtml(wymItem.wym_description) + '</p>' +
          '<div class="wym_gallery_meta">' +
            '<span class="wym_gallery_author">' + wymEscapeHtml(wymItem.wym_author) + '</span>' +
            '<span class="wym_gallery_time">' + wymEscapeHtml(wymItem.wym_create_time) + '</span>' +
          '</div>' +
        '</figcaption>' +
      '</figure>'
    );
  }

  /**
   * 为图片绑定加载成功/失败处理：失败自动重试（图片接口为异步生成）
   * @param {HTMLImageElement} wymImg 图片元素
   */
  function wymBindImgRetry(wymImg) {
    var wymPlaceholder = wymImg.previousElementSibling;
    var wymUrl = wymImg.getAttribute('data-url');
    var WYM_MAX_RETRY = 5;
    var wymRetried = 0;

    // 加载成功：隐藏占位层
    wymImg.onload = function () {
      if (wymPlaceholder) wymPlaceholder.style.display = 'none';
      console.log('图片加载成功:', wymImg.alt);
    };

    // 加载失败：占位层提示 + 延时自动重试（追加时间戳避开占位响应）
    wymImg.onerror = function () {
      wymRetried++;
      if (wymRetried <= WYM_MAX_RETRY) {
        if (wymPlaceholder) {
          wymPlaceholder.textContent = '图片生成中，第 ' + wymRetried + ' 次重试…';
        }
        setTimeout(function () {
          wymImg.src = wymUrl + (wymUrl.indexOf('?') > -1 ? '&' : '?') +
            '_retry=' + wymRetried + '&_t=' + Date.now();
        }, 3000);
      } else {
        if (wymPlaceholder) {
          wymPlaceholder.textContent = '图片暂时无法加载，请稍后刷新页面重试';
        }
        wymImg.style.display = 'none';
        console.error('图片重试 ' + WYM_MAX_RETRY + ' 次仍失败:', wymUrl);
      }
    };
  }

  /**
   * 加载图文列表
   */
  function wymLoadGallery() {
    // 接口链接显示完整地址
    wymApiLink.textContent = 'http://localhost:8305' + WYM_API_PATH;
    wymApiLink.href = WYM_API_PATH;

    fetch(WYM_API_PATH)
      .then(function (res) { return res.json(); })
      .then(function (wymRes) {
        console.log('图文列表接口返回:', wymRes);

        wymLoading.style.display = 'none';

        if (wymRes.code !== 0) {
          wymGrid.innerHTML =
            '<div class="wym_gallery_error">图文数据加载失败：' +
            wymEscapeHtml(wymRes.msg) + '</div>';
          return;
        }

        // 更新接口卡片的条数
        wymApiTotal.textContent = wymRes.data.total;

        if (!wymRes.data.list || wymRes.data.list.length === 0) {
          wymGrid.innerHTML =
            '<div class="wym_gallery_error">暂无图文数据</div>';
          return;
        }

        var wymHtml = '';
        wymRes.data.list.forEach(function (wymItem) {
          wymHtml += wymRenderItem(wymItem);
        });
        wymGrid.innerHTML = wymHtml;

        // 为所有图片绑定重试逻辑
        var wymImgs = wymGrid.querySelectorAll('.wym_gallery_img');
        wymImgs.forEach(wymBindImgRetry);
      })
      .catch(function (err) {
        console.error('图文列表请求失败:', err);
        wymLoading.style.display = 'none';
        wymGrid.innerHTML =
          '<div class="wym_gallery_error">请求失败：无法连接后端服务，请确认服务已启动（端口 8305）</div>';
      });
  }

  wymLoadGallery();
})();
