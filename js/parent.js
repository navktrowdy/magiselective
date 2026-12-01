// Parent summary: progress, habits, trends and suggested actions on one printable page.
import { PACK, SUBJECTS, RUBRIC, RUBRIC_TOTAL } from './pack.js';
import { BASELINE, EXTERNAL_TESTS, ROUTINE, WEEKLY_MINUTES } from './family.js';
import * as store from './store.js';
import { topicMastery, topicsFor, mistakesCount, unreportQuestion, getQuestion, challengeLevel } from './bank.js';
import { allChats, getStuck, minutesToday, deleteChats } from './coach.js';
import { computeProgress } from './pet.js';
import { isBreakDay, breakOn, studyDaysUntil, addDays, daysBetween, today, nextBreak, fmtShort } from './breaks.js';
import { esc, pct, fmtDate, toast } from './util.js';

import { computeSummary, name, lvl } from './summary.js';
import { trialCard } from './views.js';

const $app = () => document.getElementById('app');

export function parentView() {
  const { s, prof, all, drills, t, byDay, pr, daysLeft, studyLeft, last, s0, s1, a0, a1, row, cells, subjRows, recentItems, improving, help, untried, moverRow, timed, blankRate, pace, timeUps, csBlanks, blankText, csW, appW, wAvg, tips, summaryText, phaseName, stats, reported } = computeSummary();
  $app().innerHTML = `
    <div class="parent">
    <div class="card ps-head">
      <div><h1>👪 Parent summary: ${esc(s.nickname)}</h1>
        <p class="muted">Generated ${fmtShort(t)} · last practice ${last ? fmtDate(last.finishedAt) : 'not yet'} · ${store.syncConfigured() ? '✅ backed up to GitHub' : '⚠️ saved on this device only'}</p></div>
      <div class="btns noprint"><button class="btn" id="email">📧 Email us</button><button class="btn" id="copy">📋 Copy for tutor</button><button class="btn primary" id="print">🖨 Print</button></div>
    </div>
    <div class="tiles ps-tiles">
      <div class="tile"><b>${Math.max(daysLeft, 0)}</b><span>days to exam</span></div>
      <div class="tile"><b>${studyLeft}</b><span>study days (after holidays)</span></div>
      <div class="tile"><b class="ps-phase">${phaseName}</b><span>current phase</span></div>
      <div class="tile"><b>🔥 ${pr.streak}</b><span>day streak · best ${pr.bestStreak}</span></div>
      <div class="tile"><b>${stats(drills).questions}</b><span>questions answered</span></div>
      <div class="tile"><b>${Math.round(stats(drills).minutes / 60 * 10) / 10}h</b><span>total practice time</span></div>
    </div>

    ${reported.length ? `<div class="card"><h2>🚩 Questions she reported</h2>
      <p class="muted">These are kept out of her practice. If a question is actually fine, press <b>It's fine, bring it back</b>. If it really is wrong, ask for it to be fixed (quote the ID), then bring it back.</p>
      ${reported.map(r => `<div class="reprow"><details class="rev wrong"><summary><span class="pill">${esc(r.q?.topic || '?')}</span> <code>${esc(r.key)}</code> <span class="muted">${fmtDate(r.at)}</span>${r.note ? ` · “${esc(r.note)}”` : ''}</summary>
        ${r.q ? `<div class="qtext">${r.q.q}</div><ol type="A">${r.q.opts.map((o, i) => `<li>${/<svg/.test(o) ? 'diagram' : esc(o)}${i === r.q.a ? ' <b>← marked correct</b>' : ''}</li>`).join('')}</ol><div class="exp">${r.q.exp}</div>` : '<p>Question no longer in the bank.</p>'}
        </details><button class="btn small" data-unreport="${esc(r.key)}">It's fine, bring it back</button></div>`).join('')}</div>` : ''}

    ${challengeCard()}

    ${coachCard()}

    <div class="card"><h2>💡 Suggested actions</h2>${tips.length ? `<ul class="tips">${tips.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p>All on track. Nothing to flag right now.</p>'}</div>

    <div class="two">
      <div class="card"><h2>📅 This week vs last week</h2>
        <table class="tbl"><thead><tr><th></th><th>This week</th><th>Last week</th></tr></thead><tbody>
          ${row('Planned days done', `${a0.done}/${a0.planned}`, `${a1.done}/${a1.planned}`)}
          ${row('Sessions', s0.sessions, s1.sessions)}
          ${row('Questions', s0.questions, s1.questions)}
          ${row('Time spent', s0.minutes, s1.minutes, ' min')}
          ${row('Accuracy', s0.acc, s1.acc, '%')}
        </tbody></table>
        <p class="muted">The plan targets about ${Math.round(WEEKLY_MINUTES / 6) / 10} hours a week. Rest days and holidays don't count as planned days.</p></div>
      <div class="card"><h2>🗓 Last 8 weeks</h2>
        <div class="heat"><div class="hmlabels">${['Mon', '', 'Wed', '', 'Fri', '', 'Sun'].map(x => `<span>${x}</span>`).join('')}</div>${cells}</div>
        <div class="legend hmlegend"><span><i class="l3"></i>30+ min</span><span><i class="l2"></i>15–30</span><span><i class="l1"></i>&lt;15</span><span><i class="miss"></i>planned, missed</span><span><i class="rest"></i>rest/tuition day</span><span><i class="brk"></i>holiday</span></div></div>
    </div>

    <div class="card"><h2>📚 Subjects</h2>
      <table class="tbl"><thead><tr><th>Subject</th><th>Latest external test</th><th>App accuracy (4 weeks)</th><th>Last full app test</th><th>Mistakes to fix</th></tr></thead><tbody>${subjRows}
      <tr><td>✍️ <b>Writing</b></td><td>${csW ? `<span class="pct ${lvl(pct(csW.score, csW.total))}">${csW.score}/${csW.total}</span> <span class="muted">(rank ${csW.rank}/${csW.rankOf})</span>` : '–'}</td>
        <td colspan="2">${appW.length ? `${appW.length} task${appW.length > 1 ? 's' : ''}, latest self-mark ${appW[appW.length - 1].score}/${RUBRIC_TOTAL}` : '<span class="muted">no app writing yet</span>'}</td><td>–</td></tr></tbody></table>
      <p class="muted">▲/▼ compare the last 4 weeks with the 4 weeks before (5+ points).</p></div>

    <div class="two">
      <div class="card"><h2>🛠 Needs help</h2><p class="muted">Below 50%: app practice in the last 6 weeks (4+ questions), otherwise external tests.</p>
        ${help.length ? `<table class="tbl"><thead><tr><th>Topic</th><th>External tests</th><th>App (6 weeks)</th></tr></thead><tbody>${help.map(moverRow).join('')}</tbody></table>` : '<p>Nothing below 50%. 🎉</p>'}</div>
      <div class="card"><h2>🌱 Improving</h2><p class="muted">Now at 50%+ in the app and 15+ points above the external tests.</p>
        ${improving.length ? `<table class="tbl"><thead><tr><th>Topic</th><th>External tests</th><th>App (6 weeks)</th></tr></thead><tbody>${improving.map(moverRow).join('')}</tbody></table>` : '<p class="muted">Not enough practice yet. This fills in as she practises.</p>'}</div>
    </div>

    <div class="two">
      <div class="card"><h2>⏱ Exam habits (timed tests)</h2>
        <table class="tbl"><tbody>
          <tr><td>Timed tests done in app</td><td><b>${timed.length}</b> (${timed.filter(r => r.mode === 'mock').length} full, ${timed.filter(r => r.mode === 'mini').length} mini)</td></tr>
          <tr><td>Blank answers</td><td>${blankRate === null ? '<span class="muted">no timed tests yet</span>' : `<b class="${blankRate > 3 ? 'warn' : 'ok'}">${blankRate}%</b>`} <span class="muted">· external tests: ${blankText}</span></td></tr>
          ${pace.map(p => `<tr><td>${name(p.sub)} pace</td><td><b class="${p.avg > p.target * 1.2 ? 'warn' : 'ok'}">${p.avg}s</b> per question <span class="muted">(real test ≈ ${p.target}s)</span></td></tr>`).join('')}
          <tr><td>Ran out of time</td><td>${timeUps} test${timeUps === 1 ? '' : 's'}</td></tr>
          <tr><td>Past mistakes fixed</td><td>${pr.fixes}</td></tr>
        </tbody></table></div>
      <div class="card"><h2>✍️ Writing criteria</h2>
        <table class="tbl"><thead><tr><th>Criterion</th><th>Test No. 24</th><th>App avg (self-mark)</th></tr></thead><tbody>
          ${RUBRIC.map(c => `<tr><td>${esc(c.name)}</td><td>${csW ? `${csW.rubric[c.key]}/${c.max}` : '–'}</td><td>${wAvg(c.key) === null ? '<span class="muted">–</span>' : `${wAvg(c.key)}/${c.max}`}</td></tr>`).join('')}
        </tbody></table>
        <p class="muted">Self-marks can be generous. Marking one piece together each fortnight keeps them honest.</p></div>
    </div>

    ${trialCard()}
    <div class="card"><h2>🏆 External test history</h2>
      <table class="tbl"><thead><tr><th>Date</th><th>Exam</th><th>Subject</th><th>Score</th><th>Class avg</th><th>Rank</th></tr></thead><tbody>
      ${[...EXTERNAL_TESTS, ...all.filter(r => r.mode === 'exam').map(r => ({ date: localDay(r.finishedAt), name: r.topicLabel, subject: r.subject, score: r.score, total: r.total, avg: r.avg, rank: r.rank, rankOf: r.rankOf }))]
        .sort((a, b) => b.date.localeCompare(a.date)).map(e => `<tr><td>${fmtShort(e.date)}</td><td>${esc(e.name)}</td><td>${SUBJECTS[e.subject].icon} ${name(e.subject)}</td>
        <td><b>${e.score}/${e.total}</b> <span class="pct ${lvl(pct(e.score, e.total))}">${pct(e.score, e.total)}%</span></td><td>${e.avg ? Math.round(e.avg) + '%' : '–'}</td><td>${e.rank ? `${e.rank}/${e.rankOf}` : '–'}</td></tr>`).join('')}
      </tbody></table><p class="muted noprint">Add new external test results on the <a href="#/exams">Exams</a> page.</p></div>
    </div>`;

  $app().querySelectorAll('[data-unreport]').forEach(b => b.onclick = async () => { await unreportQuestion(b.dataset.unreport); toast('Back in her practice ✔', 'ok'); parentView(); });
  document.getElementById('print').onclick = () => window.print();
  document.getElementById('email').onclick = () => {
    const to = (store.getSettings().parentEmails || '').trim();
    if (!to) { toast('Add your email addresses in ⚙️ Settings → Parent emails first.', 'warn'); location.hash = '#/settings'; return; }
    const subject = `${s.nickname}'s ${PACK.shortName} prep summary – ${fmtShort(t)}`;
    const body = `${summaryText()}\n\nSuggested actions:\n${tips.map(x => '• ' + x.replace(/<[^>]+>/g, '')).join('\n')}\n\nFull page: ${location.origin}${location.pathname}#/parent`;
    location.href = `mailto:${encodeURIComponent(to).replace(/%2C/g, ',').replace(/%40/g, '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  document.getElementById('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(summaryText()); toast('Summary copied. Paste it into a message to the tutor 📋', 'ok'); }
    catch { prompt('Copy this summary:', summaryText()); }
  };
}

// 💬 What she asked the question coach (chat text is kept only on this computer; "still stuck" syncs).
function coachCard() {
  const chats = allChats(), stuck = getStuck();
  if (!chats.length && !stuck.length) return '';
  const qline = id => { const q = getQuestion(id); return q ? q.q.replace(/<svg[\s\S]*?<\/svg>/g, '[diagram]').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160) : id; };
  const tag = c => c.outcome === 'stuck' ? '<span class="chip warnchip">😕 still stuck</span>' : c.outcome === 'understood' ? '<span class="chip">✅ understood</span>' : '';
  return `<div class="card"><h2>💬 Questions she asked the coach</h2>
    <p class="muted">${chats.length} chat${chats.length === 1 ? '' : 's'} on this computer · ${Math.round(minutesToday())} min used today. Chat text stays on this computer only; "still stuck" questions show on every computer.</p>
    ${stuck.length ? `<h3>😕 Still stuck (${stuck.length}): worth going through together</h3><ul>${stuck.map(s => `<li><span class="pill">${esc(s.topic || '')}</span> <code>${esc(s.qid)}</code> ${esc(qline(s.qid))} <span class="muted">${fmtDate(s.at)}</span></li>`).join('')}</ul>` : ''}
    ${chats.slice(0, 30).map(c => `<details class="rev"><summary><span class="pill">${esc(c.topic || '')}</span> ${esc(qline(c.qid))} <span class="muted">${fmtDate(c.last || c.start)} · ${c.msgs.filter(m => m.role === 'user').length} question${c.msgs.filter(m => m.role === 'user').length === 1 ? '' : 's'}</span> ${tag(c)}</summary>
      ${c.msgs.map(m => `<div class="cmsg ${m.role === 'user' ? 'kid' : 'bot'}">${m.role === 'user' ? '' : '<b>👽🥔</b> '}${esc(m.text).replace(/\n/g, '<br>')}</div>`).join('')}</details>`).join('')}
    ${chats.length ? '<div class="btns"><button class="btn small" id="delchats">Delete chats on this computer</button></div>' : ''}</div>`;
}
document.addEventListener('click', e => {
  if (e.target?.id === 'delchats' && confirm('Delete all coach chats saved on this computer?')) { deleteChats(); parentView(); }
});

// 🔥 Exam-mode challenge level (shown to parents only, not on her test screen).
function challengeCard() {
  const rows = ['maths', 'thinking'].map(sj => {
    const L = challengeLevel(sj);
    const next = L.level < 3 ? `${L.level === 1 ? '55' : '70'}% average over the last three timed tests` : 'top level';
    return `<tr><td>${SUBJECTS[sj].icon} ${esc(SUBJECTS[sj].name)}</td><td><b>${L.level} of 3</b></td><td>${L.avg === null ? 'no timed tests yet' : `${L.avg}% (last ${L.from})`}</td><td>about ${Math.round(L.hardShare * 100)}% hard</td><td class="muted">${L.level < 3 ? `next level at ${next}` : next}</td></tr>`;
  }).join('');
  return `<div class="card"><h2>🔥 Exam-mode challenge level</h2>
    <p class="muted">Full tests and minis get harder as her scores rise: more hard questions and more of the question types she finds hardest. She doesn't see this; it's only shown here.</p>
    <table class="tbl"><thead><tr><th>Subject</th><th>Level</th><th>Recent timed average</th><th>Mix</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
