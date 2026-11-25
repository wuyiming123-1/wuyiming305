/*
 * 姓名:吴一鸣  学号：24002120305
 * 时间：2026-11-20 | 大模型：GLM-5.3
 * 首页 canvas 粒子连线背景动画（含鼠标交互）
 */

(function () {
  var wymCanvas = document.getElementById('wym_canvas_bg');
  var wymCtx = wymCanvas.getContext('2d');

  // 粒子数组与配置
  var wymParticles = [];
  var WYM_PARTICLE_COUNT = 70;
  var WYM_LINK_DISTANCE = 130;

  var wymMouse = { x: null, y: null };

  // 根据窗口尺寸调整 canvas
  function wymResizeCanvas() {
    wymCanvas.width = window.innerWidth;
    wymCanvas.height = window.innerHeight;
  }

  // 初始化粒子
  function wymInitParticles() {
    wymParticles = [];
    for (var i = 0; i < WYM_PARTICLE_COUNT; i++) {
      wymParticles.push({
        x: Math.random() * wymCanvas.width,
        y: Math.random() * wymCanvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 1.8 + 0.6
      });
    }
  }

  // 绘制一帧
  function wymDrawFrame() {
    wymCtx.clearRect(0, 0, wymCanvas.width, wymCanvas.height);

    // 更新并绘制粒子
    for (var i = 0; i < wymParticles.length; i++) {
      var p = wymParticles[i];
      p.x += p.vx;
      p.y += p.vy;

      // 边界反弹
      if (p.x < 0 || p.x > wymCanvas.width) p.vx = -p.vx;
      if (p.y < 0 || p.y > wymCanvas.height) p.vy = -p.vy;

      wymCtx.beginPath();
      wymCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      wymCtx.fillStyle = 'rgba(125, 180, 255, 0.7)';
      wymCtx.fill();
    }

    // 绘制粒子之间的连线
    for (var a = 0; a < wymParticles.length; a++) {
      for (var b = a + 1; b < wymParticles.length; b++) {
        var dx = wymParticles[a].x - wymParticles[b].x;
        var dy = wymParticles[a].y - wymParticles[b].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < WYM_LINK_DISTANCE) {
          wymCtx.beginPath();
          wymCtx.moveTo(wymParticles[a].x, wymParticles[a].y);
          wymCtx.lineTo(wymParticles[b].x, wymParticles[b].y);
          wymCtx.strokeStyle = 'rgba(125, 180, 255, ' +
            (0.25 * (1 - dist / WYM_LINK_DISTANCE)) + ')';
          wymCtx.lineWidth = 1;
          wymCtx.stroke();
        }
      }
    }

    // 鼠标附近粒子连线高亮
    if (wymMouse.x !== null) {
      for (var m = 0; m < wymParticles.length; m++) {
        var mdx = wymParticles[m].x - wymMouse.x;
        var mdy = wymParticles[m].y - wymMouse.y;
        var mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 160) {
          wymCtx.beginPath();
          wymCtx.moveTo(wymParticles[m].x, wymParticles[m].y);
          wymCtx.lineTo(wymMouse.x, wymMouse.y);
          wymCtx.strokeStyle = 'rgba(183, 156, 255, ' +
            (0.35 * (1 - mDist / 160)) + ')';
          wymCtx.lineWidth = 1;
          wymCtx.stroke();
        }
      }
    }

    requestAnimationFrame(wymDrawFrame);
  }

  // 监听鼠标移动
  window.addEventListener('mousemove', function (e) {
    wymMouse.x = e.clientX;
    wymMouse.y = e.clientY;
  });

  window.addEventListener('mouseout', function () {
    wymMouse.x = null;
    wymMouse.y = null;
  });

  // 监听窗口尺寸变化
  window.addEventListener('resize', function () {
    wymResizeCanvas();
    wymInitParticles();
  });

  // 启动动画
  wymResizeCanvas();
  wymInitParticles();
  console.log('canvas 背景动画已启动：粒子数 ' + WYM_PARTICLE_COUNT);
  wymDrawFrame();
})();
