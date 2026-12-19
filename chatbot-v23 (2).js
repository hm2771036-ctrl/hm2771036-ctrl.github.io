(function () {
  const WORKER_URL = "https://brandmycareer.hassanmustapha216000.workers.dev/";

  const widgetHTML = `
  <style>
    :root {
      --bmc-accent: #2563eb;
      --bmc-accent-soft: rgba(37, 99, 235, 0.22);
      --bmc-bg: #ffffff;
      --bmc-bubble-bot: #f3f4f6;
      --bmc-text: #111827;
      --bmc-muted: #6b7280;
      --bmc-border: #e5e7eb;
    }

    /* Bottom-Left Floating Bubble */
    #bmc-chat-launcher {
      position: fixed; bottom: 24px; left: 24px; width: 60px; height: 60px;
      border-radius: 50%; background: var(--bmc-accent); color: #fff; border: none;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25); cursor: pointer; z-index: 9999;
      display: flex; align-items: center; justify-content: center; transition: transform 0.2s ease;
    }
    #bmc-chat-launcher:hover { transform: scale(1.06); }

    /* Larger Modern Chat Window */
    #bmc-chat-window {
      position: fixed; bottom: 96px; left: 24px; width: 420px; max-width: calc(100vw - 32px);
      height: 620px; max-height: calc(100vh - 115px); background: var(--bmc-bg);
      border: 1px solid var(--bmc-border); border-radius: 20px;
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.18); display: none;
      flex-direction: column; overflow: hidden; z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      transition: width 0.25s ease, height 0.25s ease;
    }
    #bmc-chat-window.open { display: flex; }
    #bmc-chat-window.expanded { width: 660px; height: 740px; }

    /* Header */
    .bmc-header {
      background: #ffffff; padding: 14px 16px; border-bottom: 1px solid var(--bmc-border);
      display: flex; align-items: center; justify-content: space-between; position: relative;
    }
    .bmc-header-left { display: flex; align-items: center; gap: 11px; }
    .bmc-avatar {
      width: 40px; height: 40px; border-radius: 10px; background: #111827; color: #ffffff;
      display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px;
    }
    .bmc-title h4 { margin: 0; font-size: 15px; font-weight: 700; color: var(--bmc-text); }
    .bmc-title span { font-size: 12px; color: var(--bmc-muted); display: block; margin-top: 1px; }
    .bmc-title span.offline { color: #dc2626; font-weight: 500; }
    .bmc-header-actions { display: flex; align-items: center; gap: 4px; }
    .bmc-icon-btn {
      background: transparent; border: none; color: var(--bmc-muted); width: 34px; height: 34px;
      border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 17px;
      transition: background 0.15s, color 0.15s;
    }
    .bmc-icon-btn:hover { background: #f3f4f6; color: var(--bmc-text); }
    .bmc-call-header-btn { color: #16a34a; }
    .bmc-call-header-btn:hover { background: #dcfce7; color: #15803d; }

    /* Three-Dot Menu */
    #bmc-menu-dropdown {
      position: absolute; top: 58px; right: 16px; width: 215px; background: #ffffff;
      border: 1px solid var(--bmc-border); border-radius: 14px;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.14); padding: 6px; display: none; flex-direction: column; z-index: 10001;
    }
    #bmc-menu-dropdown.show { display: flex; }
    .bmc-menu-item {
      background: transparent; border: none; padding: 10px 12px; border-radius: 10px;
      display: flex; align-items: center; gap: 10px; font-size: 13.5px; color: var(--bmc-text); cursor: pointer; text-align: left;
    }
    .bmc-menu-item:hover { background: #f3f4f6; }

    /* Search Bar */
    #bmc-search-bar {
      display: none; padding: 8px 16px; background: #f9fafb; border-bottom: 1px solid var(--bmc-border); gap: 8px; align-items: center;
    }
    #bmc-search-bar.show { display: flex; }
    #bmc-search-input { flex: 1; border: 1px solid var(--bmc-border); border-radius: 8px; padding: 6px 10px; font-size: 13px; outline: none; }

    /* Live Voice Call Overlay (ChatGPT-style: small bubble + what you say) */
    #bmc-call-overlay {
      position: absolute; inset: 0; z-index: 10005; display: none; flex-direction: column;
      align-items: center; justify-content: flex-start; text-align: center; color: #ffffff;
      padding: 24px 22px 26px; box-sizing: border-box; background: #0b0b0f;
    }
    #bmc-call-overlay.active { display: flex; }
    .bmc-call-top { display: flex; flex-direction: column; align-items: center; gap: 3px; }
    .bmc-call-name { font-size: 14px; font-weight: 600; color: #e5e7eb; letter-spacing: 0.2px; }
    .bmc-call-status { font-size: 13px; color: #9ca3af; min-height: 18px; }
    .bmc-call-time { font-size: 12px; color: #6b7280; font-variant-numeric: tabular-nums; }
    .bmc-call-stage { flex: 0 0 auto; width: 100%; display: flex; align-items: center; justify-content: center; padding: 16px 0 12px; }
    .bmc-orb {
      position: relative; width: 64px; height: 64px; border-radius: 50%; border: none; padding: 0;
      background: transparent; cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    .bmc-orb-core {
      position: absolute; inset: 0; border-radius: 50%; font-size: 0;
      background: radial-gradient(circle at 35% 30%, #ffffff 0%, #dbe7ff 42%, #7aa7ff 100%);
      box-shadow: 0 0 38px rgba(122, 167, 255, 0.45);
      transition: opacity 0.3s ease, box-shadow 0.3s ease;
    }
    .bmc-orb-ring {
      position: absolute; inset: -6px; border-radius: 50%; border: 2px solid rgba(255, 255, 255, 0.35); opacity: 0;
    }
    #bmc-call-overlay[data-state="listening"] .bmc-orb-ring { animation: bmcRing 2s ease-out infinite; }
    #bmc-call-overlay[data-state="listening"] .bmc-orb-ring.r2 { animation-delay: 1s; }
    #bmc-call-overlay[data-state="listening"] .bmc-orb-core { animation: bmcBreathe 2.4s ease-in-out infinite; }
    #bmc-call-overlay[data-state="thinking"] .bmc-orb-core { animation: bmcThink 1.1s ease-in-out infinite; }
    #bmc-call-overlay[data-state="speaking"] .bmc-orb-core {
      animation: bmcTalk 0.75s ease-in-out infinite; box-shadow: 0 0 52px rgba(160, 196, 255, 0.7);
    }
    #bmc-call-overlay[data-state="muted"] .bmc-orb-core,
    #bmc-call-overlay[data-state="idle"] .bmc-orb-core { opacity: 0.4; box-shadow: none; }
    @keyframes bmcRing { 0% { transform: scale(0.95); opacity: 0.6; } 100% { transform: scale(1.7); opacity: 0; } }
    @keyframes bmcBreathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
    @keyframes bmcThink { 0%, 100% { transform: scale(0.82); opacity: 0.65; } 50% { transform: scale(0.96); opacity: 1; } }
    @keyframes bmcTalk { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.22); } }
    .bmc-wave { display: none; }
    .bmc-call-captions { display: none; }
    .bmc-call-log {
      flex: 1; min-height: 0; width: 100%; overflow-y: auto; display: flex; flex-direction: column; gap: 8px;
      padding: 4px 2px 10px; box-sizing: border-box; text-align: left; -webkit-overflow-scrolling: touch;
    }
    .bmc-cl { max-width: 84%; padding: 9px 13px; font-size: 14.5px; line-height: 1.45; word-wrap: break-word; animation: bmcPop 0.18s ease-out; }
    .bmc-cl.user { align-self: flex-end; background: #2563eb; color: #ffffff; border-radius: 16px 16px 4px 16px; }
    .bmc-cl.bot { align-self: flex-start; background: #1f2937; color: #f3f4f6; border-radius: 16px 16px 16px 4px; }
    .bmc-cl.live { opacity: 0.7; }
    @keyframes bmcPop { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    .bmc-call-hint { font-size: 11.5px; color: #6b7280; margin: 6px 0 12px; }
    .bmc-call-controls { display: flex; gap: 28px; align-items: center; justify-content: center; }
    .bmc-call-ctrl-btn {
      width: 56px; height: 56px; border-radius: 50%; border: none; cursor: pointer; padding: 0;
      display: flex; align-items: center; justify-content: center; transition: transform 0.15s, background 0.2s;
    }
    .bmc-call-ctrl-btn:active { transform: scale(0.94); }
    #bmc-mute-btn { background: rgba(255, 255, 255, 0.12); color: #ffffff; }
    #bmc-mute-btn.muted { background: #f59e0b; color: #111827; }
    #bmc-mute-btn .bmc-slash { display: none; }
    #bmc-mute-btn.muted .bmc-slash { display: block; }
    #bmc-end-call-btn { background: #ef4444; color: #ffffff; }
    #bmc-end-call-btn svg { transform: rotate(135deg); }

    /* Messages Feed */
    #bmc-messages { flex: 1; padding: 18px; overflow-y: auto; background: #ffffff; display: flex; flex-direction: column; gap: 14px; }
    .bmc-intro-note { text-align: center; font-size: 12.5px; color: var(--bmc-muted); margin-bottom: 4px; }
    .bmc-msg-group { display: flex; flex-direction: column; max-width: 84%; }
    .bmc-msg-group.bot { align-self: flex-start; }
    .bmc-msg-group.user { align-self: flex-end; align-items: flex-end; }
    .bmc-msg { padding: 12px 15px; border-radius: 16px; font-size: 14.5px; line-height: 1.5; word-wrap: break-word; }
    .bmc-msg-group.bot .bmc-msg { background: var(--bmc-bubble-bot); color: var(--bmc-text); border-bottom-left-radius: 4px; }
    .bmc-msg-group.user .bmc-msg { background: var(--bmc-accent); color: #ffffff; border-bottom-right-radius: 4px; }
    .bmc-meta { font-size: 11.5px; color: var(--bmc-muted); margin-top: 5px; padding: 0 2px; }
    .bmc-msg img.bmc-chat-img { max-width: 100%; border-radius: 10px; margin-top: 6px; display: block; }
    .bmc-file-badge {
      display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.2);
      padding: 5px 10px; border-radius: 8px; font-size: 12.5px; margin-top: 4px;
    }

    /* Quick Chips */
    .bmc-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 6px 16px 8px; background: #ffffff; }
    .bmc-chip {
      background: #f9fafb; border: 1px solid var(--bmc-border); color: var(--bmc-text);
      border-radius: 999px; padding: 6px 12px; font-size: 12.5px; font-weight: 500; cursor: pointer;
    }
    .bmc-chip:hover { border-color: var(--bmc-accent); color: var(--bmc-accent); background: #eff6ff; }

    /* Attachment Preview Bar */
    #bmc-attachment-preview {
      display: none; align-items: center; justify-content: space-between;
      background: #f1f5f9; border-radius: 10px; padding: 6px 10px; margin-bottom: 6px;
      font-size: 12.5px; color: var(--bmc-text);
    }
    #bmc-attachment-preview.show { display: flex; }
    #bmc-remove-file { background: none; border: none; color: #ef4444; font-weight: bold; cursor: pointer; font-size: 16px; }

    /* Input Box */
    .bmc-input-wrapper { padding: 10px 16px 16px; background: #ffffff; }
    .bmc-input-box {
      border: 1.5px solid var(--bmc-accent); box-shadow: 0 0 0 3px var(--bmc-accent-soft);
      border-radius: 16px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; background: #ffffff;
    }
    #bmc-input {
      width: 100%; border: none; outline: none; font-size: 14.5px; font-family: inherit;
      resize: none; color: var(--bmc-text); min-height: 38px; max-height: 110px;
    }
    .bmc-input-footer { display: flex; align-items: center; justify-content: space-between; }
    .bmc-tool-row { display: flex; align-items: center; gap: 4px; }
    .bmc-tool-btn {
      background: transparent; border: none; cursor: pointer; color: var(--bmc-muted);
      width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center;
      transition: background 0.15s, color 0.15s;
    }
    .bmc-tool-btn:hover { background: #f3f4f6; color: var(--bmc-text); }
    #bmc-send-btn {
      width: 34px; height: 34px; border-radius: 50%; border: none; background: var(--bmc-accent);
      color: #ffffff; cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: transform 0.15s, background 0.15s;
    }
    #bmc-send-btn:hover { transform: scale(1.06); }

    /* ---- Isolation fixes: stop the website's own form/input/button styles
       (booking form CSS) from leaking into the chatbot ---- */
    #bmc-chat-window form#bmc-form {
      max-width: none; width: 100%; margin: 0; padding: 10px 16px 16px;
      background: #ffffff; border: none; border-radius: 0; box-shadow: none;
      box-sizing: border-box;
    }
    #bmc-chat-window form#bmc-form .bmc-input-box {
      box-sizing: border-box; width: 100%; margin: 0; padding: 10px 12px;
      background: #ffffff; border: 1.5px solid var(--bmc-accent);
      border-radius: 16px; box-shadow: 0 0 0 3px var(--bmc-accent-soft);
    }
    #bmc-chat-window form#bmc-form textarea#bmc-input {
      display: block; box-sizing: border-box; width: 100%; margin: 0; padding: 6px 4px;
      min-height: 40px; max-height: 110px; background: transparent; border: none;
      border-radius: 0; box-shadow: none; outline: none; color: #111827;
      font-size: 15px; line-height: 1.4; resize: none;
    }
    #bmc-chat-window form#bmc-form textarea#bmc-input:focus {
      background: transparent; border: none; box-shadow: none; outline: none;
    }
    #bmc-chat-window form#bmc-form textarea#bmc-input::placeholder { color: #9ca3af; opacity: 1; }
    #bmc-chat-window form#bmc-form .bmc-input-footer {
      display: flex; align-items: center; justify-content: space-between; margin: 0; padding: 0;
    }
    #bmc-chat-window form#bmc-form .bmc-tool-row { display: flex; align-items: center; gap: 4px; margin: 0; }
    #bmc-chat-window form#bmc-form button.bmc-tool-btn {
      display: flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; min-width: 36px; margin: 0; padding: 0;
      background: transparent; border: none; border-radius: 10px;
      color: #4b5563; font-size: 14px; font-weight: normal; box-shadow: none;
    }
    #bmc-chat-window form#bmc-form button.bmc-tool-btn:hover { background: #f3f4f6; color: #111827; }
    #bmc-chat-window form#bmc-form button.bmc-tool-btn svg { display: block; width: 20px; height: 20px; }
    #bmc-chat-window form#bmc-form button#bmc-send-btn {
      display: flex; align-items: center; justify-content: center;
      width: 38px; height: 38px; min-width: 38px; margin: 0; padding: 0;
      background: var(--bmc-accent); color: #ffffff; border: none; border-radius: 50%;
      box-shadow: 0 4px 10px rgba(37, 99, 235, 0.35); font-size: 14px; font-weight: normal;
    }
    #bmc-chat-window form#bmc-form button#bmc-send-btn:hover { background: #1d4ed8; transform: scale(1.06); }
    #bmc-chat-window form#bmc-form button#bmc-send-btn svg { display: block; width: 18px; height: 18px; }
    #bmc-chat-window form#bmc-form #bmc-attachment-preview {
      box-sizing: border-box; width: 100%; margin: 0 0 6px; padding: 6px 10px;
    }
    #bmc-chat-window form#bmc-form button#bmc-remove-file {
      display: block; width: auto; margin: 0; padding: 0 4px; background: none;
      border: none; color: #ef4444; font-size: 18px;
    }
    #bmc-chat-window input#bmc-search-input {
      box-sizing: border-box; width: auto; flex: 1; margin: 0; padding: 6px 10px;
      background: #ffffff; color: #111827; border: 1px solid var(--bmc-border);
      border-radius: 8px; box-shadow: none; font-size: 13px;
    }
    #bmc-chat-window form#bmc-form button.bmc-tool-btn.listening {
      background: #fee2e2; color: #dc2626; animation: bmcMicPulse 1.2s ease-in-out infinite;
    }
    @keyframes bmcMicPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.35); } 50% { box-shadow: 0 0 0 7px rgba(220, 38, 38, 0); } }
  </style>

  <!-- Bottom-Left Launcher -->
  <button id="bmc-chat-launcher" aria-label="Open BrandMyCareer Assistant">
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  </button>

  <!-- Chat Window -->
  <div id="bmc-chat-window">
    <!-- Voice Call Overlay -->
    <div id="bmc-call-overlay" data-state="idle">
      <div class="bmc-call-top">
        <div class="bmc-call-name">BrandMyCareer AI</div>
        <div class="bmc-call-status" id="bmc-call-status">Connecting...</div>
        <div class="bmc-call-time" id="bmc-call-timer">00:00</div>
      </div>
      <div class="bmc-call-stage">
        <button type="button" class="bmc-orb" id="bmc-orb" aria-label="Tap to talk or interrupt">
          <span class="bmc-orb-ring r1"></span>
          <span class="bmc-orb-ring r2"></span>
          <span class="bmc-orb-core"></span>
        </button>
        <div class="bmc-wave"><span></span><span></span><span></span><span></span><span></span></div>
      </div>
      <div class="bmc-call-log" id="bmc-call-log"></div>
      <div class="bmc-call-captions">
        <div class="bmc-cap-user" id="bmc-call-user-text"></div>
        <div class="bmc-cap-ai" id="bmc-call-ai-text"></div>
      </div>
      <div>
        <div class="bmc-call-hint">Tap the circle to interrupt or start talking</div>
        <div class="bmc-call-controls">
          <button type="button" class="bmc-call-ctrl-btn" id="bmc-mute-btn" title="Mute / Unmute" aria-label="Mute microphone">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
              <line x1="12" y1="19" x2="12" y2="23"></line>
              <line class="bmc-slash" x1="3" y1="3" x2="21" y2="21"></line>
            </svg>
          </button>
          <button type="button" class="bmc-call-ctrl-btn" id="bmc-end-call-btn" title="End call" aria-label="End call">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="bmc-header">
      <div class="bmc-header-left">
        <div class="bmc-avatar">HM</div>
        <div class="bmc-title">
          <h4>BrandMyCareer AI</h4>
          <span id="bmc-status-text">Hassan can also help</span>
        </div>
      </div>
      <div class="bmc-header-actions">
        <button class="bmc-icon-btn bmc-call-header-btn" id="bmc-start-call-top" title="Voice Call AI Agent" aria-label="Voice Call">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
          </svg>
        </button>
        <button class="bmc-icon-btn" id="bmc-menu-btn" aria-label="More options">•••</button>
        <button class="bmc-icon-btn" id="bmc-close-btn" aria-label="Close chat">&times;</button>
      </div>
      <div id="bmc-menu-dropdown">
        <button class="bmc-menu-item" id="bmc-expand-opt"><span>⤢</span> <span id="bmc-expand-label">Expand window</span></button>
        <button class="bmc-menu-item" id="bmc-search-opt"><span>🔍</span> <span>Search conversation</span></button>
        <button class="bmc-menu-item" id="bmc-download-opt"><span>⬇</span> <span>Download transcript</span></button>
        <button class="bmc-menu-item" id="bmc-clear-opt"><span>🗑</span> <span>Clear history</span></button>
      </div>
    </div>

    <!-- Search Bar -->
    <div id="bmc-search-bar">
      <input type="text" id="bmc-search-input" placeholder="Search messages..." />
      <button class="bmc-icon-btn" id="bmc-search-close" style="width:26px;height:26px;font-size:15px;">&times;</button>
    </div>

    <!-- Messages -->
    <div id="bmc-messages">
      <div class="bmc-intro-note">Ask anything, upload your CV, or start a voice call.</div>
      <div class="bmc-msg-group bot" data-static="1">
        <div class="bmc-msg">
          Hey, I'm BrandMyCareer AI 👋<br><br>
          Ask me anything about ATS CV revamps, cover letters, LinkedIn makeovers, or upload your current CV/screenshot for review.
        </div>
        <div class="bmc-meta">BrandMyCareer AI • Just now</div>
      </div>
    </div>

    <!-- Quick Chips -->
    <div class="bmc-chips">
      <button class="bmc-chip" data-q="What are your packages and prices?">Packages & Pricing</button>
      <button class="bmc-chip" data-q="How long does delivery take?">Turnaround Time</button>
      <button class="bmc-chip" data-q="I don't have an existing CV">No Existing CV?</button>
    </div>

    <!-- Input Box with Attach, Call & Send Arrow -->
    <form class="bmc-input-wrapper" id="bmc-form">
      <div class="bmc-input-box">
        <div id="bmc-attachment-preview">
          <span id="bmc-file-name"></span>
          <button type="button" id="bmc-remove-file" title="Remove file">&times;</button>
        </div>
        <textarea id="bmc-input" placeholder="Message or upload CV/image..." rows="1"></textarea>
        <input type="file" id="bmc-file-input" accept="image/*,.pdf,.doc,.docx,.txt" style="display:none;" />
        <div class="bmc-input-footer">
          <div class="bmc-tool-row">
            <!-- Attach File / Picture -->
            <button type="button" class="bmc-tool-btn" id="bmc-attach-btn" title="Attach image or CV file">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
              </svg>
            </button>
            <!-- Attach Picture Shortcut -->
            <button type="button" class="bmc-tool-btn" id="bmc-image-btn" title="Upload picture">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </button>
            <!-- Voice Typing (speech to text) -->
            <button type="button" class="bmc-tool-btn" id="bmc-mic-btn" title="Speak to type" aria-label="Voice typing">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="23"></line>
                <line x1="8" y1="23" x2="16" y2="23"></line>
              </svg>
            </button>
          </div>

          <!-- Clean Arrow Send Icon -->
          <button type="submit" id="bmc-send-btn" aria-label="Send message" title="Send">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="19" x2="12" y2="5"></line>
              <polyline points="5 12 12 5 19 12"></polyline>
            </svg>
          </button>
        </div>
      </div>
    </form>
  </div>`;

  document.body.insertAdjacentHTML("beforeend", widgetHTML);

  const launcher = document.getElementById("bmc-chat-launcher");
  const chatWindow = document.getElementById("bmc-chat-window");
  const closeBtn = document.getElementById("bmc-close-btn");
  const statusText = document.getElementById("bmc-status-text");
  const menuBtn = document.getElementById("bmc-menu-btn");
  const menuDropdown = document.getElementById("bmc-menu-dropdown");
  const expandOpt = document.getElementById("bmc-expand-opt");
  const expandLabel = document.getElementById("bmc-expand-label");
  const searchOpt = document.getElementById("bmc-search-opt");
  const searchBar = document.getElementById("bmc-search-bar");
  const searchInput = document.getElementById("bmc-search-input");
  const searchClose = document.getElementById("bmc-search-close");
  const downloadOpt = document.getElementById("bmc-download-opt");
  const form = document.getElementById("bmc-form");
  const input = document.getElementById("bmc-input");
  const messages = document.getElementById("bmc-messages");

  // File & Image Attachment Elements
  const fileInput = document.getElementById("bmc-file-input");
  const attachBtn = document.getElementById("bmc-attach-btn");
  const imageBtn = document.getElementById("bmc-image-btn");
  const attachmentPreview = document.getElementById("bmc-attachment-preview");
  const fileNameLabel = document.getElementById("bmc-file-name");
  const removeFileBtn = document.getElementById("bmc-remove-file");
  let selectedFile = null;

  // Voice Elements
  const callOverlay = document.getElementById("bmc-call-overlay");
  const startCallTop = document.getElementById("bmc-start-call-top");
  const micBtn = document.getElementById("bmc-mic-btn");
  const endCallBtn = document.getElementById("bmc-end-call-btn");
  const muteBtn = document.getElementById("bmc-mute-btn");
  const orbBtn = document.getElementById("bmc-orb");
  const callTimer = document.getElementById("bmc-call-timer");
  const callStatus = document.getElementById("bmc-call-status");
  const callUserText = document.getElementById("bmc-call-user-text");
  const callAiText = document.getElementById("bmc-call-ai-text");
  const callLog = document.getElementById("bmc-call-log");
  let callInterval = null;
  let callSeconds = 0;
  let isMuted = false;

  // Live Internet Connection Monitor
  function updateConnectionStatus() {
    if (navigator.onLine) {
      statusText.textContent = "Hassan can also help";
      statusText.classList.remove("offline");
    } else {
      statusText.textContent = "Offline — No internet connection";
      statusText.classList.add("offline");
    }
  }
  window.addEventListener("online", updateConnectionStatus);
  window.addEventListener("offline", updateConnectionStatus);
  updateConnectionStatus();

  launcher.addEventListener("click", () => {
    chatWindow.classList.toggle("open");
    if (chatWindow.classList.contains("open")) { input.focus(); prefetchGreeting(); }
  });
  closeBtn.addEventListener("click", () => chatWindow.classList.remove("open"));

  // Menu Actions
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    menuDropdown.classList.toggle("show");
  });
  document.addEventListener("click", () => menuDropdown.classList.remove("show"));

  expandOpt.addEventListener("click", () => {
    const isExpanded = chatWindow.classList.toggle("expanded");
    expandLabel.textContent = isExpanded ? "Shrink window" : "Expand window";
  });

  searchOpt.addEventListener("click", () => {
    searchBar.classList.add("show");
    searchInput.focus();
  });
  searchClose.addEventListener("click", () => {
    searchBar.classList.remove("show");
    searchInput.value = "";
    document.querySelectorAll(".bmc-msg-group").forEach(g => g.style.display = "flex");
  });
  searchInput.addEventListener("input", () => {
    const term = searchInput.value.toLowerCase();
    document.querySelectorAll(".bmc-msg-group").forEach(group => {
      const txt = group.innerText.toLowerCase();
      group.style.display = txt.includes(term) ? "flex" : "none";
    });
  });

  downloadOpt.addEventListener("click", () => {
    let lines = ["BrandMyCareer AI — Chat Transcript", "==================================", ""];
    document.querySelectorAll(".bmc-msg-group").forEach(group => {
      const sender = group.classList.contains("user") ? "You" : "BrandMyCareer AI";
      const body = group.querySelector(".bmc-msg").innerText.trim();
      lines.push(`[${sender}]:\n${body}\n`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "BrandMyCareer-Chat-Transcript.txt";
    a.click();
  });

  // File / Picture Handling
  attachBtn.addEventListener("click", () => {
    fileInput.accept = "image/*,.pdf,.doc,.docx,.txt";
    fileInput.click();
  });
  imageBtn.addEventListener("click", () => {
    fileInput.accept = "image/*";
    fileInput.click();
  });
  fileInput.addEventListener("change", () => {
    if (fileInput.files && fileInput.files[0]) {
      selectedFile = fileInput.files[0];
      fileNameLabel.textContent = "📎 " + selectedFile.name;
      attachmentPreview.classList.add("show");
    }
  });
  removeFileBtn.addEventListener("click", () => {
    selectedFile = null;
    fileInput.value = "";
    attachmentPreview.classList.remove("show");
  });

  // ===== Shared helpers =====
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let speechLang = "en-NG"; // Nigerian English. Falls back to en-US automatically if unsupported.
  let chatHistory = []; // { role: "user" | "model", text } so the AI remembers the conversation

  function escapeHtml(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function htmlToSpeech(html) {
    const d = document.createElement("div");
    d.innerHTML = String(html).replace(/<br\s*\/?>/gi, " ");
    let t = (d.textContent || "").trim();
    t = t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "");
    t = t.replace(/(?:₦|\bN)\s?(\d[\d,]*)/g, "$1 naira");
    t = t.replace(/\$\s?(\d[\d,]*)/g, "$1 dollars");
    t = t.replace(/\s+/g, " ").trim();
    return t;
  }

  let lastAudio = null; // ElevenLabs audio (base64 mp3) from the last voice reply

  // Ask the Worker to speak a fixed sentence (used for the call greeting). Returns base64 mp3 or null.
  async function fetchTtsAudio(text) {
    try {
      const fd = new FormData();
      fd.append("message", text);
      fd.append("mode", "tts");
      const res = await Promise.race([
        fetch(WORKER_URL, { method: "POST", body: fd }),
        new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 6000)),
      ]);
      if (!res.ok) return null;
      const data = await res.json();
      return data.audio || null;
    } catch (e) {
      return null;
    }
  }

  const GREETING = "Hi, I'm BrandMyCareer AI. How can I help you today?";
  let greetingAudioP = null;
  function prefetchGreeting() {
    if (!greetingAudioP && WORKER_URL) greetingAudioP = fetchTtsAudio(GREETING);
  }

  // One place that talks to your backend (text chat AND voice call use it)
  async function askBackend(text, file, mode, onDelta) {
    const fd = new FormData();
    fd.append("message", text);
    if (file) fd.append("file", file);
    fd.append("history", JSON.stringify(chatHistory.slice(-12)));
    if (mode) fd.append("mode", mode);
    fd.append("stream", "1");
    const res = await fetch(WORKER_URL, { method: "POST", body: fd });
    if (!res.ok) throw new Error("Server error");

    const ct = res.headers.get("content-type") || "";

    // Streamed reply: {"delta":"..."} lines, then {"done":true,"reply":"<html>"}
    if (res.body && ct.includes("ndjson")) {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let acc = "";
      let finalHtml = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          let ev;
          try { ev = JSON.parse(line); } catch (e) { continue; }
          if (ev.delta) {
            acc += ev.delta;
            if (onDelta) onDelta(escapeHtml(acc).replace(/\n/g, "<br>"));
          }
          if (ev.done && ev.reply) finalHtml = ev.reply;
        }
      }
      const html = finalHtml || escapeHtml(acc).replace(/\n/g, "<br>") || "Sorry, I couldn't get a response right now.";
      chatHistory.push({ role: "user", text: text || "[sent a file]" });
      chatHistory.push({ role: "model", text: htmlToSpeech(html) });
      if (chatHistory.length > 24) chatHistory = chatHistory.slice(-24);
      return html;
    }

    const data = await res.json();
    lastAudio = data.audio || null;
    const html = data.reply || "Sorry, I couldn't get a response right now.";
    chatHistory.push({ role: "user", text: text || "[sent a file]" });
    chatHistory.push({ role: "model", text: htmlToSpeech(html) });
    if (chatHistory.length > 24) chatHistory = chatHistory.slice(-24);
    return html;
  }

  // ===== Voice typing (mic button in the message box) =====
  let dictRec = null;
  let dictActive = false;

  function stopDictation() {
    dictActive = false;
    micBtn.classList.remove("listening");
    input.placeholder = "Message or upload CV/image...";
    if (dictRec) {
      const r = dictRec;
      dictRec = null;
      try { r.stop(); } catch (e) {}
    }
  }

  function startDictation() {
    if (!SpeechRec) {
      addMessage("Voice typing is not supported in this browser. Please open this site in Google Chrome.", "bot");
      return;
    }
    if (callOverlay.classList.contains("active")) return;
    dictActive = true;
    micBtn.classList.add("listening");
    input.placeholder = "Listening... speak now";
    let emptyRounds = 0;

    const runRound = () => {
      if (!dictActive) return;
      const base = input.value ? input.value.replace(/\s+$/, "") + " " : "";
      let finalText = "";
      let gotSomething = false;
      const rec = new SpeechRec();
      dictRec = rec;
      rec.lang = speechLang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        gotSomething = true;
        input.value = base + finalText + interim;
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          stopDictation();
          addMessage("Microphone access is blocked. Tap the lock icon in your browser address bar, allow the microphone, then try again.", "bot");
        } else if (e.error === "language-not-supported" && speechLang !== "en-US") {
          speechLang = "en-US";
        }
      };
      rec.onend = () => {
        if (dictRec !== rec) return;
        dictRec = null;
        if (!dictActive) return;
        if (gotSomething) emptyRounds = 0; else emptyRounds++;
        if (emptyRounds >= 2) { stopDictation(); return; }
        runRound();
      };
      try { rec.start(); } catch (err) { stopDictation(); }
    };
    runRound();
  }

  micBtn.addEventListener("click", () => {
    if (dictActive) stopDictation(); else startDictation();
  });

  // ===== Voice call (speak -> AI thinks -> AI speaks back) =====
  let callActive = false;
  let callRec = null;
  let isBusy = false;
  let ttsId = 0;
  let silentRounds = 0;
  const DEBUG_VOICE = false; // shows a small [voice ...] note on screen if ElevenLabs audio fails. Set to false when everything works.

  // ----- Conversation shown on the call screen (you on the right, the bot on the left) -----
  function logBubble(kind, text) {
    const el = document.createElement("div");
    el.className = "bmc-cl " + kind;
    el.textContent = text || "";
    callLog.appendChild(el);
    callLog.scrollTo({ top: callLog.scrollHeight, behavior: "smooth" });
    return el;
  }
  function growBubble(el, more) {
    const nearBottom = callLog.scrollHeight - callLog.scrollTop - callLog.clientHeight < 90;
    el.textContent += (el.textContent ? " " : "") + more;
    if (nearBottom) callLog.scrollTo({ top: callLog.scrollHeight, behavior: "smooth" });
  }
  function addChatNote(text) {
    const n = document.createElement("div");
    n.className = "bmc-intro-note";
    n.textContent = text;
    messages.appendChild(n);
    messages.scrollTop = messages.scrollHeight;
  }

  function setCallState(state, text) {
    callOverlay.setAttribute("data-state", state);
    const labels = { listening: "Listening...", thinking: "Thinking...", speaking: "Speaking...", muted: "Muted", idle: "Tap the circle to talk" };
    callStatus.textContent = text || labels[state] || "";
  }

  // ===== ElevenLabs audio: ONE shared <audio> element, unlocked by a tap =====
  const ttsEl = new Audio();
  ttsEl.preload = "auto";
  let ttsUrl = null;         // current blob URL (so we can revoke it)
  let audioUnlocked = false;

  // Tiny silent WAV. Playing it inside a tap lets later play() calls work (autoplay policy).
  const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

  function unlockAudio() {
    if (audioUnlocked) return;
    try {
      ttsEl.src = SILENT_WAV;
      const p = ttsEl.play();
      if (p && typeof p.then === "function") {
        p.then(() => { ttsEl.pause(); audioUnlocked = true; }).catch(() => {});
      } else {
        audioUnlocked = true;
      }
    } catch (e) {}
  }

  function revokeTtsUrl() {
    if (ttsUrl) { try { URL.revokeObjectURL(ttsUrl); } catch (e) {} ttsUrl = null; }
  }

  // Plays a raw base64 MP3. Resolves when it finishes, rejects on error.
  function playBase64Mp3(b64) {
    return new Promise((resolve, reject) => {
      try {
        const bin = atob(b64);
        const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
        const blob = new Blob([bytes], { type: "audio/mpeg" });
        revokeTtsUrl();
        ttsUrl = URL.createObjectURL(blob);
        ttsEl.onplaying = () => setCallState("speaking");
        ttsEl.onended = () => { ttsEl.onended = ttsEl.onerror = null; revokeTtsUrl(); resolve(); };
        ttsEl.onerror = () => {
          const err = new Error("Audio element error " + (ttsEl.error ? ttsEl.error.code : ""));
          console.error("Voice playback error:", ttsEl.error || err);
          ttsEl.onended = ttsEl.onerror = null;
          revokeTtsUrl();
          reject(err);
        };
        ttsEl.src = ttsUrl;
        const p = ttsEl.play();
        if (p && typeof p.catch === "function") {
          p.catch((err) => {
            console.error("Voice play() blocked or failed:", err);
            ttsEl.onended = ttsEl.onerror = null;
            revokeTtsUrl();
            reject(err);
          });
        }
      } catch (err) {
        console.error("Voice decode error:", err);
        reject(err);
      }
    });
  }

  let voiceAbort = null; // lets us cancel the streaming reply (interrupt / end call)

  function stopSpeaking() {
    ttsId++;
    if (voiceAbort) { try { voiceAbort.abort(); } catch (e) {} voiceAbort = null; }
    ttsEl.onplaying = ttsEl.onended = ttsEl.onerror = null;
    try { ttsEl.pause(); ttsEl.currentTime = 0; } catch (e) {}
    revokeTtsUrl();
  }

  // Speak the reply with ElevenLabs audio. No robotic browser voice.
  function speak(text, onDone, audioB64) {
    const myId = ++ttsId;
    ttsEl.onplaying = ttsEl.onended = ttsEl.onerror = null;
    try { ttsEl.pause(); } catch (e) {}
    const finish = (note) => {
      if (myId !== ttsId || !callActive) return;
      if (note && DEBUG_VOICE) callAiText.textContent = (text || "") + "  [voice: " + note + "]";
      if (onDone) onDone();
    };
    if (!audioB64) {
      console.error("No audio returned for this reply");
      finish("no audio from server");
      return;
    }
    setCallState("speaking");
    playBase64Mp3(audioB64)
      .then(() => finish())
      .catch((err) => finish((err && (err.name || err.message)) || "playback failed"));
  }

  function stopListening() {
    if (callRec) {
      const r = callRec;
      callRec = null;
      try { r.abort(); } catch (e) {}
    }
  }

  function callFail(msg) {
    stopListening();
    stopSpeaking();
    isBusy = false;
    setCallState("idle", msg);
  }

  function listen() {
    if (!callActive || isBusy) return;
    if (isMuted) { setCallState("muted", "Muted. Tap the mic to talk"); return; }
    stopListening();
    const rec = new SpeechRec();
    callRec = rec;
    rec.lang = speechLang;
    rec.interimResults = true;
    rec.continuous = false;
    let heard = "";
    let liveBubble = null;
    setCallState("listening");
    callUserText.textContent = "";
    rec.onresult = (e) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      heard = t.trim();
      callUserText.textContent = heard;
      if (!heard) return;
      if (!liveBubble) { liveBubble = logBubble("user", ""); liveBubble.classList.add("live"); }
      liveBubble.textContent = heard;
      callLog.scrollTo({ top: callLog.scrollHeight });
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        callFail("Microphone blocked. Allow it in your browser settings.");
      } else if (e.error === "language-not-supported" && speechLang !== "en-US") {
        speechLang = "en-US";
      }
    };
    rec.onend = () => {
      if (callRec !== rec) return;
      callRec = null;
      if (!callActive) return;
      if (heard) { silentRounds = 0; if (liveBubble) liveBubble.classList.remove("live"); respond(heard); return; }
      silentRounds++;
      if (silentRounds >= 3) { setCallState("idle", "I can't hear you. Tap the circle to talk"); return; }
      listen();
    };
    try { rec.start(); } catch (err) { callFail("Could not start the microphone."); }
  }

  // Ask the Worker for a voice reply. It streams one sentence at a time: {text, audio}
  async function readVoiceStream(text, ctrl, onItem) {
    const fd = new FormData();
    fd.append("message", text);
    fd.append("history", JSON.stringify(chatHistory.slice(-12)));
    fd.append("mode", "voice");
    const res = await fetch(WORKER_URL, { method: "POST", body: fd, signal: ctrl.signal });
    if (!res.ok) throw new Error("Server error");
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json") || !res.body) {
      const data = await res.json();
      onItem({ text: htmlToSpeech(data.reply || ""), audio: data.audio || null });
      return;
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        try {
          const o = JSON.parse(line);
          if (o.text) onItem({ text: o.text, audio: o.audio || null });
        } catch (e) {}
      }
    }
  }

  async function respond(text) {
    isBusy = true;
    setCallState("thinking");
    callUserText.textContent = text;
    callAiText.textContent = "";
    addMessage(escapeHtml(text), "user");

    const myId = ++ttsId;
    const ctrl = new AbortController();
    voiceAbort = ctrl;
    const alive = () => myId === ttsId && callActive;
    const aborted = new Promise((r) => ctrl.signal.addEventListener("abort", r));

    const queue = [];
    let streamDone = false;
    let wake = null;
    const notify = () => { if (wake) { const w = wake; wake = null; w(); } };
    let fullText = "";
    let botBubble = null;
    let callBubble = null;

    const onItem = (item) => {
      if (!alive()) return;
      if (item.text) {
        fullText += (fullText ? " " : "") + item.text;
        if (!botBubble) botBubble = addMessage("", "bot");
        botBubble.innerHTML += (botBubble.innerHTML ? " " : "") + escapeHtml(item.text);
        messages.scrollTop = messages.scrollHeight;
        if (!callBubble) callBubble = logBubble("bot", item.text);
        else growBubble(callBubble, item.text);
      }
      isBusy = false; // first sentence arrived, the user can interrupt now
      queue.push(item);
      notify();
    };

    // Reader: collects sentences from the Worker while we are already playing the first ones
    readVoiceStream(text, ctrl, onItem)
      .catch((err) => {
        if (!alive()) return;
        console.error("Voice stream failed:", err);
        if (!fullText) onItem({ text: "Sorry, I could not reach the server. Please try again.", audio: null });
      })
      .then(() => { streamDone = true; notify(); });

    // Player: speaks each sentence in order, then goes back to listening
    while (alive()) {
      if (!queue.length) {
        if (streamDone) break;
        await Promise.race([new Promise((r) => { wake = r; }), aborted]);
        continue;
      }
      const item = queue.shift();
      if (item.audio) {
        try { await Promise.race([playBase64Mp3(item.audio), aborted]); }
        catch (e) { console.error("Sentence playback failed:", e); }
      }
    }

    if (voiceAbort === ctrl) voiceAbort = null;
    if (fullText) {
      chatHistory.push({ role: "user", text });
      chatHistory.push({ role: "model", text: fullText });
      if (chatHistory.length > 24) chatHistory = chatHistory.slice(-24);
    }
    if (alive()) { isBusy = false; listen(); }
  }

  function startVoiceCall() {
    unlockAudio(); // must run inside the tap, before any await
    if (!navigator.onLine) {
      addMessage("⚠️ Internet connection required to start a voice call with BrandMyCareer AI.", "bot");
      return;
    }
    if (!SpeechRec) {
      addMessage("Voice calls need Google Chrome (or another browser that supports speech). Please open this site in Chrome.", "bot");
      return;
    }
    if (!WORKER_URL) {
      addMessage("🔌 Live AI server is not connected yet.", "bot");
      return;
    }
    if (dictActive) stopDictation();
    callActive = true;
    isBusy = false;
    isMuted = false;
    silentRounds = 0;
    muteBtn.classList.remove("muted");
    callUserText.textContent = "";
    callAiText.textContent = "";
    callLog.innerHTML = "";
    addChatNote("📞 Voice call started");
    callOverlay.classList.add("active");
    callSeconds = 0;
    callTimer.textContent = "00:00";
    setCallState("thinking", "Connecting...");

    clearInterval(callInterval);
    callInterval = setInterval(() => {
      callSeconds++;
      const mins = String(Math.floor(callSeconds / 60)).padStart(2, "0");
      const secs = String(callSeconds % 60).padStart(2, "0");
      callTimer.textContent = `${mins}:${secs}`;
    }, 1000);

    const greeting = GREETING;
    callAiText.textContent = greeting;
    logBubble("bot", greeting);
    addMessage(escapeHtml(greeting), "bot");
    (greetingAudioP || fetchTtsAudio(greeting))
      .then((audio) => audio || fetchTtsAudio(greeting))
      .then((audio) => {
        if (!callActive) return;
        speak(greeting, () => { listen(); }, audio);
      });
  }

  function endVoiceCall() {
    const wasActive = callActive;
    const secs = callSeconds;
    callActive = false;
    isBusy = false;
    stopSpeaking();
    stopListening();
    clearInterval(callInterval);
    callOverlay.classList.remove("active");
    setCallState("idle");
    if (wasActive) {
      const mm = String(Math.floor(secs / 60)).padStart(2, "0");
      const ss = String(secs % 60).padStart(2, "0");
      addChatNote("📞 Voice call ended • " + mm + ":" + ss);
      messages.scrollTop = messages.scrollHeight;
    }
  }

  // Tap the circle: interrupt the AI, or start listening again
  orbBtn.addEventListener("click", () => {
    unlockAudio();
    if (!callActive) return;
    const state = callOverlay.getAttribute("data-state");
    if (state === "speaking") {
      stopSpeaking();
      silentRounds = 0;
      listen();
    } else if (state === "idle" || state === "muted") {
      if (isMuted) { isMuted = false; muteBtn.classList.remove("muted"); }
      silentRounds = 0;
      listen();
    }
  });

  startCallTop.addEventListener("click", startVoiceCall);
  endCallBtn.addEventListener("click", endVoiceCall);
  muteBtn.addEventListener("click", () => {
    unlockAudio();
    isMuted = !isMuted;
    muteBtn.classList.toggle("muted", isMuted);
    if (!callActive) return;
    if (isMuted) {
      stopListening();
      if (callOverlay.getAttribute("data-state") === "listening") setCallState("muted", "Muted. Tap the mic to talk");
    } else if (!isBusy && callOverlay.getAttribute("data-state") !== "speaking") {
      silentRounds = 0;
      listen();
    }
  });

  // Send on Enter
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.dispatchEvent(new Event("submit"));
    }
  });

  function addMessage(htmlContent, sender) {
    const group = document.createElement("div");
    group.className = `bmc-msg-group ${sender}`;
    group.setAttribute("data-t", String(Date.now()));
    const label = sender === "bot" ? "BrandMyCareer AI • Just now" : "You • Just now";
    group.innerHTML = `<div class="bmc-msg">${htmlContent}</div><div class="bmc-meta">${label}</div>`;
    messages.appendChild(group);
    messages.scrollTop = messages.scrollHeight;
    return group.querySelector(".bmc-msg");
  }

  async function handleSend(userText) {
    const trimmed = userText.trim();
    if (!trimmed && !selectedFile) return;

    let userHTML = trimmed ? trimmed.replace(/\n/g, "<br>") : "";
    const fileToSend = selectedFile;

    if (fileToSend) {
      if (fileToSend.type.startsWith("image/")) {
        const imgURL = URL.createObjectURL(fileToSend);
        userHTML += `<img src="${imgURL}" class="bmc-chat-img" alt="Uploaded image" />`;
      } else {
        userHTML += `<div class="bmc-file-badge">📄 ${fileToSend.name}</div>`;
      }
    }

    addMessage(userHTML, "user");
    input.value = "";
    selectedFile = null;
    fileInput.value = "";
    attachmentPreview.classList.remove("show");

    // Strictly block replies if offline
    if (!navigator.onLine) {
      addMessage("⚠️ You are currently offline. Please connect to the internet to chat with BrandMyCareer AI.", "bot");
      return;
    }

    if (!WORKER_URL) {
      addMessage("🔌 Live AI server is not connected yet. Once we add your backend URL, I will process your messages, images, and CVs here.", "bot");
      return;
    }

    const botBubble = addMessage("Thinking...", "bot");

    try {
      botBubble.innerHTML = await askBackend(trimmed, fileToSend, "", (html) => {
      botBubble.innerHTML = html;
      messages.scrollTop = messages.scrollHeight;
    });
    } catch (err) {
      botBubble.innerHTML = "⚠️ Unable to reach the server. Please check your internet connection and try again.";
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    handleSend(input.value);
  });

  document.querySelectorAll(".bmc-chip").forEach((chip) => {
    chip.addEventListener("click", () => handleSend(chip.getAttribute("data-q")));
  });

  // ===== Saved chat history (each visitor sees their own, kept in their browser) =====
  const STORE_KEY = "bmc_chat_v1";
  const MAX_SAVED = 80;
  const clearOpt = document.getElementById("bmc-clear-opt");

  function saveChat() {
    try {
      const items = [];
      messages.querySelectorAll(".bmc-msg-group").forEach((g) => {
        if (g.getAttribute("data-static")) return;
        const body = g.querySelector(".bmc-msg");
        if (!body) return;
        const plain = (body.textContent || "").trim();
        if (!plain && !body.querySelector("img")) return;
        if (plain === "Thinking...") return;
        const html = body.innerHTML.replace(/<img[^>]*>/gi, "📷 Image").trim();
        items.push({ s: g.classList.contains("user") ? "user" : "bot", h: html, t: g.getAttribute("data-t") || String(Date.now()) });
      });
      localStorage.setItem(STORE_KEY, JSON.stringify({ items: items.slice(-MAX_SAVED), history: chatHistory.slice(-24) }));
    } catch (e) {}
  }

  function restoreChat() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      (data.items || []).forEach((it) => {
        const group = document.createElement("div");
        group.className = `bmc-msg-group ${it.s === "user" ? "user" : "bot"}`;
        group.setAttribute("data-t", String(it.t));
        const when = new Date(Number(it.t)).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
        const label = (it.s === "user" ? "You" : "BrandMyCareer AI") + " • " + when;
        group.innerHTML = `<div class="bmc-msg">${it.h}</div><div class="bmc-meta">${label}</div>`;
        messages.appendChild(group);
      });
      if (Array.isArray(data.history)) chatHistory = data.history;
      messages.scrollTop = messages.scrollHeight;
    } catch (e) {}
  }

  restoreChat();
  let saveTimer = null;
  new MutationObserver(() => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveChat, 400);
  }).observe(messages, { childList: true, subtree: true, characterData: true });
  window.addEventListener("pagehide", saveChat);

  clearOpt.addEventListener("click", () => {
    if (!confirm("Clear your saved chat history on this device?")) return;
    messages.querySelectorAll(".bmc-msg-group").forEach((g) => { if (!g.getAttribute("data-static")) g.remove(); });
    chatHistory = [];
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  });
})();
