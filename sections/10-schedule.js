// 10 Jadwal Penelitian — Bab IV (jadwal-penelitian.tex, Tabel Jadwal penelitian): seven activities with their measurable
// targets, start and end dates, drawn as a timeline from late October 2026 to mid January 2027. Exams (proposal, seminar,
// thesis defence) are the accent bars; the proposal exam is this presentation.

const DAY = 86400000;
const START = Date.UTC(2026, 9, 26);   // Monday 26 Oct 2026
const END = Date.UTC(2027, 0, 18);     // Monday 18 Jan 2027 (exclusive)
const SPAN = (END - START) / DAY;      // 84 days = 12 weeks
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const d = (y, mo, day) => Date.UTC(y, mo - 1, day);
const pos = (t) => ((t - START) / DAY / SPAN) * 100;
const short = (t) => { const x = new Date(t); return `${x.getUTCDate()} ${MONTHS_ID[x.getUTCMonth()]}`; };

// [kegiatan, target terukur, awal, akhir, ujian?]
const ROWS = [
  ['Literature review and proposal preparation', "Proposal drafted, revised according to the supervisors' feedback, and registered no later than 3 Dec 2026.",
    d(2026, 10, 27), d(2026, 11, 24)],
  ['Data acquisition and implementation', '210 instances generated and validated; EP, ALNS, and 3D load-checking code verified.',
    d(2026, 11, 25), d(2026, 12, 8)],
  ['Proposal examination', 'Proposal presented and approved by the examiners.', d(2026, 12, 7), d(2026, 12, 11), 'now'],
  ['Testing and analysis', 'Parameter selection (540 ALNS runs), Layer 0 packing on 135 instances, and 3,600 routing replications on 45 instances completed and analyzed; seminar registered no later than 17 Dec 2026.',
    d(2026, 12, 7), d(2026, 12, 17)],
  ['Thesis seminar', 'Research results presented to three faculty assessors.', d(2026, 12, 21), d(2026, 12, 23), 'exam'],
  ['Thesis manuscript preparation', 'Manuscript revised according to seminar feedback, approved by the supervisors, and registered no later than 7 Jan 2027.',
    d(2026, 12, 24), d(2027, 1, 7)],
  ['Thesis defense', 'Thesis successfully defended before the examination board.', d(2027, 1, 11), d(2027, 1, 15), 'exam'],
];

// Month bands and week ticks of the timeline header.
const MONTHS = [[d(2026, 10, 26), d(2026, 11, 1), 'Oct'], [d(2026, 11, 1), d(2026, 12, 1), 'November 2026'],
  [d(2026, 12, 1), d(2027, 1, 1), 'December 2026'], [d(2027, 1, 1), END, 'January 2027']];
const WEEKS = Array.from({ length: SPAN / 7 }, (_, i) => START + i * 7 * DAY);

const grid = () => WEEKS.slice(1).map((w) => `<i class="jp-grid" style="left:${pos(w)}%"></i>`).join('');

const bar = ([, , a, b, kind]) => `<div class="jp-track">${grid()}
  <span class="jp-bar ${kind ? `jp-bar--${kind}` : ''}" style="left:${pos(a)}%;width:${pos(b + DAY) - pos(a)}%"></span></div>`;

export default {
  number: '10',
  title: 'Research Schedule',
  slides: [{
    body: () => `<div class="jp">
      <p class="rwm-lead">The schedule follows the study program's final-project examination calendar for the odd semester of 2026/2027:
        the proposal examination, the thesis seminar, and the thesis defense.</p>
      <table class="jp-table">
        <colgroup><col class="jp-c-no"><col class="jp-c-act"><col class="jp-c-date"><col></colgroup>
        <thead>
          <tr><th rowspan="2">No.</th><th rowspan="2">Activity and measurable target</th><th rowspan="2">Dates</th>
            <th class="jp-head"><div class="jp-months">${MONTHS.map(([a, b, name]) =>
              `<span style="left:${pos(a)}%;width:${pos(b) - pos(a)}%">${name}</span>`).join('')}</div></th></tr>
          <tr><th class="jp-head"><div class="jp-weeks">${WEEKS.map((w) =>
            `<span style="left:${pos(w)}%;width:${(7 / SPAN) * 100}%">${new Date(w).getUTCDate()}</span>`).join('')}</div></th></tr>
        </thead>
        <tbody>${ROWS.map((r, i) => `<tr class="${r[4] ? `is-${r[4]}` : ''}">
          <td class="jp-no">${i + 1}</td>
          <td><b>${r[0]}</b>${r[4] === 'now' ? '<em class="jp-tag">this presentation</em>' : ''}<small>${r[1]}</small></td>
          <td class="jp-date">${short(r[2])} –<br>${short(r[3])}${r[3] >= d(2027, 1, 1) ? ' 2027' : ''}</td>
          <td class="jp-cell">${bar(r)}</td></tr>`).join('')}</tbody>
      </table>
      <div class="jp-foot">
        <span class="jp-key"><i class="jp-bar"></i>Research activity</span>
        <span class="jp-key"><i class="jp-bar jp-bar--exam"></i>Examination period</span>
        <span class="jp-note">Examination dates are examination-period ranges; the actual dates are set by the study program.
          If the thesis seminar moves to 11–15 Jan 2027, the thesis defense moves to 25–29 Jan 2027.</span>
      </div>
    </div>`,
  }],
};
