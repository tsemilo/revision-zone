(function () {
  // Paste your Google Apps Script Web App URL below once deployed:
  const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby88BahFw8ys7T43ckVEqOJ2ObbwjuTMzOqaTjb6L1GZmdT_jEpKfUBcSQZ2vnRJ-qDHg/exec";

  const STORAGE_KEY = "rz_student_attendance_v1";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { profile: null, completed: {} };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById("rz-checkin-style")) return;
    const style = document.createElement("style");
    style.id = "rz-checkin-style";
    style.textContent = `
      .rz-checkin-card {
        max-width: 720px;
        margin: 0 auto 22px;
        background: #FFFBEB;
        border: 3px dashed #F5B700;
        border-radius: 22px;
        padding: 18px 22px;
        text-align: center;
      }
      .rz-checkin-card.rz-locked {
        background: #FFF5F5;
        border-color: #FCA5A5;
      }
      .rz-checkin-card.rz-done {
        background: #F0FDF4;
        border: 3px solid #86EFAC;
      }
      .rz-checkin-title {
        font-size: 1.18rem;
        font-weight: 900;
        margin: 0 0 10px;
        color: #2E3440;
      }
      .rz-checkin-row {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .rz-input, .rz-select {
        padding: 10px 14px;
        border-radius: 14px;
        border: 2px solid #CBD5E1;
        font-family: inherit;
        font-size: 1.02rem;
        font-weight: 800;
        color: #2E3440;
        background: #fff;
      }
      .rz-input { min-width: 210px; }
      .rz-input:focus, .rz-select:focus {
        outline: none;
        border-color: #3C7A89;
      }
      .rz-checkin-btn {
        background: linear-gradient(135deg, #22C55E, #16A34A);
        color: #fff;
        border: none;
        border-radius: 999px;
        padding: 11px 24px;
        font-family: inherit;
        font-size: 1.08rem;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 6px 16px rgba(22, 163, 74, 0.28);
        transition: transform 0.15s ease;
      }
      .rz-checkin-btn:hover:not(:disabled) { transform: translateY(-2px); }
      .rz-checkin-btn:disabled { opacity: 0.65; cursor: default; }
      .rz-checkin-msg {
        margin-top: 10px;
        font-size: 0.98rem;
        font-weight: 800;
        color: #166534;
      }
      .rz-checkin-err {
        margin-top: 8px;
        font-size: 0.95rem;
        font-weight: 800;
        color: #DC2626;
      }
    `;
    document.head.appendChild(style);
  }

  function buildStampSvg(color) {
    const c = color || "#1E293B";
    return `
      <svg viewBox="0 0 120 120" width="84" height="84" aria-label="GOOD JOB stamp">
        <circle cx="60" cy="60" r="56" fill="rgba(255,255,255,0.92)" stroke="${c}" stroke-width="3.5"/>
        <circle cx="60" cy="60" r="50" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="4 2"/>
        <circle cx="60" cy="60" r="35" fill="none" stroke="${c}" stroke-width="1.5"/>
        <defs>
          <path id="rzTopArc" d="M 18,60 A 42,42 0 1,1 102,60" />
          <path id="rzBotArc" d="M 102,62 A 42,42 0 1,1 18,62" />
        </defs>
        <text fill="${c}" font-size="11.5" font-weight="900" font-family="Nunito, Arial, sans-serif" letter-spacing="0.6">
          <textPath href="#rzTopArc" startOffset="50%" text-anchor="middle">Your teacher says</textPath>
        </text>
        <text fill="${c}" font-size="10.2" font-weight="800" font-family="Nunito, Arial, sans-serif" letter-spacing="0.5">
          <textPath href="#rzBotArc" startOffset="50%" text-anchor="middle">Keep up the great work</textPath>
        </text>
        <text x="60" y="42" text-anchor="middle" fill="${c}" font-size="11">★ ★ ★</text>
        <rect x="7" y="47" width="106" height="25" rx="4" fill="#fff" stroke="${c}" stroke-width="2"/>
        <text x="60" y="65" text-anchor="middle" fill="${c}" font-size="16" font-weight="900" font-family="Nunito, Arial, sans-serif">GOOD JOB!</text>
        <text x="60" y="85" text-anchor="middle" fill="${c}" font-size="11">★ ★ ★</text>
      </svg>
    `;
  }

  function renderCheckin(opts) {
    injectStyles();
    const summaryScreen = document.getElementById("screen-summary");
    if (!summaryScreen) return;

    const inner = summaryScreen.querySelector(".summary-screen") || summaryScreen;
    let box = document.getElementById("rzCheckinBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "rzCheckinBox";
      const mantra = inner.querySelector(".mantra-card");
      if (mantra && mantra.nextSibling) {
        inner.insertBefore(box, mantra.nextSibling);
      } else {
        inner.appendChild(box);
      }
    }

    const score = Number(opts.score || 0);
    const total = Number(opts.total || 5);
    const passMin = 3;

    if (score < passMin) {
      box.className = "rz-checkin-card rz-locked";
      box.innerHTML = `
        <div class="rz-checkin-title">🔒 答對 ${passMin} 題或以上即可「簽到領印章 ✅」！</div>
        <div style="font-weight:800; color:#7F1D1D;">先點「📖 Read Tips」看一次重點，再按「🔄 Play Again」挑戰吧！</div>
      `;
      return;
    }

    const state = loadState();
    const defaultClass = (state.profile && state.profile.className) || (opts.grade === "P.2" ? "2B" : "6D");
    const defaultNo = (state.profile && state.profile.classNo) || "";
    const defaultName = (state.profile && state.profile.name) || "";

    let noOptions = `<option value="">座號</option>`;
    for (let n = 1; n <= 35; n++) {
      noOptions += `<option value="${n}" ${String(defaultNo) === String(n) ? "selected" : ""}>No. ${n}</option>`;
    }

    box.className = "rz-checkin-card";
    box.innerHTML = `
      <div class="rz-checkin-title">🎉 達標了（${score} / ${total}）！選擇班別、座號並輸入英文名領印章：</div>
      <div class="rz-checkin-row">
        <select id="rzClassSelect" class="rz-select" aria-label="Class">
          <option value="2B" ${defaultClass === "2B" ? "selected" : ""}>2B (P.2)</option>
          <option value="6D" ${defaultClass === "6D" ? "selected" : ""}>6D (P.6)</option>
        </select>
        <select id="rzNoSelect" class="rz-select" aria-label="Class Number">${noOptions}</select>
        <input id="rzNameInput" class="rz-input" type="text" maxlength="30" placeholder="英文名 (English Name)" value="${defaultName.replace(/"/g, "&quot;")}" />
        <button id="rzCheckinBtn" class="rz-checkin-btn" type="button">簽到領印章 ✅</button>
      </div>
      <div id="rzCheckinFeedback"></div>
    `;

    document.getElementById("rzCheckinBtn").addEventListener("click", async function () {
      const cls = document.getElementById("rzClassSelect").value;
      const classNo = document.getElementById("rzNoSelect").value;
      const name = document.getElementById("rzNameInput").value.trim();
      const fb = document.getElementById("rzCheckinFeedback");
      const btn = document.getElementById("rzCheckinBtn");

      if (!classNo) {
        fb.className = "rz-checkin-err";
        fb.textContent = "請先選擇你的座號喔！";
        document.getElementById("rzNoSelect").focus();
        return;
      }

      if (!name) {
        fb.className = "rz-checkin-err";
        fb.textContent = "請先輸入你的英文名喔！";
        document.getElementById("rzNameInput").focus();
        return;
      }

      btn.disabled = true;
      btn.textContent = "記錄中...";

      const grade = cls === "2B" ? "P.2" : "P.6";
      const current = loadState();
      current.profile = { className: cls, classNo: classNo, grade: grade, name: name };
      current.completed[opts.unitId] = {
        className: cls,
        classNo: classNo,
        grade: grade,
        score: score,
        total: total,
        date: new Date().toISOString().slice(0, 10)
      };
      saveState(current);

      if (APPS_SCRIPT_URL) {
        try {
          await fetch(APPS_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              className: cls,
              classNo: classNo,
              grade: grade,
              name: name,
              unitId: opts.unitId,
              unitTitle: opts.unitTitle,
              score: `${score} / ${total}`
            })
          });
        } catch (e) {
          // Local stamp is still saved; network errors won't block student UI
        }
      }

      box.className = "rz-checkin-card rz-done";
      box.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:center; gap:16px; flex-wrap:wrap;">
          <div style="transform:rotate(-8deg);">${buildStampSvg(grade === "P.2" ? "#D9483B" : "#1E6F7D")}</div>
          <div style="text-align:left;">
            <div class="rz-checkin-title" style="color:#14532D; margin-bottom:4px;">✅ ${cls} (${classNo}) ${name} 簽到成功！</div>
            <div style="font-weight:800; color:#166534;">已獲得本單元印章，回 🏠 Revision Zone 卡片右上角就能看到囉！</div>
          </div>
        </div>
      `;
    });
  }

  window.RevisionCheckin = {
    render: renderCheckin,
    loadState: loadState,
    saveState: saveState,
    buildStampSvg: buildStampSvg
  };
})();
