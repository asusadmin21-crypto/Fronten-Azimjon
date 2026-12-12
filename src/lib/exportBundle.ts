import rawHtml from '../../standalone-html-css-js/index.html?raw';
import rawCss from '../../standalone-html-css-js/styles.css?raw';
import rawJs from '../../standalone-html-css-js/app.js?raw';
import { CODE_CHALLENGES, EXAM_QUESTIONS } from '../data/challenges';
import { LESSONS, TRACKS } from '../data/curriculum';
import { Language } from '../types/learning';

export type ReportFormat = 'json' | 'csv' | 'md' | 'txt' | 'html';

export interface LearnerReportPayload {
  lang: Language;
  learnerName: string;
  learnerEmail: string;
  studySeconds: number;
  completedLessons: string[];
  solvedLabs: string[];
  examAnswers: Record<string, number>;
}

export function formatSecondsHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerDownload(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// IEEE 802.3 CRC-32 for standard ZIP STORE archives
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipStoreBlob(entries: { name: string; content: string }[]): Blob {
  const encoder = new TextEncoder();
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const checksum = crc32(dataBytes);

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression: STORE (0)
    lv.setUint16(10, 0, true); // Mod time
    lv.setUint16(12, 0x5421, true); // Mod date
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, dataBytes);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central dir signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // STORE
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const c of centralChunks) centralSize += c.length;

  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true); // End of central dir signature
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localChunks, ...centralChunks, endRecord] as BlobPart[], {
    type: 'application/zip',
  });
}

export function downloadFrontentSaytZip() {
  const readmeText = [
    'FrontendCore — Offline HTML, CSS & JavaScript Bundle',
    '====================================================',
    '',
    'Ushbu arxivni ish stolingizdagi (Desktop) "Frontent SAYT" papkasiga oching:',
    '1. index.html — To‘liq sahifa strukturasi',
    '2. styles.css — Barcha OS va ekranlar (telefon/planshet/kompyuter) uchun uslublar',
    '3. app.js — Interaktiv darslar va test logikasi',
    '',
    'Ishga tushirish uchun "index.html" faylini istalgan brauzerda ikki marta bosing.',
  ].join('\n');

  const zipBlob = buildZipStoreBlob([
    { name: 'Frontent SAYT/index.html', content: rawHtml },
    { name: 'Frontent SAYT/styles.css', content: rawCss },
    { name: 'Frontent SAYT/app.js', content: rawJs },
    { name: 'Frontent SAYT/README.txt', content: readmeText },
  ]);

  triggerDownload('Frontent SAYT.zip', zipBlob);
}

export function exportLearnerReport(format: ReportFormat, payload: LearnerReportPayload) {
  const { lang, learnerName, learnerEmail, studySeconds, completedLessons, solvedLabs, examAnswers } =
    payload;
  const generatedAt = new Date().toISOString();
  const hms = formatSecondsHms(studySeconds);

  const trackBreakdown = TRACKS.map((track) => {
    const qs = EXAM_QUESTIONS.filter((q) => q.trackId === track.id);
    const attempted = qs.filter((q) => examAnswers[q.id] !== undefined).length;
    const correct = qs.filter((q) => examAnswers[q.id] === q.correctIndex).length;
    return {
      trackId: track.id,
      title: track.focusArea[lang],
      total: qs.length,
      attempted,
      correct,
      accuracyPct: qs.length ? Math.round((correct / qs.length) * 100) : 0,
    };
  });

  const totalAttempted = Object.keys(examAnswers).length;
  const totalCorrect = EXAM_QUESTIONS.reduce(
    (sum, q) => (examAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const xp = completedLessons.length * 100 + solvedLabs.length * 150 + totalCorrect * 50;

  const answeredRows = EXAM_QUESTIONS.filter((q) => examAnswers[q.id] !== undefined).map((q) => {
    const picked = examAnswers[q.id];
    const ok = picked === q.correctIndex;
    return {
      id: q.id,
      track: q.trackId,
      question: q.question[lang],
      selectedOption: q.options[lang][picked] ?? '',
      correctOption: q.options[lang][q.correctIndex] ?? '',
      isCorrect: ok,
    };
  });

  const fileSlug = `frontendcore-results-${generatedAt.slice(0, 10)}`;

  if (format === 'json') {
    const doc = {
      platform: 'FrontendCore',
      generatedAt,
      learner: {
        name: learnerName,
        email: learnerEmail,
      },
      summary: {
        activeTimeHms: hms,
        studySeconds,
        lessonsCompleted: `${completedLessons.length}/${LESSONS.length}`,
        labsSolved: `${solvedLabs.length}/${CODE_CHALLENGES.length}`,
        examAttempted: totalAttempted,
        examCorrect: totalCorrect,
        examTotal: EXAM_QUESTIONS.length,
        engineerXp: xp,
      },
      trackBreakdown,
      answeredQuestions: answeredRows,
    };
    triggerDownload(
      `${fileSlug}.json`,
      new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json;charset=utf-8' })
    );
    return;
  }

  if (format === 'csv') {
    const esc = (v: string | number | boolean) => `"${String(v).replace(/"/g, '""')}"`;
    const lines: string[] = [];
    lines.push(['Platform', 'Learner', 'Email', 'ActiveTime', 'Lessons', 'Labs', 'Score', 'XP'].map(esc).join(','));
    lines.push(
      [
        'FrontendCore',
        learnerName,
        learnerEmail,
        hms,
        `${completedLessons.length}/${LESSONS.length}`,
        `${solvedLabs.length}/${CODE_CHALLENGES.length}`,
        `${totalCorrect}/${EXAM_QUESTIONS.length}`,
        xp,
      ]
        .map(esc)
        .join(',')
    );
    lines.push('');
    lines.push(['Track', 'Attempted', 'Correct', 'Total', 'Accuracy%'].map(esc).join(','));
    trackBreakdown.forEach((tb) => {
      lines.push([tb.title, tb.attempted, tb.correct, tb.total, tb.accuracyPct].map(esc).join(','));
    });
    lines.push('');
    lines.push(['QuestionID', 'Track', 'Question', 'SelectedAnswer', 'CorrectAnswer', 'Result'].map(esc).join(','));
    answeredRows.forEach((r) => {
      lines.push(
        [r.id, r.track, r.question, r.selectedOption, r.correctOption, r.isCorrect ? 'PASS' : 'FAIL']
          .map(esc)
          .join(',')
      );
    });
    triggerDownload(
      `${fileSlug}.csv`,
      new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8' })
    );
    return;
  }

  if (format === 'md') {
    const md = [
      `# FrontendCore Results Report`,
      ``,
      `- **Learner**: ${learnerName} (${learnerEmail})`,
      `- **Generated**: ${generatedAt}`,
      `- **Active Study Time**: \`${hms}\``,
      `- **Lessons Mastered**: ${completedLessons.length} / ${LESSONS.length}`,
      `- **Labs Solved**: ${solvedLabs.length} / ${CODE_CHALLENGES.length}`,
      `- **180 Tests Score**: ${totalCorrect} / ${EXAM_QUESTIONS.length} (Attempted: ${totalAttempted})`,
      `- **Engineer XP**: ${xp} XP`,
      ``,
      `## Track Breakdown (30 Tests Each)`,
      ``,
      `| Track | Attempted | Correct | Total | Accuracy |`,
      `| --- | ---: | ---: | ---: | ---: |`,
      ...trackBreakdown.map(
        (tb) => `| ${tb.title} | ${tb.attempted} | ${tb.correct} | ${tb.total} | ${tb.accuracyPct}% |`
      ),
      ``,
      `## Answered Questions (${answeredRows.length})`,
      ``,
      ...answeredRows.map(
        (r, i) =>
          `${i + 1}. **[${r.isCorrect ? 'CORRECT' : 'WRONG'}]** (${r.track.toUpperCase()}) ${r.question}\n   - Selected: ${r.selectedOption}\n   - Correct: ${r.correctOption}`
      ),
    ].join('\n');

    triggerDownload(
      `${fileSlug}.md`,
      new Blob([md], { type: 'text/markdown;charset=utf-8' })
    );
    return;
  }

  if (format === 'txt') {
    const txt = [
      `FRONTENTCORE OFFICIAL RESULTS REPORT`,
      `==================================`,
      `Learner: ${learnerName} (${learnerEmail})`,
      `Generated: ${generatedAt}`,
      `Active Study Time: ${hms}`,
      `Lessons Mastered: ${completedLessons.length} / ${LESSONS.length}`,
      `Labs Solved: ${solvedLabs.length} / ${CODE_CHALLENGES.length}`,
      `180 Tests Score: ${totalCorrect} / ${EXAM_QUESTIONS.length} (Attempted: ${totalAttempted})`,
      `Engineer XP: ${xp} XP`,
      ``,
      `TRACK BREAKDOWN`,
      `---------------`,
      ...trackBreakdown.map(
        (tb) => `- ${tb.title}: ${tb.correct}/${tb.total} (${tb.accuracyPct}%, attempted ${tb.attempted})`
      ),
      ``,
      `ANSWERED QUESTIONS LOG (${answeredRows.length})`,
      `----------------------`,
      ...answeredRows.map(
        (r, i) =>
          `${i + 1}. [${r.isCorrect ? 'OK' : 'X'}] (${r.track}) ${r.question}\n   Your answer: ${r.selectedOption}\n   Right answer: ${r.correctOption}`
      ),
    ].join('\n');

    triggerDownload(
      `${fileSlug}.txt`,
      new Blob([txt], { type: 'text/plain;charset=utf-8' })
    );
    return;
  }

  // HTML standalone printable report
  const html = `<!doctype html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FrontendCore Report — ${escapeHtml(learnerName)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 32px 20px; }
    .wrap { max-width: 900px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px; }
    h1 { margin: 0 0 8px; font-size: 24px; }
    .meta { color: #475569; font-size: 14px; margin-bottom: 24px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 24px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
    .card .lbl { font-size: 12px; color: #64748b; }
    .card .val { font-size: 20px; font-weight: 700; margin-top: 4px; font-variant-numeric: tabular-nums; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #e2e8f0; }
    th { background: #f1f5f9; font-weight: 600; }
    .ok { color: #059669; font-weight: 600; }
    .fail { color: #dc2626; font-weight: 600; }
    @media print { body { background: #fff; padding: 0; } .wrap { border: none; } }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>FrontendCore — Official Learning Report</h1>
    <div class="meta">${escapeHtml(learnerName)} · ${escapeHtml(learnerEmail)} · ${escapeHtml(generatedAt)}</div>
    <div class="grid">
      <div class="card"><div class="lbl">Active Time</div><div class="val">${escapeHtml(hms)}</div></div>
      <div class="card"><div class="lbl">Lessons</div><div class="val">${completedLessons.length} / ${LESSONS.length}</div></div>
      <div class="card"><div class="lbl">Code Labs</div><div class="val">${solvedLabs.length} / ${CODE_CHALLENGES.length}</div></div>
      <div class="card"><div class="lbl">180 Tests</div><div class="val">${totalCorrect} / ${EXAM_QUESTIONS.length}</div></div>
      <div class="card"><div class="lbl">XP</div><div class="val">${xp}</div></div>
    </div>
    <h2>Track Readiness</h2>
    <table>
      <thead><tr><th>Track</th><th>Attempted</th><th>Correct</th><th>Total</th><th>Accuracy</th></tr></thead>
      <tbody>
        ${trackBreakdown
          .map(
            (tb) =>
              `<tr><td>${escapeHtml(tb.title)}</td><td>${tb.attempted}</td><td>${tb.correct}</td><td>${tb.total}</td><td>${tb.accuracyPct}%</td></tr>`
          )
          .join('')}
      </tbody>
    </table>
    <h2 style="margin-top:28px;">Answered Questions (${answeredRows.length})</h2>
    <table>
      <thead><tr><th>#</th><th>Track</th><th>Question</th><th>Your Answer</th><th>Result</th></tr></thead>
      <tbody>
        ${answeredRows
          .map(
            (r, i) =>
              `<tr><td>${i + 1}</td><td>${escapeHtml(r.track.toUpperCase())}</td><td>${escapeHtml(
                r.question
              )}</td><td>${escapeHtml(r.selectedOption)}</td><td class="${
                r.isCorrect ? 'ok' : 'fail'
              }">${r.isCorrect ? 'PASS' : 'FAIL'}</td></tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>
</body>
</html>`;

  triggerDownload(
    `${fileSlug}.html`,
    new Blob([html], { type: 'text/html;charset=utf-8' })
  );
}
