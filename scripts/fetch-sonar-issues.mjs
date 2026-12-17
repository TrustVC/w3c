#!/usr/bin/env node
/**
 * Fetch all open SonarCloud/SonarQube issues for a project and write them to a Markdown file.
 *
 * Usage:
 *   SONAR_TOKEN=<token> node scripts/fetch-sonar-issues.mjs [options]
 *
 * Options (each can also be set via env var):
 *   --project <key>   Sonar project key          (SONAR_PROJECT, default: TrustVC_w3c)
 *   --org <org>       SonarCloud organization    (SONAR_ORG,     default: trustvc)
 *   --host <url>      Sonar host                 (SONAR_HOST,    default: https://sonarcloud.io)
 *   --out <file>      Output Markdown file       (default: sonar-issues.md)
 *   --all             Include resolved issues too (default: open issues only)
 *   --list            List the organization's projects (to find the project key) and exit
 *
 * The token is read only from the SONAR_TOKEN env var so it never lands in shell history
 * arguments or in the output file.
 */
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const opt = (name, envName, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i !== -1 && args[i + 1]) return args[i + 1];
  return process.env[envName] ?? fallback;
};

const TOKEN = process.env.SONAR_TOKEN;
const HOST = opt('host', 'SONAR_HOST', 'https://sonarcloud.io').replace(/\/$/, '');
const ORG = opt('org', 'SONAR_ORG', 'trustvc');
const PROJECT = opt('project', 'SONAR_PROJECT', 'TrustVC_w3c');
const OUT = opt('out', 'SONAR_OUT', 'sonar-issues.md');
const INCLUDE_RESOLVED = flag('all');

if (!TOKEN) {
  console.error('Error: set the SONAR_TOKEN environment variable.');
  process.exit(1);
}

// Strip control characters (CR/LF, ANSI escapes, etc.) from external values before logging,
// so a server response or CLI argument can't forge log lines or inject terminal sequences.
// eslint-disable-next-line no-control-regex
const forLog = (value) => String(value).replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ');

const api = async (path, params) => {
  const url = new URL(`${HOST}${path}`);
  Object.entries(params).forEach(([k, v]) => v !== undefined && url.searchParams.set(k, v));
  const res = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } });
  if (!res.ok) {
    const body = forLog((await res.text()).slice(0, 500));
    throw new Error(`${res.status} ${forLog(res.statusText)} for ${url.pathname}: ${body}`);
  }
  return res.json();
};

// Only send `organization` to SonarCloud; self-hosted SonarQube rejects/ignores it.
// Compare the parsed hostname exactly: a substring check would also match e.g. sonarcloud.io.evil.com.
let isSonarCloud;
try {
  isSonarCloud = new URL(HOST).hostname === 'sonarcloud.io';
} catch {
  console.error(`Error: invalid host URL "${forLog(HOST)}".`);
  process.exit(1);
}
const orgParam = isSonarCloud ? ORG : undefined;

const listProjects = async () => {
  let page = 1;
  for (;;) {
    const data = await api('/api/components/search', {
      organization: orgParam,
      qualifiers: 'TRK',
      ps: 500,
      p: page,
    });
    data.components.forEach((c) => console.log(`${forLog(c.key)}\t${forLog(c.name)}`));
    if (page * data.paging.pageSize >= data.paging.total) break;
    page++;
  }
};

const fetchAllIssues = async () => {
  const PAGE_SIZE = 500;
  const MAX_RESULTS = 10000; // hard limit of the Sonar issues API
  const issues = [];
  const rules = new Map();
  let page = 1;
  let total = 0;

  for (;;) {
    const data = await api('/api/issues/search', {
      organization: orgParam,
      componentKeys: PROJECT,
      resolved: INCLUDE_RESOLVED ? undefined : 'false',
      additionalFields: 'rules',
      s: 'FILE_LINE',
      ps: PAGE_SIZE,
      p: page,
    });
    total = data.paging?.total ?? data.total;
    issues.push(...data.issues);
    (data.rules ?? []).forEach((r) => rules.set(r.key, r.name));
    process.stderr.write(`Fetched ${issues.length}/${total}\r`);
    if (issues.length >= total || issues.length >= MAX_RESULTS || data.issues.length === 0) break;
    page++;
  }
  process.stderr.write('\n');
  if (total > MAX_RESULTS) {
    console.warn(
      `Warning: ${forLog(total)} issues found, but the API only returns the first ${MAX_RESULTS}.`,
    );
  }
  return { issues, rules, total };
};

const SEVERITY_ORDER = ['BLOCKER', 'CRITICAL', 'HIGH', 'MAJOR', 'MEDIUM', 'MINOR', 'LOW', 'INFO'];
const severityOf = (i) => i.impacts?.[0]?.severity ?? i.severity ?? 'UNKNOWN';
const typeOf = (i) => i.impacts?.[0]?.softwareQuality ?? i.type ?? 'UNKNOWN';
const fileOf = (i) => i.component.split(':').slice(1).join(':') || i.component;
// Escape backslashes first so an input ending in "\" can't turn our "\|" back into a bare pipe.
const esc = (s = '') =>
  String(s)
    .replaceAll('\\', String.raw`\\`)
    .replaceAll('|', String.raw`\|`)
    .replace(/\r?\n/g, ' ');

const countBy = (items, fn) =>
  items.reduce((acc, it) => acc.set(fn(it), (acc.get(fn(it)) ?? 0) + 1), new Map());

const toMarkdown = ({ issues, rules, total }) => {
  const lines = [];
  const issueUrl = (i) =>
    `${HOST}/project/issues?id=${encodeURIComponent(PROJECT)}&open=${encodeURIComponent(i.key)}`;

  const shownNote = issues.length < total ? ' (showing ' + issues.length + ')' : '';
  lines.push(
    `# Sonar issues: ${PROJECT}`,
    '',
    `- Generated: ${new Date().toISOString()}`,
    `- Source: ${HOST}/project/issues?id=${encodeURIComponent(PROJECT)}`,
    `- Scope: ${INCLUDE_RESOLVED ? 'all issues' : 'open issues only'}`,
    `- Total: ${total}${shownNote}`,
    '',
  );

  const sevCounts = [...countBy(issues, severityOf)].sort(
    ([a], [b]) => SEVERITY_ORDER.indexOf(a) - SEVERITY_ORDER.indexOf(b),
  );
  const typeCounts = [...countBy(issues, typeOf)];
  const ruleCounts = [...countBy(issues, (i) => i.rule)].sort(([, a], [, b]) => b - a);
  lines.push(
    '## Summary',
    '',
    '| Severity | Count |',
    '|---|---|',
    ...sevCounts.map(([s, n]) => `| ${s} | ${n} |`),
    '',
    '| Type | Count |',
    '|---|---|',
    ...typeCounts.map(([t, n]) => `| ${t} | ${n} |`),
    '',
    '| Rule | Count |',
    '|---|---|',
    ...ruleCounts.map(([r, n]) => `| ${esc(rules.get(r) ?? r)} (\`${r}\`) | ${n} |`),
    '',
    '## Issues by file',
    '',
  );

  const byFile = new Map();
  issues.forEach((i) => byFile.set(fileOf(i), [...(byFile.get(fileOf(i)) ?? []), i]));
  const issueRow = (i) =>
    `| ${i.line ?? '-'} | ${severityOf(i)} | ${typeOf(i)} | [${esc(i.message)}](${issueUrl(i)}) | \`${i.rule}\` | ${i.issueStatus ?? i.status} | ${i.effort ?? '-'} |`;
  [...byFile.keys()]
    .sort((a, b) => a.localeCompare(b))
    .forEach((file) => {
      const fileIssues = byFile.get(file).sort((a, b) => (a.line ?? 0) - (b.line ?? 0));
      lines.push(
        `### \`${file}\` (${fileIssues.length})`,
        '',
        '| Line | Severity | Type | Message | Rule | Status | Effort |',
        '|---|---|---|---|---|---|---|',
        ...fileIssues.map(issueRow),
        '',
      );
    });

  return lines.join('\n');
};

try {
  if (flag('list')) {
    await listProjects();
  } else {
    const result = await fetchAllIssues();
    writeFileSync(OUT, toMarkdown(result));
    console.log(`Wrote ${result.issues.length} issues to ${OUT}`);
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
