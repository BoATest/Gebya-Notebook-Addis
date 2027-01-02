# Plans & Open Decisions

Working index for launch readiness. These files are current; historical snapshots in `docs/archive/` are not.

| File | Status | What it covers |
| --- | --- | --- |
| [`launch-readiness-batch.md`](./launch-readiness-batch.md) | In review (PR `fix/launch-readiness-batch`) | Ranked findings P1–P9, what shipped in this batch, what remains, verification commands. |
| [`pilot-kit.md`](./pilot-kit.md) | Ready to use | First-cohort pilot runbook, activation metrics, feedback loop. |
| [`monetization-decision.md`](./monetization-decision.md) | **Open decision** | Who pays (merchant subscription vs lender/DFI) and what must exist before charging. |
| [`d2-reminder-paylink-spike.md`](./d2-reminder-paylink-spike.md) | Spike / not scheduled | Putting a pay or statement link into Telegram reminders. |
| [`p9-i18n-consolidation.md`](./p9-i18n-consolidation.md) | Planned | Extracting inline Amharic/English ternaries into reviewable dictionaries. |
| [`production-readiness-template.md`](./production-readiness-template.md) | Current | Six-area production-readiness checklist for feature/launch PRs (mirrored by `.github/pull_request_template.md`). |
| [`load-test-baseline.md`](./load-test-baseline.md) | Current (staging run pending) | Rate-limiter bottleneck fix, local verification numbers, harness validation, and DB-backed staging run plan. |

Suggested order after this batch: (1) native-speaker review of the two rewritten Amharic screens, (2) decide monetization (D1), (3) run the pilot and watch activation, (4) schedule D2 and P9 only if the pilot signals demand.
