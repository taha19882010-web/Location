// واجهة توافق مع وظائف المنظومة، باستخدام Neon PostgreSQL وVercel Blob.
(function () {
  const api = async (url, options = {}) => {
    const response = await fetch(url, { credentials: "same-origin", ...options });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(payload.error || "تعذر تنفيذ الطلب.");
      error.status = response.status;
      throw error;
    }
    return payload;
  };

  function overlay(html) {
    const d = document.createElement("div");
    d.id = "authScreen";
    d.style.cssText = "position:fixed;inset:0;z-index:999;background:#eef2f7;display:flex;align-items:stretch;justify-content:center;overflow:auto";
    d.innerHTML = '<style>      #authScreen .auth-shell{overflow:hidden;position:relative}\n      #authScreen .auth-language-toggle{position:absolute;z-index:5;top:22px;inset-inline-end:24px;min-width:58px;height:38px;padding:0 13px;border:1px solid rgba(49,93,145,.18);border-radius:11px;background:#fff;color:#173d67;font:800 .78rem Cairo,Segoe UI,sans-serif;box-shadow:0 6px 18px rgba(22,61,105,.1);cursor:pointer;transition:transform .2s,box-shadow .2s}\n      #authScreen .auth-language-toggle:hover{transform:translateY(-2px);box-shadow:0 9px 22px rgba(22,61,105,.16)}\n      #authScreen[dir="ltr"] .auth-art{text-align:left}\n      #authScreen[dir="ltr"] .auth-panel-footer{direction:ltr}\n      #authScreen .auth-art{padding:clamp(30px,5.2vw,78px);background:radial-gradient(circle at 18% 78%,rgba(44,153,185,.28),transparent 34%),radial-gradient(circle at 90% 10%,rgba(214,173,69,.2),transparent 28%),linear-gradient(145deg,#09172d 0%,#12375f 55%,#174b70 100%)}\n      #authScreen .auth-art:before{opacity:.2;background-image:linear-gradient(rgba(255,255,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px);background-size:48px 48px;mask-image:linear-gradient(135deg,#000,transparent 78%);animation:authGridDrift 24s linear infinite}\n      #authScreen .auth-art:after{width:520px;height:520px;left:-210px;bottom:-280px;border:1px solid rgba(255,255,255,.15);border-radius:50%;transform:none;box-shadow:0 0 0 34px rgba(255,255,255,.025),0 0 0 68px rgba(255,255,255,.02),0 0 0 102px rgba(255,255,255,.015);animation:authOrbit 28s linear infinite}\n      #authScreen .auth-brand{display:flex;align-items:center;gap:13px;letter-spacing:0;animation:authFadeDown .8s both}\n      #authScreen .auth-brand span{width:50px;height:50px;margin:0;border-radius:16px;background:linear-gradient(145deg,#f0d58a,#c18e2e);box-shadow:0 8px 28px rgba(214,173,69,.24);font-size:1.5rem}\n      #authScreen .auth-brand div{display:grid;gap:4px}\n      #authScreen .auth-brand strong{font-size:1rem}\n      #authScreen .auth-brand small{font-size:.72rem;font-weight:500;color:#b8cce0}\n      #authScreen .auth-hero-copy{position:relative;max-width:590px;animation:authFadeUp .9s .12s both}\n      #authScreen .auth-gold{width:58px;height:4px;margin-bottom:20px;box-shadow:0 0 18px rgba(214,173,69,.45)}\n      #authScreen .auth-kicker{display:inline-flex;padding:7px 12px;border:1px solid rgba(255,255,255,.18);border-radius:30px;background:rgba(255,255,255,.07);color:#e5c879;font-size:.78rem;font-weight:700;letter-spacing:.2px;margin-bottom:18px;backdrop-filter:blur(8px)}\n      #authScreen .auth-art h2{font-size:clamp(2.35rem,4.4vw,4.15rem);font-weight:900;line-height:1.27;letter-spacing:-1.2px;margin:0 0 20px;text-shadow:0 8px 30px rgba(0,0,0,.18)}\n      #authScreen .auth-art h2 em{font-style:normal;color:#e7c66f}\n      #authScreen .auth-art p{max-width:490px;color:#d3e1ef;font-size:1rem;line-height:2.15}\n      #authScreen .auth-highlights{display:flex;gap:10px;flex-wrap:wrap;margin-top:28px}\n      #authScreen .auth-highlights span{display:flex;align-items:center;gap:7px;padding:9px 13px;border:1px solid rgba(255,255,255,.15);border-radius:12px;background:rgba(255,255,255,.065);color:#e3edf7;font-size:.78rem;backdrop-filter:blur(8px);transition:transform .25s,background .25s}\n      #authScreen .auth-highlights span:hover{transform:translateY(-4px);background:rgba(255,255,255,.13)}\n      #authScreen .auth-highlights b{color:#e7c66f}\n      #authScreen .auth-foot{display:flex;align-items:center;gap:9px;color:#b9c9dc}\n      #authScreen .auth-foot i{font-style:normal;color:#d6ad45}\n      #authScreen .auth-live-dot{width:8px;height:8px;border-radius:50%;background:#59d6a4;box-shadow:0 0 0 5px rgba(89,214,164,.12);animation:authPulse 2s infinite}\n      #authScreen .auth-orbit{position:absolute;pointer-events:none;border:1px solid rgba(255,255,255,.12);border-radius:50%;z-index:-1}\n      #authScreen .orbit-one{width:360px;height:360px;right:-170px;top:25%;box-shadow:0 0 0 30px rgba(255,255,255,.025),0 0 0 60px rgba(255,255,255,.018);animation:authFloat 9s ease-in-out infinite}\n      #authScreen .orbit-two{width:180px;height:180px;right:12%;top:12%;border-color:rgba(214,173,69,.2);animation:authFloat 7s ease-in-out infinite reverse}\n      #authScreen .auth-panel{position:relative;overflow:hidden;flex-direction:column;justify-content:center;align-items:center;background:linear-gradient(150deg,#fff 0%,#f8fafc 100%);padding:clamp(28px,5vw,76px)}\n      #authScreen .auth-panel-glow{position:absolute;width:360px;height:360px;top:-220px;right:-160px;border-radius:50%;background:radial-gradient(circle,rgba(214,173,69,.13),transparent 70%);pointer-events:none}\n      #authScreen .auth-form{position:relative;z-index:1;gap:15px;animation:authFormIn .85s .18s both}\n      #authScreen .auth-welcome{display:flex;align-items:center;gap:9px;color:#a77d29;font-size:.84rem;font-weight:800;margin-bottom:2px}\n      #authScreen .auth-welcome-icon{display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:#f7efd9;color:#b58b38}\n      #authScreen .auth-form h1{font-size:clamp(1.8rem,3vw,2.35rem);letter-spacing:-.7px;line-height:1.3}\n      #authScreen .auth-note{font-size:.92rem;line-height:1.9;color:#718096;margin: -7px 0 8px}\n      #authScreen .auth-form label{font-size:.83rem;color:#34445a;margin:2px 0 -8px}\n      #authScreen .auth-input-wrap{height:54px;display:flex;align-items:center;gap:10px;padding:0 14px;border:1px solid #dce4ed;border-radius:13px;background:#f9fbfd;transition:border-color .22s,box-shadow .22s,transform .22s}\n      #authScreen .auth-input-wrap:focus-within{border-color:#315d91;box-shadow:0 0 0 4px rgba(49,93,145,.1);transform:translateY(-1px);background:#fff}\n      #authScreen .auth-input-wrap>span{color:#9aa9ba;font-size:1rem}\n      #authScreen .auth-form input{height:50px;padding:10px 0;border:0;background:transparent;box-shadow:none!important;flex:1;min-width:0}\n      #authScreen .auth-form input:focus{border:0;box-shadow:none}\n      #authScreen .auth-input-wrap .auth-password-toggle{flex:none;width:38px;height:38px;min-height:38px;padding:0;border:0!important;border-radius:10px;background:transparent!important;color:#718096!important;box-shadow:none!important;display:grid;place-items:center;cursor:pointer;transition:background .2s,color .2s,transform .2s}\n      #authScreen .auth-input-wrap .auth-password-toggle:before{display:none!important}\n      #authScreen .auth-input-wrap .auth-password-toggle:hover{background:rgba(49,93,145,.09)!important;color:#245782!important;transform:scale(1.06)}\n      #authScreen .auth-input-wrap .auth-password-toggle svg{width:20px;height:20px;display:block}\n      #authScreen .auth-form button{height:54px;display:flex;align-items:center;justify-content:space-between;padding:0 19px;border-radius:13px;background:linear-gradient(105deg,#163d69,#245782);box-shadow:0 10px 22px rgba(22,61,105,.2);position:relative;overflow:hidden;transition:transform .22s,box-shadow .22s}\n      #authScreen .auth-form button:before{content:"";position:absolute;top:0;left:-120%;width:70%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.22),transparent);transform:skewX(-20deg);transition:left .65s}\n      #authScreen .auth-form button:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(22,61,105,.28);background:linear-gradient(105deg,#1b4979,#2b6693)}\n      #authScreen .auth-form button:hover:before{left:150%}\n      #authScreen .auth-form button b{font-size:1.15rem;transition:transform .2s}\n      #authScreen .auth-form button:hover b{transform:translateX(-4px)}\n      #authScreen .auth-form button:disabled{opacity:.7;transform:none}\n      #authScreen .auth-secure{display:flex;justify-content:center;align-items:center;gap:7px;color:#8a98a9;font-size:.76rem;margin-top:3px}\n      #authScreen .auth-secure span{display:grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#e7f5ee;color:#27865b;font-size:.68rem;font-weight:900}\n      #authScreen .auth-panel-footer{position:relative;z-index:1;width:min(430px,100%);margin-top:36px;padding-top:17px;border-top:1px solid #e9eef4;display:flex;justify-content:space-between;color:#9aa6b4;font-size:.72rem}\n      #authScreen .auth-error{min-height:1.2em}\n      @keyframes authFadeDown{from{opacity:0;transform:translateY(-18px)}to{opacity:1;transform:translateY(0)}}\n      @keyframes authFadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}\n      @keyframes authFormIn{from{opacity:0;transform:translateY(22px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}\n      @keyframes authFloat{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(-14px,18px,0)}}\n      @keyframes authOrbit{to{transform:rotate(360deg)}}\n      @keyframes authGridDrift{to{background-position:48px 48px}}\n      @keyframes authPulse{0%,100%{box-shadow:0 0 0 5px rgba(89,214,164,.12)}50%{box-shadow:0 0 0 9px rgba(89,214,164,0)}}\n      @media(max-width:760px){#authScreen .auth-shell{grid-template-columns:1fr}#authScreen .auth-art{min-height:390px;padding:28px 26px}#authScreen .auth-art h2{font-size:2.35rem}#authScreen .auth-art p{font-size:.9rem;line-height:1.9}#authScreen .auth-foot{display:flex;font-size:.75rem}#authScreen .auth-panel{padding:38px 24px 30px}#authScreen .auth-panel-footer{margin-top:25px}}\n      @media(max-width:420px){#authScreen .auth-art{min-height:360px}#authScreen .auth-art h2{font-size:2rem}#authScreen .auth-highlights{gap:6px}#authScreen .auth-highlights span{font-size:.7rem;padding:7px 9px}}\n      @media(prefers-reduced-motion:reduce){#authScreen *,#authScreen *:before,#authScreen *:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n      #authScreen{font-family:Cairo,Segoe UI,sans-serif;color:#14213d}      #authScreen .auth-shell{width:100%;min-height:100dvh;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(420px,.95fr);background:#fff}      #authScreen .auth-art{position:relative;overflow:hidden;background:linear-gradient(145deg,#0b1d38,#163d69 60%,#24608a);color:white;padding:clamp(28px,5vw,72px);display:flex;flex-direction:column;justify-content:space-between;isolation:isolate}      #authScreen .auth-art:before{content:"";position:absolute;inset:0;z-index:-1;opacity:.28;background:repeating-linear-gradient(90deg,transparent 0 58px,rgba(255,255,255,.13) 59px 60px),linear-gradient(0deg,transparent 65%,rgba(255,255,255,.12))}      #authScreen .auth-art:after{content:"";position:absolute;z-index:-1;bottom:-14%;left:-8%;width:75%;height:70%;border:1px solid rgba(255,255,255,.25);transform:skewY(-18deg);box-shadow:0 -28px 0 rgba(255,255,255,.035),0 -56px 0 rgba(255,255,255,.025)}      #authScreen .auth-brand{font-size:1.05rem;font-weight:800;letter-spacing:.3px}      #authScreen .auth-brand span{display:inline-grid;place-items:center;width:42px;height:42px;margin-inline-end:12px;border-radius:13px;background:#d6ad45;color:#14213d;font-size:1.25rem;vertical-align:middle}      #authScreen .auth-art h2{font-size:clamp(2rem,4vw,3.5rem);line-height:1.35;margin:0 0 16px;color:#fff}      #authScreen .auth-art p{max-width:520px;color:#dbeafe;font-size:1.05rem;line-height:2;margin:0}      #authScreen .auth-gold{width:76px;height:5px;background:#d6ad45;border-radius:9px;margin-bottom:24px}      #authScreen .auth-foot{font-size:.82rem;color:#b9c9dc}      #authScreen .auth-panel{display:flex;align-items:center;justify-content:center;padding:clamp(24px,5vw,72px);background:#fff}      #authScreen .auth-form{width:min(430px,100%);display:grid;gap:16px}      #authScreen .auth-form h1{font-size:2rem;color:#14213d;margin:0;font-weight:800}      #authScreen .auth-note{color:#718096;margin-top:-8px;line-height:1.8}      #authScreen .auth-form label{font-weight:700;font-size:.9rem;color:#334155;margin-bottom:-10px}      #authScreen .auth-form input{width:100%;height:52px;border:1px solid #dbe2ea;border-radius:12px;padding:10px 14px;background:#f8fafc;color:#14213d;outline:none}      #authScreen .auth-form input:focus{border-color:#315d91;box-shadow:0 0 0 3px rgba(49,93,145,.12)}      #authScreen .auth-form button{height:52px;border:0;border-radius:12px;background:#163d69;color:white;font-weight:800;box-shadow:0 8px 18px rgba(22,61,105,.2)}      #authScreen .auth-form button:hover{background:#214f80}      #authScreen .auth-error{color:#b42318;font-size:.88rem;min-height:1.3em}      @media(max-width:760px){#authScreen .auth-shell{grid-template-columns:1fr}#authScreen .auth-art{min-height:230px;padding:24px 28px}#authScreen .auth-art h2{font-size:1.8rem}#authScreen .auth-art p{font-size:.9rem}#authScreen .auth-foot{display:none}#authScreen .auth-panel{padding:30px 24px 44px}}    /* Full-screen cinematic motion */\n#authScreen .auth-art{background-size:180% 180%;animation:authGradientFlow 18s ease infinite}\n#authScreen .auth-art:before{animation:authGridDrift 18s linear infinite,authGridBreath 7s ease-in-out infinite}\n#authScreen .auth-art:after{animation:authOrbit 42s linear infinite,authRingBreath 8s ease-in-out infinite}\n#authScreen .orbit-one{animation:authFloat 10s ease-in-out infinite,authOrbit 54s linear infinite}\n#authScreen .orbit-two{animation:authFloat 8s ease-in-out infinite reverse,authOrbit 36s linear infinite}\n#authScreen .auth-brand span{animation:authLogoFloat 4.5s ease-in-out infinite,authGoldGlow 3s ease-in-out infinite}\n#authScreen .auth-brand strong{background:linear-gradient(90deg,#fff 0%,#fff 38%,#f3d98f 52%,#fff 68%);background-size:220% auto;background-clip:text;-webkit-background-clip:text;color:transparent;animation:authTextShine 8s linear infinite}\n#authScreen .auth-gold{animation:authGoldBar 3.5s ease-in-out infinite}\n#authScreen .auth-kicker{animation:authKickerFloat 5s ease-in-out infinite}\n#authScreen .auth-hero-copy h2{animation:authHeadlineFloat 6s ease-in-out infinite}\n#authScreen .auth-hero-copy h2 em{display:inline-block;animation:authGoldTextPulse 4s ease-in-out infinite}\n#authScreen .auth-highlights span{animation:authChipFloat 5s ease-in-out infinite}\n#authScreen .auth-highlights span:nth-child(2){animation-delay:-1.7s}\n#authScreen .auth-highlights span:nth-child(3){animation-delay:-3.2s}\n#authScreen .auth-showcase-slot{perspective:1000px;animation:authFadeUp .9s .4s both}\n#authScreen .login-showcase{animation:authShowcaseFloat 7s ease-in-out infinite;backdrop-filter:blur(12px)}\n#authScreen .login-showcase .showcase-preview{animation:authPreviewFloat 5.5s ease-in-out infinite}\n#authScreen .login-showcase .preview-mark{animation:authLogoSpin 12s linear infinite}\n#authScreen .login-showcase .preview-metric{animation:authMetricPulse 4.5s ease-in-out infinite}\n#authScreen .login-showcase .preview-metric:nth-child(2){animation-delay:-1.5s}\n#authScreen .login-showcase .preview-metric:nth-child(3){animation-delay:-3s}\n#authScreen .login-showcase .preview-line i{animation:authBarGlow 3s ease-in-out infinite alternate}\n#authScreen .auth-panel{background:linear-gradient(145deg,#fff 0%,#f5f8fc 52%,#fff 100%);background-size:200% 200%;animation:authPanelFlow 20s ease infinite}\n#authScreen .auth-panel-glow{animation:authGlowDrift 12s ease-in-out infinite alternate}\n#authScreen .auth-form{animation:authFormIn 1s .2s both}\n#authScreen .auth-welcome-icon{animation:authIconPulse 3s ease-in-out infinite}\n#authScreen .auth-input-wrap{transition:transform .3s,box-shadow .3s,border-color .3s}\n#authScreen .auth-input-wrap:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(22,61,105,.07)}\n#authScreen .auth-form button{background-size:200% 100%;animation:authButtonGlow 5s ease-in-out infinite}\n#authScreen .auth-secure span{animation:authSecurePulse 2.8s ease-in-out infinite}\n#authScreen .auth-panel-footer{animation:authFadeUp 1.2s .5s both}\n@keyframes authGradientFlow{0%,100%{background-position:0% 45%}50%{background-position:100% 55%}}\n@keyframes authPanelFlow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}\n@keyframes authGridBreath{0%,100%{opacity:.13}50%{opacity:.28}}\n@keyframes authRingBreath{0%,100%{box-shadow:0 0 0 34px rgba(255,255,255,.025),0 0 0 68px rgba(255,255,255,.02),0 0 0 102px rgba(255,255,255,.015)}50%{box-shadow:0 0 0 42px rgba(255,255,255,.04),0 0 0 84px rgba(255,255,255,.025),0 0 0 126px rgba(255,255,255,.018)}}\n@keyframes authLogoFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-6px) rotate(5deg)}}\n@keyframes authGoldGlow{0%,100%{box-shadow:0 8px 28px rgba(214,173,69,.2)}50%{box-shadow:0 8px 38px rgba(240,213,138,.55)}}\n@keyframes authTextShine{to{background-position:220% center}}\n@keyframes authGoldBar{0%,100%{width:58px;filter:brightness(1)}50%{width:88px;filter:brightness(1.35)}}\n@keyframes authKickerFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}\n@keyframes authHeadlineFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}\n@keyframes authGoldTextPulse{0%,100%{text-shadow:0 0 0 rgba(231,198,111,0)}50%{text-shadow:0 0 24px rgba(231,198,111,.35)}}\n@keyframes authChipFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}\n@keyframes authShowcaseFloat{0%,100%{transform:translateY(0) rotateX(0)}50%{transform:translateY(-7px) rotateX(1deg)}}\n@keyframes authPreviewFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}\n@keyframes authLogoSpin{0%,90%,100%{transform:rotate(0)}94%{transform:rotate(25deg)}}\n@keyframes authMetricPulse{0%,100%{background:rgba(5,20,40,.22)}50%{background:rgba(214,173,69,.18)}}\n@keyframes authBarGlow{from{filter:brightness(.85)}to{filter:brightness(1.35)}}\n@keyframes authGlowDrift{from{transform:translate(0,0) scale(.9);opacity:.6}to{transform:translate(-80px,70px) scale(1.25);opacity:1}}\n@keyframes authIconPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1);box-shadow:0 0 0 7px rgba(214,173,69,.08)}}\n@keyframes authButtonGlow{0%,100%{box-shadow:0 10px 22px rgba(22,61,105,.2)}50%{box-shadow:0 14px 30px rgba(22,61,105,.34)}}\n@keyframes authSecurePulse{0%,100%{box-shadow:0 0 0 0 rgba(89,174,132,0)}50%{box-shadow:0 0 0 6px rgba(89,174,132,.12)}}\n@media(max-width:760px){#authScreen .auth-art{min-height:540px}}\n@media(prefers-reduced-motion:reduce){#authScreen .auth-art,#authScreen .auth-art:before,#authScreen .auth-art:after,#authScreen .auth-brand span,#authScreen .auth-brand strong,#authScreen .auth-hero-copy h2,#authScreen .auth-hero-copy h2 em,#authScreen .auth-highlights span,#authScreen .login-showcase,#authScreen .login-showcase *{animation:none!important}}</style>' + html;
    const authPalette = document.createElement("style");
    authPalette.id = "auth-screen-palette-cycle";
    authPalette.textContent = `
      #authScreen .auth-art,#authScreen .auth-panel,#authScreen .auth-panel-glow,
      #authScreen .auth-brand span,#authScreen .auth-gold,#authScreen .auth-form button,
      #authScreen .auth-form button:hover,#authScreen .auth-welcome-icon,
      #authScreen .auth-input-wrap,#authScreen .auth-input-wrap:focus-within,
      #authScreen .auth-kicker,#authScreen .auth-highlights span,
      #authScreen .auth-panel-footer{transition:background 1.2s ease,border-color 1.2s ease,box-shadow 1.2s ease,color 1.2s ease}
      #authScreen[data-auth-skin="ocean"] .auth-art{background:radial-gradient(circle at 18% 78%,rgba(34,211,238,.26),transparent 34%),linear-gradient(145deg,#102747 0%,#155b83 58%,#087f91 100%)}
      #authScreen[data-auth-skin="ocean"] .auth-panel{background:linear-gradient(145deg,#fff,#eaf7ff)}
      #authScreen[data-auth-skin="ocean"] .auth-form button{background:linear-gradient(105deg,#075985,#0891b2)}
      #authScreen[data-auth-skin="ocean"] .auth-brand span,#authScreen[data-auth-skin="ocean"] .auth-gold{background:linear-gradient(145deg,#67e8f9,#0891b2)}
      #authScreen[data-auth-skin="emerald"] .auth-art{background:radial-gradient(circle at 18% 78%,rgba(52,211,153,.27),transparent 34%),linear-gradient(145deg,#063b35 0%,#087f68 58%,#16a085 100%)}
      #authScreen[data-auth-skin="emerald"] .auth-panel{background:linear-gradient(145deg,#fff,#eafaf2)}
      #authScreen[data-auth-skin="emerald"] .auth-form button{background:linear-gradient(105deg,#047857,#059669)}
      #authScreen[data-auth-skin="emerald"] .auth-brand span,#authScreen[data-auth-skin="emerald"] .auth-gold{background:linear-gradient(145deg,#86efac,#059669)}
      #authScreen[data-auth-skin="sunset"] .auth-art{background:radial-gradient(circle at 18% 78%,rgba(251,146,60,.3),transparent 34%),linear-gradient(145deg,#431b27 0%,#9a3412 58%,#c2410c 100%)}
      #authScreen[data-auth-skin="sunset"] .auth-panel{background:linear-gradient(145deg,#fff,#fff3e8)}
      #authScreen[data-auth-skin="sunset"] .auth-form button{background:linear-gradient(105deg,#c2410c,#ea580c)}
      #authScreen[data-auth-skin="sunset"] .auth-brand span,#authScreen[data-auth-skin="sunset"] .auth-gold{background:linear-gradient(145deg,#fed7aa,#f97316)}
      #authScreen[data-auth-skin="berry"] .auth-art{background:radial-gradient(circle at 18% 78%,rgba(232,121,249,.3),transparent 34%),linear-gradient(145deg,#291044 0%,#6b21a8 58%,#9333a8 100%)}
      #authScreen[data-auth-skin="berry"] .auth-panel{background:linear-gradient(145deg,#fff,#fbf0ff)}
      #authScreen[data-auth-skin="berry"] .auth-form button{background:linear-gradient(105deg,#7e22ce,#a21caf)}
      #authScreen[data-auth-skin="berry"] .auth-brand span,#authScreen[data-auth-skin="berry"] .auth-gold{background:linear-gradient(145deg,#f0abfc,#c026d3)}
      #authScreen[data-auth-skin="ruby"] .auth-art{background:radial-gradient(circle at 18% 78%,rgba(251,113,133,.3),transparent 34%),linear-gradient(145deg,#3f1028 0%,#9f1239 58%,#be185d 100%)}
      #authScreen[data-auth-skin="ruby"] .auth-panel{background:linear-gradient(145deg,#fff,#fff0f2)}
      #authScreen[data-auth-skin="ruby"] .auth-form button{background:linear-gradient(105deg,#be123c,#e11d48)}
      #authScreen[data-auth-skin="ruby"] .auth-brand span,#authScreen[data-auth-skin="ruby"] .auth-gold{background:linear-gradient(145deg,#fda4af,#e11d48)}
      #authScreen[data-auth-skin="gold"] .auth-art{background:radial-gradient(circle at 18% 78%,rgba(251,191,36,.3),transparent 34%),linear-gradient(145deg,#33240b 0%,#854d0e 58%,#a16207 100%)}
      #authScreen[data-auth-skin="gold"] .auth-panel{background:linear-gradient(145deg,#fff,#fffae8)}
      #authScreen[data-auth-skin="gold"] .auth-form button{background:linear-gradient(105deg,#92400e,#b45309)}
      #authScreen[data-auth-skin="gold"] .auth-brand span,#authScreen[data-auth-skin="gold"] .auth-gold{background:linear-gradient(145deg,#fde68a,#d97706)}
      #authScreen[data-auth-skin] .auth-brand span{color:#172b3d}
      #authScreen[data-auth-skin] .auth-input-wrap{border-color:rgba(100,116,139,.24)}
      @media(prefers-reduced-motion:reduce){#authScreen .auth-art,#authScreen .auth-panel,#authScreen .auth-form button{transition:none!important}}
    `;
    d.append(authPalette);
    const campusPhotoStyle = document.createElement("style");
    campusPhotoStyle.textContent = "#authScreen .auth-art{position:relative!important;display:block!important;box-sizing:border-box!important;min-height:100dvh!important;height:100%!important;padding:0!important;overflow:hidden!important;background:#102b4c!important}#authScreen .auth-art>.auth-campus-photo{display:block!important;visibility:visible!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover!important;object-position:center center!important;z-index:0!important}#authScreen .auth-art>*:not(.auth-campus-photo){display:none!important;visibility:hidden!important}#authScreen .auth-art:before,#authScreen .auth-art:after{display:none!important;content:none!important}@media(max-width:760px){#authScreen .auth-art{min-height:390px!important;height:390px!important}}";
    d.append(campusPhotoStyle);
    document.body.append(d);
    const authSkins = ["ocean","emerald","sunset","berry","ruby","gold"];
    let authSkinIndex = 0;
    const rotateAuthPalette = () => {
      d.dataset.authSkin = authSkins[authSkinIndex];
      authSkinIndex = (authSkinIndex + 1) % authSkins.length;
    };
    rotateAuthPalette();
    window.setInterval(rotateAuthPalette, 3600000);
    return d;
  }
  const box = "background:#fff;color:#14213d;border-radius:0;padding:0;width:100%;min-height:100dvh;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(420px,.95fr);gap:0;box-shadow:none";
  let auth = null;

  async function authenticate() {
    auth = await api("/api/data?action=session");
    if (auth.authenticated) { addLogout(); return true; }
    if (auth.setupRequired) showAuth(true);
    else showAuth(false);
    return false;
  }
  function showAuth(first) {
    const title = first ? "إنشاء حساب المدير" : "مرحباً بعودتك";
    const note = first
      ? "أنشئ الحساب الأول لتأمين منظومة متابعة الفريق."
      : "سجّل الدخول للوصول إلى لوحة التحكم ومتابعة حركة الفريق.";
    const d = overlay('<div class="auth-shell"><section class="auth-art"><div class="auth-orbit orbit-one"></div><div class="auth-orbit orbit-two"></div><div class="auth-brand"><span>◈</span><div><strong>منظومة متابعة الفريق</strong><small>إدارة ذكية.. رؤية أوضح</small></div></div><div class="auth-hero-copy"><div class="auth-gold"></div><div class="auth-kicker">منصة الإدارة والمتابعة اليومية</div><h2>كل تفاصيل فريقك،<br><em>في مكان واحد.</em></h2><p>تابع تواجد الموظفين، ونظّم زيارات الكليات، واطّلع على مؤشرات الأداء من خلال تجربة عمل أكثر سهولة ووضوحاً.</p><div class="auth-highlights"><span><b>✦</b> متابعة لحظية</span><span><b>◈</b> تقارير منظمة</span><span><b>✓</b> دخول آمن</span></div></div><div class="auth-showcase-slot"></div><div class="auth-foot"><span class="auth-live-dot"></span> نظام متابعة الفريق <i>•</i> بيئة عمل موحدة وآمنة</div></section><section class="auth-panel"><button type="button" class="auth-language-toggle" id="authLanguageToggle">EN</button><div class="auth-panel-glow"></div><form id="lf" class="auth-form"><div class="auth-welcome"><span class="auth-welcome-icon">✦</span><span>أهلاً بك من جديد</span></div><h1>' + title + '</h1><div class="auth-note">' + note + '</div><label for="lu">اسم المستخدم</label><div class="auth-input-wrap"><span>♙</span><input id="lu" autocomplete="username" placeholder="أدخل اسم المستخدم" required></div><label for="lp">كلمة المرور</label><div class="auth-input-wrap"><span>▣</span><input id="lp" type="password" autocomplete="' + (first ? "new-password" : "current-password") + '" placeholder="أدخل كلمة المرور" minlength="10" required><button type="button" class="auth-password-toggle" id="toggleLoginPassword" aria-label="إظهار كلمة المرور" aria-pressed="false" title="إظهار كلمة المرور"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div><div id="lm" class="auth-error"></div><button type="submit"><span>' + (first ? "إنشاء الحساب والدخول" : "تسجيل الدخول") + '</span><b>←</b></button><div class="auth-secure"><span>✓</span> بياناتك محمية، وجلسة الدخول آمنة</div></form><div class="auth-panel-footer">منظومة متابعة الفريق <span>© 2026 ATM</span></div></section></div>');
    const campusPhoto = document.createElement("img");
    campusPhoto.className = "auth-campus-photo";
    campusPhoto.alt = "جامعة الأزهر";
    campusPhoto.decoding = "async";
    campusPhoto.loading = "eager";
    campusPhoto.src = "data:image/webp;base64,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";
    const campusArt = d.querySelector(".auth-art");
    campusArt.style.setProperty("position","relative","important");
    campusArt.style.setProperty("overflow","hidden","important");
    campusArt.style.setProperty("padding","0","important");
    campusArt.style.setProperty("min-height","100dvh","important");
    campusArt.style.setProperty("background-image",'url("data:image/webp;base64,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")',"important");
    campusArt.style.setProperty("background-position","center center","important");
    campusArt.style.setProperty("background-size","cover","important");
    campusArt.style.setProperty("background-repeat","no-repeat","important");
    Array.from(campusArt.children).forEach(child => {
      child.style.setProperty("display","none","important");
      child.style.setProperty("visibility","hidden","important");
    });
    campusPhoto.style.setProperty("display","block","important");
    campusPhoto.style.setProperty("visibility","visible","important");
    campusPhoto.style.setProperty("position","absolute","important");
    campusPhoto.style.setProperty("inset","0","important");
    campusPhoto.style.setProperty("width","100%","important");
    campusPhoto.style.setProperty("height","100%","important");
    campusPhoto.style.setProperty("max-width","none","important");
    campusPhoto.style.setProperty("object-fit","cover","important");
    campusPhoto.style.setProperty("object-position","center center","important");
    campusPhoto.style.setProperty("z-index","100","important");
    campusPhoto.style.setProperty("opacity","1","important");
    campusPhoto.style.setProperty("pointer-events","none","important");
    campusArt.appendChild(campusPhoto);
    mountShowcase(d.querySelector(".auth-showcase-slot"), "login");
    let authLang=localStorage.getItem("appLang")==="en"?"en":"ar";
    const authText={
      "منظومة متابعة الفريق":"Team Tracking System","إدارة ذكية.. رؤية أوضح":"Smart management. Clearer insights",
      "منصة الإدارة والمتابعة اليومية":"Daily Management & Tracking Platform","كل تفاصيل فريقك،":"Every detail of your team,",
      "في مكان واحد.":"in one place.","تابع تواجد الموظفين، ونظّم زيارات الكليات، واطّلع على مؤشرات الأداء من خلال تجربة عمل أكثر سهولة ووضوحاً.":"Track employee attendance, organize faculty visits, and monitor performance indicators through a simpler, clearer experience.",
      "متابعة لحظية":"Real-time tracking","تقارير منظمة":"Organized reports","دخول آمن":"Secure access",
      "نظام متابعة الفريق":"Team Tracking System","بيئة عمل موحدة وآمنة":"A unified and secure work environment",
      "أهلاً بك من جديد":"Welcome back","إنشاء حساب المدير":"Create Administrator Account","مرحباً بعودتك":"Welcome Back",
      "أنشئ الحساب الأول لتأمين منظومة متابعة الفريق.":"Create the first account to secure the Team Tracking System.",
      "سجّل الدخول للوصول إلى لوحة التحكم ومتابعة حركة الفريق.":"Sign in to access the dashboard and monitor team activity.",
      "اسم المستخدم":"Username","أدخل اسم المستخدم":"Enter your username","كلمة المرور":"Password","أدخل كلمة المرور":"Enter your password",
      "إنشاء الحساب والدخول":"Create Account & Sign In","تسجيل الدخول":"Sign In",
      "بياناتك محمية، وجلسة الدخول آمنة":"Your data is protected and your session is secure",
      "إظهار كلمة المرور":"Show password","إخفاء كلمة المرور":"Hide password",
      "جارٍ التحقق...":"Verifying...","تعذر تسجيل الدخول.":"Unable to sign in."
    };
    const applyAuthLanguage=()=>{
      const en=authLang==="en";
      const reverseAuth=Object.fromEntries(Object.entries(authText).map(([ar,english])=>[english,ar]));
      const tr=value=>en?(authText[value]||value):(reverseAuth[value]||value);
      d.dir=en?"ltr":"rtl";
      document.documentElement.lang=authLang;
      document.documentElement.dir=d.dir;
      d.querySelector(".auth-brand strong").textContent=tr("منظومة متابعة الفريق");
      d.querySelector(".auth-brand small").textContent=tr("إدارة ذكية.. رؤية أوضح");
      d.querySelector(".auth-kicker").textContent=tr("منصة الإدارة والمتابعة اليومية");
      d.querySelector(".auth-hero-copy h2").innerHTML=en?'Every detail of your team,<br><em>in one place.</em>':'كل تفاصيل فريقك،<br><em>في مكان واحد.</em>';
      d.querySelector(".auth-hero-copy p").textContent=tr("تابع تواجد الموظفين، ونظّم زيارات الكليات، واطّلع على مؤشرات الأداء من خلال تجربة عمل أكثر سهولة ووضوحاً.");
      const highlights=d.querySelectorAll(".auth-highlights span");
      ["متابعة لحظية","تقارير منظمة","دخول آمن"].forEach((value,i)=>{if(highlights[i])highlights[i].innerHTML='<b>'+["✦","◈","✓"][i]+'</b> '+tr(value);});
      d.querySelector(".auth-foot").innerHTML='<span class="auth-live-dot"></span> '+tr("نظام متابعة الفريق")+' <i>•</i> '+tr("بيئة عمل موحدة وآمنة");
      d.querySelector(".auth-welcome span:last-child").textContent=tr("أهلاً بك من جديد");
      d.querySelector(".auth-form h1").textContent=first?(en?"Create Administrator Account":"إنشاء حساب المدير"):(en?"Welcome Back":"مرحباً بعودتك");
      d.querySelector(".auth-note").textContent=tr(first?"أنشئ الحساب الأول لتأمين منظومة متابعة الفريق.":"سجّل الدخول للوصول إلى لوحة التحكم ومتابعة حركة الفريق.");
      const labels=d.querySelectorAll(".auth-form label");if(labels.length){labels[0].textContent=tr("اسم المستخدم");labels[1].textContent=tr("كلمة المرور");}
      const user=d.querySelector("#lu"),pass=d.querySelector("#lp");
      if(user)user.placeholder=tr("أدخل اسم المستخدم");
      if(pass)pass.placeholder=tr("أدخل كلمة المرور");
      const submit=d.querySelector('#lf button[type="submit"]');
      if(submit&&!submit.disabled)submit.querySelector("span").textContent=tr(first?"إنشاء الحساب والدخول":"تسجيل الدخول");
      const toggle=d.querySelector("#toggleLoginPassword");
      if(toggle){const label=pass&&pass.type==="text"?(en?"Hide password":"إخفاء كلمة المرور"):(en?"Show password":"إظهار كلمة المرور");toggle.title=label;toggle.setAttribute("aria-label",label);}
      const secure=d.querySelector(".auth-secure");if(secure)secure.innerHTML='<span>✓</span> '+tr("بياناتك محمية، وجلسة الدخول آمنة");
      const langButton=d.querySelector("#authLanguageToggle");if(langButton){langButton.textContent=en?"العربية":"EN";langButton.title=en?"Switch to Arabic":"Switch to English";}
      const footer=d.querySelector(".auth-panel-footer");if(footer)footer.firstChild.textContent=tr("منظومة متابعة الفريق")+" ";
    };
    d.querySelector("#authLanguageToggle").addEventListener("click",()=>{authLang=authLang==="ar"?"en":"ar";localStorage.setItem("appLang",authLang);applyAuthLanguage();window.dispatchEvent(new Event("app-language-change"));});
    applyAuthLanguage();
    const passwordInput = d.querySelector("#lp");
    const passwordToggle = d.querySelector("#toggleLoginPassword");
    passwordToggle.addEventListener("click", () => {
      const visible = passwordInput.type === "password";
      passwordInput.type = visible ? "text" : "password";
      passwordToggle.setAttribute("aria-pressed", String(visible));
      const label = visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور";
      passwordToggle.setAttribute("aria-label", label);
      passwordToggle.title = label;
      passwordToggle.innerHTML = visible
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.1 3.9"/><path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    });
     d.querySelector("#lf").onsubmit = async ev => {
      ev.preventDefault();
      const button = d.querySelector("#lf button[type=\"submit\"]");
      const username = d.querySelector("#lu").value.trim();
      const password = d.querySelector("#lp").value;
      button.disabled = true;
      button.querySelector("span").textContent = authLang==="en"?"Verifying...":"جارٍ التحقق...";
      d.querySelector("#lm").textContent = "";
      try {
        await api("/api/data?action=" + (first ? "setup" : "login"), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password })
        });
        location.reload();
      } catch (e) {
        d.querySelector("#lm").textContent = e.message || (authLang==="en"?"Unable to sign in.":"تعذر تسجيل الدخول.");
        button.disabled = false;
        button.querySelector("span").textContent = authLang==="en"?(first?"Create Account & Sign In":"Sign In"):(first?"إنشاء الحساب والدخول":"تسجيل الدخول");
      }
    };
  }
  function mountShowcase(host, mode) {
    if (!host || host.dataset.ready === "1") return;
    host.dataset.ready = "1";
    if (!document.getElementById("teamShowcaseStyles")) {
      const style = document.createElement("style");
      style.id = "teamShowcaseStyles";
      style.textContent = `
        .team-showcase{position:relative;isolation:isolate;overflow:hidden;border:1px solid rgba(198,160,74,.28);border-radius:19px;background:linear-gradient(135deg,#102b4e,#173b68 72%,#28527b);color:#fff;box-shadow:0 16px 38px rgba(16,43,78,.16)}
        .team-showcase.login-showcase{width:min(590px,100%);margin:24px 0 18px;background:rgba(255,255,255,.075);border-color:rgba(255,255,255,.16);box-shadow:none;backdrop-filter:blur(10px)}
        /* Use the same Al-Azhar campus photograph in the front login showcase. */
        .team-showcase.login-showcase .showcase-preview{position:relative;min-height:190px;border:1px solid rgba(255,255,255,.28);border-radius:15px;overflow:hidden;background-image:linear-gradient(115deg,rgba(7,22,48,.18),rgba(8,34,67,.12)),url("data:image/webp;base64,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");background-size:cover;background-position:center;background-repeat:no-repeat;box-shadow:0 12px 28px rgba(0,0,0,.2)}
        .team-showcase.login-showcase .showcase-preview>*{display:none!important}
        @media(max-width:760px){.team-showcase.login-showcase .showcase-preview{min-height:165px}}

        .team-showcase:before{content:"";position:absolute;inset:0;z-index:-1;opacity:.13;background-image:linear-gradient(rgba(255,255,255,.25) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.25) 1px,transparent 1px);background-size:28px 28px;mask-image:linear-gradient(120deg,#000,transparent 82%)}
        .showcase-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 20px 0}
        .showcase-head strong{font-size:.9rem;font-weight:900}.showcase-head small{display:block;color:#c8d6e6;font-size:.72rem;margin-top:2px}
        .showcase-live{display:inline-flex;align-items:center;gap:6px;color:#e8d39c;font-size:.68rem;font-weight:800;white-space:nowrap}
        .showcase-live:before{content:"";width:7px;height:7px;border-radius:50%;background:#64d6a6;box-shadow:0 0 0 4px rgba(100,214,166,.13)}
        .showcase-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(170px,.86fr);align-items:center;gap:18px;padding:16px 20px 18px}
        .showcase-copy{min-width:0;animation:showcaseCopyIn .5s both}
        .showcase-kicker{display:inline-flex;padding:5px 9px;border-radius:30px;background:rgba(214,173,69,.16);color:#f0d48b;font-size:.68rem;font-weight:800;margin-bottom:8px}
        .showcase-copy h3{margin:0 0 6px;color:#fff;font-size:clamp(1rem,2vw,1.25rem);font-weight:900}
        .showcase-copy p{margin:0;color:#d5e1ef;font-size:.77rem;line-height:1.9}
        .showcase-preview{position:relative;min-height:126px;padding:12px;border:1px solid rgba(255,255,255,.18);border-radius:14px;background:linear-gradient(145deg,rgba(255,255,255,.16),rgba(255,255,255,.07));box-shadow:0 12px 26px rgba(0,0,0,.12);animation:showcasePreviewIn .65s both}
        .preview-top{display:flex;align-items:center;justify-content:space-between;gap:7px;margin-bottom:10px}
        .preview-brand{display:flex;align-items:center;gap:6px;font-size:.63rem;font-weight:900;color:#fff}
        .preview-mark{width:17px;height:17px;border-radius:5px;background:linear-gradient(145deg,#f0d58a,#bd8d37);display:grid;place-items:center;color:#102b4e;font-size:.6rem}
        .preview-dots{display:flex;gap:3px}.preview-dots i{width:4px;height:4px;border-radius:50%;background:#e4c879}
        .preview-metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
        .preview-metric{padding:8px 6px;border:1px solid rgba(255,255,255,.13);border-radius:8px;background:rgba(5,20,40,.22)}
        .preview-metric b{display:block;font-size:1rem;line-height:1.3;color:#f1d58d}.preview-metric span{display:block;font-size:.53rem;color:#d9e5f0;white-space:nowrap}
        .preview-lines{display:grid;gap:6px;margin-top:9px}.preview-line{height:6px;border-radius:9px;background:rgba(255,255,255,.17);overflow:hidden}.preview-line i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#d0ad60,#69c9a0)}
        .showcase-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 20px 15px}
        .showcase-dots{display:flex;align-items:center;gap:6px}.showcase-dots button{width:7px;min-width:7px;height:7px;min-height:7px;padding:0;border:0;border-radius:99px;background:rgba(255,255,255,.35);transition:width .25s,background .25s}.showcase-dots button[aria-current="true"]{width:22px;background:#e0bd6a}
        .showcase-arrows{display:flex;gap:6px}.showcase-arrows button{width:30px;min-width:30px;height:30px;min-height:30px;padding:0;border-radius:9px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.09);color:#fff;font-size:1rem}
        .team-showcase.dashboard-showcase{margin:0 0 20px}.dashboard-showcase .showcase-body{grid-template-columns:minmax(0,1.1fr) minmax(220px,.8fr);padding:18px 22px}.dashboard-showcase .showcase-preview{min-height:145px}
        @keyframes showcaseCopyIn{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
        @keyframes showcasePreviewIn{from{opacity:0;transform:translateX(-10px) scale(.98)}to{opacity:1;transform:translateX(0) scale(1)}}
        @media(max-width:760px){.showcase-body,.dashboard-showcase .showcase-body{grid-template-columns:1fr;gap:12px;padding:13px 14px 15px}.showcase-preview{min-height:112px}.showcase-head{padding:13px 14px 0}.showcase-foot{padding:0 14px 13px}.team-showcase.login-showcase{margin:18px 0 14px}.dashboard-showcase .showcase-preview{min-height:125px}}
        @media(prefers-reduced-motion:reduce){.team-showcase *{animation:none!important;transition:none!important}}
      `;
      document.head.append(style);
    }
    const showcaseTranslations = {"استكشف منظومة متابعة الفريق":"Explore the Team Tracking System","عرض تفاعلي لأهم الشاشات والمميزات":"Interactive tour of key screens and features","عرض متحرك":"LIVE DEMO","متابعة لحظية":"Real-time Tracking","كل فريقك في صورة واحدة":"Your Entire Team at a Glance","تابع أعداد الموظفين وحالات التواجد ومؤشرات اليوم من لوحة قيادة موحدة.":"Track employee counts, attendance statuses, and daily indicators from one unified dashboard.","موظف":"Employees","في المكتب":"In Office","في الكليات":"At Faculties","التسجيل اليومي":"Daily Attendance","تسجيل واضح وسريع":"Simple, Fast Check-in","استعراض حالات المكتب والكلية والمنزل والإجازات، مع البحث والوصول السريع للموظف.":"Review office, faculty, home, and leave statuses, with quick employee search and access.","مكتب":"Office","كلية":"Faculty","منزل":"Home","متابعة الزيارات":"Visit Tracking","زيارات الكليات في مكانها":"Faculty Visits, Organized","نظّم جهات الزيارة وسجّل تفاصيل المتابعة واربط الملفات بالسجلات اليومية.":"Organize visit destinations, record follow-up details, and attach files to daily records.","زيارة":"Visits","جهة":"Destinations","ملف":"Files","التقارير والتحليلات":"Reports & Analytics","قرارات مبنية على بيانات":"Data-Driven Decisions","راجع التقارير اليومية والشهرية والفترات المخصصة، وقارن الأداء ومؤشرات الالتزام.":"Review daily, monthly, and custom-period reports, and compare performance and compliance indicators.","التزام":"Compliance","تقرير":"Reports","مؤشر":"Metrics","الشريحة السابقة":"Previous slide","الشريحة التالية":"Next slide"};
    const showcaseLang = () => localStorage.getItem("appLang")==="en" ? "en" : "ar";
    const showcaseText = value => showcaseLang()==="en" ? (showcaseTranslations[value]||value) : (Object.entries(showcaseTranslations).find(([,en])=>en===value)?.[0]||value);
    const slides = [
      {tag:"متابعة لحظية",title:"كل فريقك في صورة واحدة",desc:"تابع أعداد الموظفين وحالات التواجد ومؤشرات اليوم من لوحة قيادة موحدة.",a:"24",b:"18",c:"6",labels:["موظف","في المكتب","في الكليات"],bars:[82,64,38]},
      {tag:"التسجيل اليومي",title:"تسجيل واضح وسريع",desc:"استعراض حالات المكتب والكلية والمنزل والإجازات، مع البحث والوصول السريع للموظف.",a:"12",b:"8",c:"4",labels:["مكتب","كلية","منزل"],bars:[70,54,34]},
      {tag:"متابعة الزيارات",title:"زيارات الكليات في مكانها",desc:"نظّم جهات الزيارة وسجّل تفاصيل المتابعة واربط الملفات بالسجلات اليومية.",a:"16",b:"9",c:"7",labels:["زيارة","جهة","ملف"],bars:[88,58,42]},
      {tag:"التقارير والتحليلات",title:"قرارات مبنية على بيانات",desc:"راجع التقارير اليومية والشهرية والفترات المخصصة، وقارن الأداء ومؤشرات الالتزام.",a:"92%",b:"31",c:"4",labels:["التزام","تقرير","مؤشر"],bars:[92,76,48]}
    ];
    host.className = "team-showcase " + (mode === "login" ? "login-showcase" : "dashboard-showcase");
    host.innerHTML = '<div class="showcase-head"><div><strong data-showcase-heading></strong><small data-showcase-subheading></small></div><span class="showcase-live" data-showcase-live></span></div><div class="showcase-body"><div class="showcase-copy"><span class="showcase-kicker"></span><h3></h3><p></p></div><div class="showcase-preview"><div class="preview-top"><div class="preview-brand"><span class="preview-mark">◈</span> TEAM TRACKING</div><div class="preview-dots"><i></i><i></i><i></i></div></div><div class="preview-metrics"></div><div class="preview-lines"><div class="preview-line"><i></i></div><div class="preview-line"><i></i></div><div class="preview-line"><i></i></div></div></div></div><div class="showcase-foot"><div class="showcase-dots"></div><div class="showcase-arrows"><button type="button" data-prev aria-label="الشريحة السابقة">‹</button><button type="button" data-next aria-label="الشريحة التالية">›</button></div></div>';
    host.querySelector("[data-showcase-heading]").textContent=showcaseText("استكشف منظومة متابعة الفريق");
    host.querySelector("[data-showcase-subheading]").textContent=showcaseText("عرض تفاعلي لأهم الشاشات والمميزات");
    host.querySelector("[data-showcase-live]").textContent=showcaseText("عرض متحرك");
    host.dir=showcaseLang()==="en"?"ltr":"rtl";
    host.querySelector("[data-prev]").setAttribute("aria-label",showcaseText("الشريحة السابقة"));
    host.querySelector("[data-next]").setAttribute("aria-label",showcaseText("الشريحة التالية"));
    const kicker=host.querySelector(".showcase-kicker"), title=host.querySelector(".showcase-copy h3"), desc=host.querySelector(".showcase-copy p");
    const metrics=host.querySelector(".preview-metrics"), bars=host.querySelectorAll(".preview-line i"), dots=host.querySelector(".showcase-dots");
    let current=0,timer=null;
    slides.forEach((_,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","عرض الشريحة "+(i+1));b.addEventListener("click",()=>{show(i);start()});dots.append(b)});
    function show(index){
      current=(index+slides.length)%slides.length;const s=slides[current];
      kicker.textContent=showcaseText(s.tag);title.textContent=showcaseText(s.title);desc.textContent=showcaseText(s.desc);
      metrics.innerHTML=s.labels.map((label,i)=>'<div class="preview-metric"><b>'+[s.a,s.b,s.c][i]+'</b><span>'+showcaseText(label)+'</span></div>').join("");
      bars.forEach((bar,i)=>bar.style.width=s.bars[i]+"%");
      [...dots.children].forEach((dot,i)=>dot.setAttribute("aria-current",i===current?"true":"false"));
      host.querySelector(".showcase-copy").style.animation="none";host.querySelector(".showcase-preview").style.animation="none";
      requestAnimationFrame(()=>{host.querySelector(".showcase-copy").style.animation="";host.querySelector(".showcase-preview").style.animation=""});
    }
    const stop=()=>{if(timer){clearInterval(timer);timer=null}};
    const start=()=>{stop();if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)timer=setInterval(()=>show(current+1),5600)};
    host.querySelector("[data-prev]").addEventListener("click",()=>{show(current-1);start()});
    host.querySelector("[data-next]").addEventListener("click",()=>{show(current+1);start()});
    host.addEventListener("mouseenter",stop);host.addEventListener("mouseleave",start);
    host.addEventListener("focusin",stop);host.addEventListener("focusout",start);
    document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
    show(0);start();
    window.addEventListener("app-language-change",()=>{
      host.dir=showcaseLang()==="en"?"ltr":"rtl";
      host.querySelector("[data-showcase-heading]").textContent=showcaseText("استكشف منظومة متابعة الفريق");
      host.querySelector("[data-showcase-subheading]").textContent=showcaseText("عرض تفاعلي لأهم الشاشات والمميزات");
      host.querySelector("[data-showcase-live]").textContent=showcaseText("عرض متحرك");
      host.querySelector("[data-prev]").setAttribute("aria-label",showcaseText("الشريحة السابقة"));
      host.querySelector("[data-next]").setAttribute("aria-label",showcaseText("الشريحة التالية"));
      show(current);
    });
  }

  function addLogout() {
    const badge = document.getElementById("userBadge");
    const name = document.getElementById("currentUserName");
    const logout = document.getElementById("appLogout");
    if (badge && name) {
      name.textContent = auth?.fullName || auth?.username || "مستخدم";
      badge.style.display = "flex";
    }
    if (logout) {
      logout.style.display = "inline-flex";
      logout.onclick = async () => {
        if (!confirm("هل تريد تسجيل الخروج من النظام؟")) return;
        logout.disabled = true;
        try { await api("/api/data?action=logout", { method: "POST" }); }
        finally { location.reload(); }
      };
    }
  }

  const ready = authenticate().catch(error => {
    console.error("authentication_error", error);
    const d = overlay('<div style="' + box + '"><h2 style="margin:0">تعذر الاتصال</h2><div>لم نتمكن من الاتصال بقاعدة البيانات. تأكد من إعدادات Neon ثم أعد تحميل الصفحة.</div></div>');
    return false;
  });

  const snapOf = rows => ({ docs: rows.map(r => ({ id: r.id, exists: true, data: () => r.data })) });
  function coll(name) {
    const filters = [];
    let purpose = null;
    const query = async () => {
      const params = new URLSearchParams({ collection: name });
      if (purpose) params.set("purpose", purpose);
      filters.forEach(([op, value]) => params.set(op, value));
      const result = await api("/api/data?" + params.toString());
      return snapOf(result.docs || []);
    };
    const apiCollection = {
      purpose(value) { purpose = value; return apiCollection; },
      where(field, op, value) {
        if (name !== "records" || field !== "date" || !["==", ">=", "<="].includes(op)) throw new Error("استعلام غير مدعوم.");
        filters.push([op === "==" ? "date" : op === ">=" ? "from" : "to", value]);
        return apiCollection;
      },
      get: query,
      onSnapshot(callback, onError) {
        let active = true, busy = false, previous = "";
        const tick = async () => {
          if (!active || busy) return;
          busy = true;
          try {
            const snapshot = await query();
            const signature = JSON.stringify(snapshot.docs.map(d => [d.id, d.data()]));
            if (signature !== previous) { previous = signature; if (active) callback(snapshot); }
          } catch (error) { if (active && onError) onError(error); }
          finally { busy = false; }
        };
        tick();
        const timer = setInterval(tick, 8000);
        return () => { active = false; clearInterval(timer); };
      },
      doc(id) {
        return {
          async set(data) {
            await api("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ collection: name, id, operation: "set", data }) });
          },
          async update(patch) {
            await api("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ collection: name, id, operation: "update", patch }) });
          },
          async delete() {
            await api("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ collection: name, id, operation: "delete" }) });
          },
          async get() {
            const all = await query();
            const found = all.docs.find(d => d.id === id);
            return { id, exists: !!found, data: () => found ? found.data() : undefined };
          }
        };
      }
    };
    return apiCollection;
  }

  const db = { collection: coll };
  const assets = {
    async upload(file) {
      const form = new FormData();
      form.append("file", file, file.name || "document.docx");
      return api("/api/files", { method: "POST", body: form });
    },
    async delete(id) {
      await api("/api/files", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    }
  };
  const downloads = {
    save({ filename, data }) {
      return new Promise(resolve => {
        const blob = data instanceof Blob ? data : new Blob([data]);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve({ saved: true });
      });
    }
  };

  window.claude = {
    async use(name) {
      if (name === "downloads") return downloads;
      if (!(await ready)) return null;
      if (name === "db") return db;
      if (name === "assets") return assets;
      return null;
    }
  };
})();
