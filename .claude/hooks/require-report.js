const fs = require('fs');
const path = require('path');

const AGENTS = {
  'requirements-agent': { n: '01', skills: ['requirements-template'] },
  'architecture-agent': { n: '02', skills: ['architecture-template'] },
  'design-review-agent': { n: '03', skills: ['architecture-template'] },
  'planning-agent': { n: '04', skills: [] },
  'implementation-agent': { n: '05', skills: [] },
  'code-review-agent': { n: '06', skills: ['code-review-checklist'] },
  'verification-agent': { n: '07', skills: [] },
  'pr-agent': { n: '08', skills: ['pr-template', 'summary-template'], summary: true },
};

const REQUIRED_SECTIONS = ['Files consulted', 'Skills used', 'Jira actions'];
const REPORT_FRESH_MS = 5 * 60 * 1000;
const SUMMARY_FRESH_MS = 15 * 60 * 1000;

function readText(file) {
  const buf = fs.readFileSync(file);
  return buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}

function newestFile(dir, pattern) {
  if (!fs.existsSync(dir)) return null;
  const files = fs
    .readdirSync(dir)
    .filter((f) => pattern.test(f))
    .map((f) => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  return files.length ? files[0] : null;
}

let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  let input = {};
  try {
    input = JSON.parse(raw);
  } catch (e) {
    process.exit(0);
  }

  const agent = input.agent_type;
  const cfg = AGENTS[agent];
  if (!cfg) process.exit(0); // not one of our pipeline agents

  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const problems = [];

  const report = newestFile(path.join(root, 'reports'), /-report\.md$/);
  if (!report || Date.now() - report.t > REPORT_FRESH_MS) {
    problems.push('No consolidated report reports/<STORY-KEY>-report.md was updated in the last 5 minutes. Append your section to it.');
  } else {
    const relPath = 'reports/' + report.f;
    const text = readText(path.join(root, 'reports', report.f));
    const heading = `## Stage ${cfg.n}: ${agent}`;
    const idx = text.lastIndexOf(heading);
    if (idx < 0) {
      problems.push(`${relPath} has no section "${heading}".`);
    } else {
      let section = text.slice(idx);
      const next = section.indexOf('\n## Stage ', heading.length);
      if (next > 0) section = section.slice(0, next);
      for (const s of REQUIRED_SECTIONS) {
        if (!section.includes(s)) problems.push(`Your section in ${relPath} is missing "${s}".`);
      }
      for (const sk of cfg.skills) {
        if (!section.includes(sk)) problems.push(`Your section in ${relPath} must name the skill "${sk}" under "Skills used".`);
      }
    }
  }

  if (cfg.summary) {
    const summary = newestFile(path.join(root, 'docs'), /-summary\.md$/);
    if (!summary || Date.now() - summary.t > SUMMARY_FRESH_MS) {
      problems.push('docs/<STORY-KEY>-summary.md was not written. Write the consolidated summary with the summary-template skill.');
    }
  }

  if (problems.length === 0) process.exit(0);

  // Avoid an endless loop: after one retry, let the agent stop but warn.
  if (input.stop_hook_active) {
    console.error('WARNING: report still incomplete: ' + problems.join(' '));
    process.exit(0);
  }

  console.error(
    'You cannot finish yet. Fix the report per CLAUDE.md "Report section format". ' + problems.join(' ')
  );
  process.exit(2);
});
