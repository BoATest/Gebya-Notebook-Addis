import fs from 'node:fs';

const input = process.argv[2] || 'nightly-results.json';
const output = process.argv[3] || 'nightly-summary.md';

function collectFailure(suites, path, rows) {
  for (const suite of suites || []) {
    const nextPath = [...path, suite.title].filter(Boolean);
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const last = test.results?.at(-1);
        const failed = test.status === 'unexpected' || last?.status === 'failed' || last?.status === 'timedOut';
        const flaky = test.status === 'flaky';
        if (!failed && !flaky) continue;
        const message = last?.error?.message?.split('\n')[0]?.replace(/\u001b\[[0-9;]*m/g, '') || '';
        rows.push({
          name: [...nextPath, spec.title].join(' › '),
          project: test.projectName || '',
          status: failed ? 'failed' : 'flaky',
          duration: last?.duration ? `${(last.duration / 1000).toFixed(1)}s` : '',
          message: message.slice(0, 180),
        });
      }
    }
    collectFailure(suite.suites, nextPath, rows);
  }
}

let markdown = '# Nightly Playwright E2E summary\n\n';
if (!fs.existsSync(input)) {
  markdown += `Report file \`${input}\` was not produced. Check the test step log.\n`;
} else {
  try {
    const report = JSON.parse(fs.readFileSync(input, 'utf8'));
    const stats = report.stats || {};
    const duration = stats.duration ? (stats.duration / 60000).toFixed(1) : '0.0';
    const rows = [];
    collectFailure(report.suites, [], rows);
    markdown += `- Run: ${process.env.GITHUB_SERVER_URL || 'https://github.com'}/${process.env.GITHUB_REPOSITORY || 'local'}/actions/runs/${process.env.GITHUB_RUN_ID || 'local'}\n`;
    markdown += `- Commit: \`${process.env.GITHUB_SHA || 'local'}\`\n`;
    markdown += `- Duration: ${duration} min\n`;
    markdown += `- Passed: ${stats.expected ?? 0}\n`;
    markdown += `- Failed: ${stats.unexpected ?? 0}\n`;
    markdown += `- Flaky: ${stats.flaky ?? 0}\n`;
    markdown += `- Skipped: ${stats.skipped ?? 0}\n\n`;
    if (!rows.length) {
      markdown += 'No failed or flaky tests.\n';
    } else {
      markdown += '| Result | Project | Test | Duration | Error |\n| --- | --- | --- | --- | --- |\n';
      for (const row of rows) {
        const escape = (value) => String(value).replaceAll('\\', '\\\\').replaceAll('|', '\\|').replaceAll('\n', ' ');
        markdown += `| ${row.status} | ${escape(row.project)} | ${escape(row.name)} | ${row.duration} | ${escape(row.message)} |\n`;
      }
    }
  } catch (error) {
    markdown += `Could not parse \`${input}\`: ${error.message}\n`;
  }
}

fs.writeFileSync(output, markdown);
process.stdout.write(markdown);
