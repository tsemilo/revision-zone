(function () {
  // Google Apps Script Web App URL
  const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby88BahFw8ys7T43ckVEqOJ2ObbwjuTMzOqaTjb6L1GZmdT_jEpKfUBcSQZ2vnRJ-qDHg/exec";

  const STORAGE_KEY = "rz_student_attendance_v1";

  const ROSTERS = {
    "2B": [
      { no: "01", name: "Michael" },
      { no: "02", name: "Ailsa" },
      { no: "03", name: "Sabrina" },
      { no: "04", name: "Koby" },
      { no: "05", name: "Mina" },
      { no: "06", name: "Henry" },
      { no: "07", name: "Jasper" },
      { no: "08", name: "Elvis" },
      { no: "09", name: "Jack" },
      { no: "10", name: "Hazel" },
      { no: "11", name: "Hayden" },
      { no: "12", name: "Arthur" },
      { no: "13", name: "Yasmin" },
      { no: "14", name: "Angie" },
      { no: "15", name: "Ben" },
      { no: "16", name: "Archie" },
      { no: "17", name: "Nathan" },
      { no: "18", name: "Jay" },
      { no: "19", name: "Dada" },
      { no: "20", name: "Tiffany" },
      { no: "21", name: "Walden" }
    ],
    "6D": [
      { no: "01", name: "Psyche" },
      { no: "02", name: "Jackie" },
      { no: "03", name: "Jenny" },
      { no: "04", name: "Jasmine" },
      { no: "05", name: "Eden" },
      { no: "06", name: "Jason" },
      { no: "07", name: "Kaka" },
      { no: "08", name: "Hayden" },
      { no: "09", name: "Lucas" },
      { no: "10", name: "Arno" },
      { no: "11", name: "Daemon" },
      { no: "12", name: "Kayden" },
      { no: "13", name: "Angel" },
      { no: "14", name: "Jenny" },
      { no: "15", name: "Vanessa" },
      { no: "16", name: "Katie" },
      { no: "17", name: "Hayley" },
      { no: "18", name: "Felix" },
      { no: "19", name: "Noah" },
      { no: "20", name: "Mia" },
      { no: "21", name: "Samson" },
      { no: "22", name: "Mianca" },
      { no: "23", name: "Arissa" },
      { no: "24", name: "Ewanis" },
      { no: "25", name: "Jimmy" }
    ]
  };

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
        margin: 0 0 12px;
        color: #2E3440;
      }
      .rz-checkin-row {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .rz-class-pill {
        padding: 10px 16px;
        border-radius: 14px;
        font-size: 1.02rem;
        font-weight: 900;
        background: #E1F2F5;
        color: #205B66;
        border: 2px solid #9EC5CB;
      }
      .rz-class-pill.is-p2 {
        background: #FFE6DF;
        color: #B8422B;
        border-color: #F4A896;
      }
      .rz-select {
        min-width: 230px;
        padding: 10px 16px;
        border-radius: 14px;
        border: 2px solid #CBD5E1;
        font-family: inherit;
        font-size: 1.05rem;
        font-weight: 800;
        color: #2E3440;
        background: #fff;
        cursor: pointer;
      }
      .rz-select:focus {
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
    const uid = "rz_" + Math.random().toString(36).slice(2, 8);
    return `
      <svg viewBox="0 0 120 120" width="84" height="84" aria-label="Miss Tse says GOOD JOB! stamp">
        <circle cx="60" cy="60" r="57" fill="rgba(255,255,255,0.96)" stroke="${c}" stroke-width="3.2"/>
        <circle cx="60" cy="60" r="53" fill="none" stroke="${c}" stroke-width="1.3" stroke-dasharray="4 2.5"/>
        <circle cx="60" cy="60" r="33" fill="none" stroke="${c}" stroke-width="1.4"/>
        <defs>
          <path id="${uid}_top" d="M 21,60 A 39,39 0 1,1 99,60" />
          <path id="${uid}_bot" d="M 14,60 A 46,46 0 0,0 106,60" />
        </defs>
        <text fill="${c}" font-size="11.2" font-weight="900" font-family="Nunito, Arial, sans-serif" letter-spacing="0.5">
          <textPath href="#${uid}_top" startOffset="50%" text-anchor="middle">Miss Tse says</textPath>
        </text>
        <text fill="${c}" font-size="11" font-weight="900" font-family="Nunito, Arial, sans-serif" letter-spacing="0.6">
          <textPath href="#${uid}_bot" startOffset="50%" text-anchor="middle">Keep it up!</textPath>
        </text>
        <text x="60" y="42" text-anchor="middle" fill="${c}" font-size="10.5">★ ★ ★</text>
        <rect x="7" y="47" width="106" height="25" rx="4" fill="#fff" stroke="${c}" stroke-width="2"/>
        <text x="60" y="65" text-anchor="middle" fill="${c}" font-size="16" font-weight="900" font-family="Nunito, Arial, sans-serif">GOOD JOB!</text>
        <text x="60" y="85" text-anchor="middle" fill="${c}" font-size="10.5">★ ★ ★</text>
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

    // Strictly lock class & student roster to the quiz's grade (P.2 -> 2B only, P.6 -> 6D only)
    const targetClass = opts.grade === "P.2" ? "2B" : "6D";
    const targetGrade = opts.grade === "P.2" ? "P.2" : "P.6";
    const roster = ROSTERS[targetClass] || [];

    const state = loadState();
    const savedNo = (state.profile && state.profile.className === targetClass) ? state.profile.classNo : "";

    let studentOptions = `<option value="">-- 請選擇班號及英文名 --</option>`;
    roster.forEach(s => {
      const selected = String(savedNo) === String(s.no) ? "selected" : "";
      studentOptions += `<option value="${s.no}|${s.name}" ${selected}>${s.no} ${s.name}</option>`;
    });

    box.className = "rz-checkin-card";
    box.innerHTML = `
      <div class="rz-checkin-title">🎉 達標了（${score} / ${total}）！選擇你的名字領取「GOOD JOB!」印章：</div>
      <div class="rz-checkin-row">
        <span class="rz-class-pill ${targetGrade === "P.2" ? "is-p2" : ""}">${targetClass} (${targetGrade})</span>
        <select id="rzStudentSelect" class="rz-select" aria-label="Student Name">${studentOptions}</select>
        <button id="rzCheckinBtn" class="rz-checkin-btn" type="button">簽到領印章 ✅</button>
      </div>
      <div id="rzCheckinFeedback"></div>
    `;

    document.getElementById("rzCheckinBtn").addEventListener("click", async function () {
      const val = document.getElementById("rzStudentSelect").value;
      const fb = document.getElementById("rzCheckinFeedback");
      const btn = document.getElementById("rzCheckinBtn");

      if (!val) {
        fb.className = "rz-checkin-err";
        fb.textContent = "請先選擇你的班號及英文名喔！";
        document.getElementById("rzStudentSelect").focus();
        return;
      }

      const [classNo, name] = val.split("|");
      btn.disabled = true;
      btn.textContent = "記錄中...";

      const current = loadState();
      current.profile = { className: targetClass, classNo: classNo, grade: targetGrade, name: name };
      current.completed[opts.unitId] = {
        className: targetClass,
        classNo: classNo,
        grade: targetGrade,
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
              className: targetClass,
              classNo: classNo,
              grade: targetGrade,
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
          <div style="transform:rotate(-8deg);">${buildStampSvg(targetGrade === "P.2" ? "#D9483B" : "#1E6F7D")}</div>
          <div style="text-align:left;">
            <div class="rz-checkin-title" style="color:#14532D; margin-bottom:4px;">✅ ${targetClass} (${classNo}) ${name} 簽到成功！</div>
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
