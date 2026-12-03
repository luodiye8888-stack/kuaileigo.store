/* 快雷GO · 轻量原生交互脚本 */
(function () {
  'use strict';

  /* 1. 特性卡片悬停薰衣草光泽跟随 */
  var glowCards = document.querySelectorAll('.glow-card');
  glowCards.forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
    });
  });

  /* 2. 胶囊分段切换器（白色滑块滑动 + 内容淡入） */
  var control = document.querySelector('.segmented-control');
  if (control) {
    var thumb = control.querySelector('.segment-thumb');
    var buttons = Array.prototype.slice.call(control.querySelectorAll('.segment-btn'));
    var panels = document.querySelectorAll('.scene-panel');

    function moveThumb(activeBtn) {
      if (!thumb || !activeBtn) return;
      thumb.style.width = activeBtn.offsetWidth + 'px';
      thumb.style.transform = 'translateX(' + (activeBtn.offsetLeft - 5) + 'px)';
    }

    function activateTab(btn) {
      var targetId = btn.getAttribute('data-target');
      buttons.forEach(function (b) {
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      panels.forEach(function (panel) {
        if (panel.id === targetId) {
          panel.classList.add('is-active');
        } else {
          panel.classList.remove('is-active');
        }
      });
      moveThumb(btn);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateTab(btn);
      });
    });

    var initial = control.querySelector('.segment-btn[aria-selected="true"]') || buttons[0];
    if (initial) {
      moveThumb(initial);
      window.addEventListener('resize', function () {
        var current = control.querySelector('.segment-btn[aria-selected="true"]') || buttons[0];
        moveThumb(current);
      });
    }
  }

  /* 3. 网络与地区代理诊断向导（用于 env-diag-store.html） */
  var diagForm = document.getElementById('proxy-diag-form');
  if (diagForm) {
    var autoBtn = document.getElementById('btn-auto-env');
    var envSummary = document.getElementById('env-summary');
    var resultBox = document.getElementById('diag-result');

    if (autoBtn && envSummary) {
      autoBtn.addEventListener('click', function () {
        var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '未知时区';
        var lang = navigator.language || '未知语言';
        var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        var netType = conn && conn.effectiveType ? conn.effectiveType : '标准宽带或移动网络';
        var rtt = conn && typeof conn.rtt === 'number' ? conn.rtt + '毫秒' : '浏览器未开放估算';
        var onlineText = navigator.onLine ? '本地网络已连通' : '当前处于离线状态';

        envSummary.innerHTML =
          '<strong>本机环境快照：</strong>' +
          onlineText + ' ｜ 系统时区：<span class="mono">' + tz + '</span>' +
          ' ｜ 语言偏好：<span class="mono">' + lang + '</span>' +
          ' ｜ 连接估算：<span class="mono">' + netType + '</span>（往返延迟约 <span class="mono">' + rtt + '</span>）。' +
          (tz.indexOf('Shanghai') !== -1 || tz.indexOf('Chongqing') !== -1 || tz.indexOf('Asia/Harbin') !== -1
            ? ' 检测到处于中国大陆标准时区，跨境访问海外服务通常会遇到跨境链路审查。'
            : ' 已读取当前时区与网络特征，请结合下方场景完成精准诊断。');
      });
    }

    diagForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var netEnv = diagForm.querySelector('input[name="netEnv"]:checked');
      var symptom = diagForm.querySelector('input[name="symptom"]:checked');
      if (!netEnv || !symptom || !resultBox) return;

      var envVal = netEnv.value;
      var symVal = symptom.value;
      var title = '';
      var cause = '';
      var advice = '';

      if (envVal === 'corp' || symVal === 'portal') {
        title = '诊断结果：偏向「网络管理员主动禁止代理连接」';
        cause = '你所在的公司办公网、校园网或公共热点部署了局域网准入网关、出口白名单或深度流量审计，主动封锁了常见代理端口、加密握手特征或未授权代理软件。';
        advice = '1. 切勿在公司受管设备上违规绕过内网安全规范；2. 优先切换至个人 5G 手机热点进行测试，若切换后立刻恢复，即可确认是局域网管理员封锁；3. 在合规个人网络中使用快雷GO提供的伪装传输协议与标准 443 端口专线，可大幅提升连通稳定性。';
      } else if (envVal === 'home' && symVal === 'cross') {
        title = '诊断结果：偏向「受到中国防火长城（GFW）的跨境连接限制」';
        cause = '本地家庭宽带或个人移动流量访问国内站点完全正常，但访问海外流媒体、AI 平台或跨境科研站点时出现连接超时、握手重置或域名解析异常，这是典型的跨境出口链路限制表现。';
        advice = '1. 普通直连节点在晚高峰极易出现丢包与阻断，建议使用具备国内专线入口中转的快雷GO节点；2. 在官方推荐客户端登录账号自动同步节点，并开启智能规则分流与延迟自动测速；3. 避免使用来源不明的免费共享节点，以防 DNS 污染或隐私泄露。';
      } else if (symVal === 'slow') {
        title = '诊断结果：跨境链路拥塞叠加晚高峰 QoS 限速';
        cause = '当前网络并未完全阻断连接，但在 20:00 至 23:30 晚高峰时段国际出口带宽饱和，导致高延迟与视频缓冲，属于常见跨境线路质量问题。';
        advice = '1. 优先切换至快雷GO香港、新加坡、日本等近距离低延迟专线节点；2. 开启自动故障转移策略组，系统会在单节点拥塞时毫秒级切换至备用线路。';
      } else {
        title = '诊断结果：混合型网络受限（建议分步隔离排查）';
        cause = '你当前的网络可能同时存在本地路由器规则限制与跨境出口阻断。';
        advice = '1. 先使用手机流量对比测试，排除本地 Wi-Fi 或路由器拦截；2. 核对系统时间是否准确（误差超过 60 秒会导致主流代理协议握手失败）；3. 返回快雷GO首页下载最新官方推荐客户端，登录账号即可自动同步专线节点。';
      }

      resultBox.innerHTML =
        '<h3 style="margin:0 0 10px;">' + title + '</h3>' +
        '<p style="margin:0 0 10px;"><strong>成因解析：</strong>' + cause + '</p>' +
        '<p style="margin:0 0 16px;"><strong>处理建议：</strong>' + advice + '</p>' +
        '<a class="btn btn-primary" href="https://kuaileigo.store/">返回快雷GO首页查看专线方案</a>';
      resultBox.classList.add('is-visible');
    });
  }
})();
