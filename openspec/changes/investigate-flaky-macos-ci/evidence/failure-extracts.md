# Failure extracts

These excerpts supplement, never replace, the full logs.

## native-job-143935528219.log

```text
574: Native (macos-latest)	Run npm test	2026-12-03T01:41:48.3887610Z ✔ review-ui metadata no-op blur avoids writes and keyboard dismissal restores focus (1305.001833ms)
575: Native (macos-latest)	Run npm test	2026-12-03T01:41:49.3407220Z ✔ review-ui metadata label pointer actions survive non-focusing buttons and null relatedTarget (949.9165ms)
576: Native (macos-latest)	Run npm test	2026-12-03T01:41:50.2974850Z ✖ Project alone shows native skills guidance without per-button warnings (950.077ms)
577: Native (macos-latest)	Run npm test	2026-12-03T01:41:51.8089100Z ✔ approved stacked metadata keeps chip Remove focus and tap-to-add Labels without accidental saves (1518.491833ms)
578: Native (macos-latest)	Run npm test	2026-12-03T01:41:53.8528950Z ✔ Settings About uses disabled fields and label-row GitHub buttons with native modal rhythm (2043.524875ms)
579: Native (macos-latest)	Run npm test	2026-12-03T01:41:55.8140490Z ✔ native operational toasts leave no local error shell and recover through Refresh (1962.61225ms)
580: Native (macos-latest)	Run npm test	2026-12-03T01:41:55.8152990Z ﹣ compact status fills guest bounds with automatic tracking and sessionless navigation (0.228375ms) # Work Status is disabled
581: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.6551280Z ✔ review-ui activity transitions retain the focused button and update its icon and destination (841.023042ms)
582: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.6552680Z ﹣ status review refresh recovers subscription and initial snapshot failures without replacing context (0.182291ms) # Work Status is disabled
583: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.6554140Z ﹣ status treats an absent OpenSpec root as empty without hiding real read failures (0.053ms) # Work Status is disabled
584: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.6555320Z ﹣ status empty state requires resolved automatic references and a successful listing (0.038166ms) # Work Status is disabled
585: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.6556790Z ﹣ status Open identifies its change without tooltips and stale counts use text rather than alerts (0.034417ms) # Work Status is disabled
586: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.6558150Z ﹣ status ignores legacy tracking storage quota while retaining automatic references and tooltip updates (0.024541ms) # Work Status is disabled
587: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7229910Z ✔ selected reads share pending work and remain loaded until explicit refresh (1.087083ms)
588: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7234090Z ✔ old generations, removed changes and disposed reads never restore retained data (1.396916ms)
589: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7247540Z ✔ capacity errors do not evict loaded observations or truncate results (0.623208ms)
590: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7250100Z ✔ planning identity replacement discards late reads even with identical directory and root (0.525417ms)
591: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7256980Z ✔ project config presence honours primary fallback and safe linked planning scopes (583.193458ms)
592: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7261740Z ✔ project authoring skills extends discovery without losing core workflow skills (30.910583ms)
593: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7294780Z ✔ Work Status counts come from one real CLI listing without status or metadata reads (1130.134417ms)
594: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7296720Z ✔ retired section summary route rejects requests without invoking the CLI (3.702125ms)
595: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7298220Z ✔ settings notify allows only tooltips and reports one callback delivery failure (18.46075ms)
596: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7303920Z ✔ board request mailbox is scoped consume-once latest-wins cancellable bounded and expires (188.803334ms)
597: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7308040Z ✔ archived listing and documents decode real CLI and reject stale names and malformed output (2791.070542ms)
693: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7443830Z ℹ duration_ms 257307.830417
694: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7444140Z 
695: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7444350Z ✖ failing tests:
696: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7444550Z 
697: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7444770Z test at test/panel.test.mjs:12757:1
698: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7445530Z ✖ Project alone shows native skills guidance without per-button warnings (950.077ms)
699: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7446260Z   AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
700: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7446670Z   
701: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7446980Z   17 !== 15
702: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7447230Z   
703: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7447840Z       at file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:12786:12
704: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7450170Z       at async withPanel (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:1445:5)
705: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7451060Z       at async TestContext.<anonymous> (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:12758:3)
706: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7451780Z       at async Test.run (node:internal/test_runner/test:1409:7)
707: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7452330Z       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
708: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7452830Z     generatedMessage: true,
709: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7453200Z     code: 'ERR_ASSERTION',
710: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7453440Z     actual: 17,
711: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7453750Z     expected: 15,
712: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7453980Z     operator: 'strictEqual',
713: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7454320Z     diff: 'simple'
714: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.7458710Z   }
715: Native (macos-latest)	Run npm test	2026-12-03T01:41:56.8032060Z ##[error]Process completed with exit code 1.
716: Native (macos-latest)	Post Run actions/checkout@v6	﻿2026-12-03T01:41:56.8452180Z Post job cleanup.
717: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:41:57.4002870Z [command]/opt/homebrew/bin/git version
718: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:41:57.4176420Z git version 2.56.1
719: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:41:57.4239930Z Copying '/Users/runner/.gitconfig' to '/Users/runner/work/_temp/5575f4aa-93a0-433b-ac5e-cf0a8d2f4458/.gitconfig'
720: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:41:57.4260100Z Temporarily overriding HOME='/Users/runner/work/_temp/5575f4aa-93a0-433b-ac5e-cf0a8d2f4458' before making global git config changes
721: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:41:57.4262290Z Adding repository directory to the temporary git global config as a safe directory
722: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:41:57.4265720Z [command]/opt/homebrew/bin/git config --global --add safe.directory /Users/runner/work/openchamber-openspec/openchamber-openspec
```

## rerun-macos-job-143941046781.log

```text
546: Native (macos-latest)	Run npm test	2026-12-03T01:53:39.2503550Z ✔ shared bars keep utilities and actions outside the scrolling board and detail (1108.864125ms)
547: Native (macos-latest)	Run npm test	2026-12-03T01:53:40.6304440Z ✔ collapse storage restores sections and label search never writes saved state (1381.110625ms)
548: Native (macos-latest)	Run npm test	2026-12-03T01:54:15.5066230Z ✖ workflows retain current and new-chat launches with worktrees only for Apply (34862.894583ms)
549: Native (macos-latest)	Run npm test	2026-12-03T01:54:17.4599690Z ✔ archived cards isolate failures and open documents without editable or workflow controls (1964.601666ms)
550: Native (macos-latest)	Run npm test	2026-12-03T01:54:17.4615800Z ﹣ project actions supersede the inert footer while retaining lazy specs and isolated errors (0.450541ms) # Project authoring is disabled
551: Native (macos-latest)	Run npm test	2026-12-03T01:54:19.0391900Z ✔ metadata edits, chips and generation save canonically without board reloads (1579.736334ms)
552: Native (macos-latest)	Run npm test	2026-12-03T01:54:19.9693790Z ✔ session icons use scoped item identity, urgency and latest-session ties without reads (928.911875ms)
553: Native (macos-latest)	Run npm test	2026-12-03T01:54:22.0757710Z ✔ settings retain tooltip preference, revert failed telemetry and display commands without mutations (2104.613542ms)
554: Native (macos-latest)	Run npm test	2026-12-03T01:54:23.0803710Z ✔ settings command display requires fresh version reads and ignores stale context results (1007.458583ms)
555: Native (macos-latest)	Run npm test	2026-12-03T01:54:24.4373960Z ✔ a missing OpenSpec root returns retained Project and Change views to the setup board (1356.841958ms)
556: Native (macos-latest)	Run npm test	2026-12-03T01:54:26.2267930Z ✔ setup confirms, reconciles an unknown outcome once and explains missing skills (1788.869875ms)
557: Native (macos-latest)	Run npm test	2026-12-03T01:54:28.1977400Z ✔ missing skills warn without disabling workflows and property generation is context-bound (1970.995375ms)
558: Native (macos-latest)	Run npm test	2026-12-03T01:54:29.0496280Z ✔ long collapse keys ignore foreign stored values and storage failures keep navigation usable (852.008542ms)
559: Native (macos-latest)	Run npm test	2026-12-03T01:54:35.2845600Z ✔ Labels first activation keeps its themed surface with pointer hover (6227.155083ms)
560: Native (macos-latest)	Run npm test	2026-12-03T01:54:36.1342390Z ✔ Labels draft and caret survive theme changes after pointer activation (857.357375ms)
561: Native (macos-latest)	Run npm test	2026-12-03T01:54:43.0303320Z ✔ Labels first activation keeps its themed surface with touch hover (6894.376875ms)
562: Native (macos-latest)	Run npm test	2026-12-03T01:54:44.5587760Z ✔ Labels draft and caret survive theme changes after touch activation (1529.193584ms)
563: Native (macos-latest)	Run npm test	2026-12-03T01:54:46.3176280Z ✔ metadata blur saves, label suggestions and cancellation preserve canonical values (1756.351334ms)
564: Native (macos-latest)	Run npm test	2026-12-03T01:54:47.4414030Z ✔ new-chat targeting pins an existing worktree and ordinary linked chats do not block worktree launches (1126.529084ms)
565: Native (macos-latest)	Run npm test	2026-12-03T01:54:48.1453270Z ✔ settings work without OpenSpec and disable only CLI controls without a selected directory (704.124541ms)
566: Native (macos-latest)	Run npm test	2026-12-03T01:54:50.5375070Z ✔ old metadata operations cannot unlock or replace a later operation after returning to the same change (2391.944917ms)
567: Native (macos-latest)	Run npm test	2026-12-03T01:54:51.2669040Z ✔ metadata draft and caret survive theme changes and an ordinary refresh of the same change (729.027792ms)
568: Native (macos-latest)	Run npm test	2026-12-03T01:54:51.2704260Z ﹣ review project launch outcomes survive page navigation after dispatch (0.131458ms) # Project authoring is disabled
569: Native (macos-latest)	Run npm test	2026-12-03T01:54:52.7116540Z ✔ review unknown metadata saves reconcile without claiming a missing write succeeded (1443.228125ms)
695: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3036860Z ℹ duration_ms 322742.232375
696: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3037040Z 
697: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3037160Z ✖ failing tests:
698: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3037310Z 
699: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3037450Z test at test/panel.test.mjs:11052:1
700: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3038180Z ✖ workflows retain current and new-chat launches with worktrees only for Apply (34862.894583ms)
701: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3039170Z   locator.press: Timeout 30000ms exceeded.
702: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3039620Z   Call log:
703: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3041320Z     - waiting for locator('iframe').contentFrame().getByRole('menuitem', { name: 'New chat', exact: true })
704: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3042290Z   
705: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3042850Z       at /Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:11191:76
706: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3044080Z       at async withPanel (/Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:1445:5)
707: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3045250Z       at async TestContext.<anonymous> (/Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:11053:3) {
708: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3045870Z     name: 'TimeoutError',
709: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3047370Z     log: [ "  - waiting for locator('iframe').contentFrame().getByRole('menuitem', { name: 'New chat', exact: true })" ]
710: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3047960Z   }
711: Native (macos-latest)	Run npm test	2026-12-03T01:55:05.3421320Z ##[error]Process completed with exit code 1.
712: Native (macos-latest)	Post Run actions/checkout@v6	﻿2026-12-03T01:55:05.3682540Z Post job cleanup.
713: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.8577580Z [command]/opt/homebrew/bin/git version
714: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.9236540Z git version 2.56.1
715: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.9269930Z Copying '/Users/runner/.gitconfig' to '/Users/runner/work/_temp/edfb8c7e-d4b0-474a-8229-fd644c9fedd2/.gitconfig'
716: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.9282270Z Temporarily overriding HOME='/Users/runner/work/_temp/edfb8c7e-d4b0-474a-8229-fd644c9fedd2' before making global git config changes
717: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.9285200Z Adding repository directory to the temporary git global config as a safe directory
718: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.9288000Z [command]/opt/homebrew/bin/git config --global --add safe.directory /Users/runner/work/openchamber-openspec/openchamber-openspec
719: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.9441520Z Removing SSH command configuration
720: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.9453870Z [command]/opt/homebrew/bin/git config --local --name-only --get-regexp core\.sshCommand
721: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:05.9610290Z [command]/opt/homebrew/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
722: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:06.1252510Z Removing HTTP extra header
723: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:06.1261120Z [command]/opt/homebrew/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
724: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:06.1480860Z [command]/opt/homebrew/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
725: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:06.2955060Z Removing includeIf entries pointing to credentials config files
726: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:06.2960230Z [command]/opt/homebrew/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
727: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:06.3035340Z includeif.gitdir:/Users/runner/work/openchamber-openspec/openchamber-openspec/.git.path
728: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:06.3036320Z includeif.gitdir:/Users/runner/work/openchamber-openspec/openchamber-openspec/.git/worktrees/*.path
729: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-03T01:55:06.3036970Z includeif.gitdir:/github/workspace/.git.path
```

## setup-investigation-original-macos.log

```text
577: 2026-12-02T05:51:29.4165270Z ✔ project version and specs use real CLI and reject unlisted specs and malformed output (2251.978875ms)
578: 2026-12-02T05:51:29.4170250Z ✔ skills reports project global both none and missing verify in disposable homes (18.494042ms)
579: 2026-12-02T05:51:29.4172890Z ✖ setup installs OpenCode skills and refuses physical paths including dangling links (15139.471875ms)
580: 2026-12-02T05:51:29.4175430Z ✔ telemetry reads unset as on and writes false and true without an OpenSpec root (1465.789625ms)
581: 2026-12-02T05:51:29.4178030Z ✔ settings version preserves reported update commands and legacy install route cannot run CLI (9.564666ms)
582: 2026-12-02T05:51:29.4180940Z ✔ telemetry failures after dispatch retain an unknown mutation outcome (1.717ms)
583: 2026-12-02T05:51:29.4184700Z ✔ shared planning scope rejects link retargets without changing the CLI root (1430.629084ms)
584: 2026-12-02T05:51:29.4185870Z ✔ shared planning task containment rejects escaped custom inputs before instructions runs (607.785125ms)
585: 2026-12-02T05:51:29.4188610Z ✔ shared planning reads preserve lexical selectors, goal, multiple specs and CLI task authority (2004.343458ms)
586: 2026-12-02T05:51:29.4189620Z ✔ invalid planning links fail without dispatching mutations (12.866916ms)
587: 2026-12-02T05:51:29.4191150Z ✔ summary CLI never reads escaped goal metadata (468.12125ms)
588: 2026-12-02T05:51:29.4193040Z ✔ shared planning creation pins dispatch and reports retargeted outcomes as unknown (1142.389625ms)
589: 2026-12-02T05:51:29.4195030Z ✔ shared name-only creation rejects a planning link retarget before dispatch (733.794333ms)
590: 2026-12-02T05:51:29.4196300Z ✔ shared planning deletion preserves the link and rejects same-path directory replacement (1861.449083ms)
591: 2026-12-02T05:51:29.4197910Z ✔ shared deletion rejects replaced planning and active parent directories before removal (2369.778ms)
592: 2026-12-02T05:51:29.4200290Z ✔ rootless failed change reads verify a fresh listing before reporting availability (21.474625ms)
593: 2026-12-02T05:51:29.4203380Z ✔ real CLI missing tasks and documents report change unavailable, not missing root (994.491125ms)
594: 2026-12-02T05:51:29.4204520Z ✔ summaries batch isolates CLI diagnostics, paths and metadata with one invocation (26.470042ms)
595: 2026-12-02T05:51:29.4205520Z ✔ summaries accepts real CLI exit one while keeping a good change (691.627709ms)
596: 2026-12-02T05:51:29.4206550Z ✔ slimmer read routes use only their working command and reconcile missing tasks (25.085917ms)
597: 2026-12-02T05:51:29.4207800Z ✔ read root verification rejects missing, null, implicit and changed roots (6.438583ms)
598: 2026-12-02T05:51:29.4209080Z ✔ one request deadline stops a sequence of individually short commands (75.755333ms)
599: 2026-12-02T05:51:29.4210130Z ✔ request deadline stops an incomplete body before dispatch and keeps health live (87.448833ms)
600: 2026-12-02T05:51:29.4211840Z ✔ body receipt consumes the same budget as later CLI commands (95.496208ms)
664: 2026-12-02T05:51:29.4260360Z ℹ duration_ms 200847.184833
665: 2026-12-02T05:51:29.4260550Z 
666: 2026-12-02T05:51:29.4260690Z ✖ failing tests:
667: 2026-12-02T05:51:29.4260880Z 
668: 2026-12-02T05:51:29.4261090Z test at test/service.test.mjs:912:1
669: 2026-12-02T05:51:29.4261800Z ✖ setup installs OpenCode skills and refuses physical paths including dangling links (15139.471875ms)
670: 2026-12-02T05:51:29.4262510Z   AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
671: 2026-12-02T05:51:29.4263020Z   + actual - expected
672: 2026-12-02T05:51:29.4263480Z   
673: 2026-12-02T05:51:29.4263770Z   + undefined
674: 2026-12-02T05:51:29.4264280Z   - '/private/var/folders/q2/p1t6rgxj5fj32g1dc7dmd49r0000gn/T/openspec-setup-G6r5Ok'
675: 2026-12-02T05:51:29.4265320Z   
676: 2026-12-02T05:51:29.4265870Z       at file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/service.test.mjs:955:14
677: 2026-12-02T05:51:29.4266620Z       at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
678: 2026-12-02T05:51:29.4267560Z       at async withService (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/service.test.mjs:1859:5)
679: 2026-12-02T05:51:29.4268550Z       at async TestContext.<anonymous> (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/service.test.mjs:945:5)
680: 2026-12-02T05:51:29.4269310Z       at async Test.run (node:internal/test_runner/test:1409:7)
681: 2026-12-02T05:51:29.4269900Z       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
682: 2026-12-02T05:51:29.4270340Z     generatedMessage: true,
683: 2026-12-02T05:51:29.4270680Z     code: 'ERR_ASSERTION',
684: 2026-12-02T05:51:29.4270940Z     actual: undefined,
685: 2026-12-02T05:51:29.4271570Z     expected: '/private/var/folders/q2/p1t6rgxj5fj32g1dc7dmd49r0000gn/T/openspec-setup-G6r5Ok',
686: 2026-12-02T05:51:29.4272220Z     operator: 'strictEqual',
687: 2026-12-02T05:51:29.4272700Z     diff: 'simple'
688: 2026-12-02T05:51:29.4273010Z   }
689: 2026-12-02T05:51:29.4660100Z ##[error]Process completed with exit code 1.
690: 2026-12-02T05:51:29.4898620Z Post job cleanup.
691: 2026-12-02T05:51:29.8869280Z [command]/opt/homebrew/bin/git version
```

## panel-identity-native-46857694982-full.log

```text
349: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1743250Z   ✔ disabled Project authoring keeps presence reads gated on reopen and Refresh (2.131042ms)
350: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1743980Z ✔ release flags retain search, collapse controls and read-only Config and Specs (1824.757166ms)
351: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1745710Z ✖ Project tab changes pin the document start for pointer, touch and keyboard with short, empty or loading content (2669.511166ms)
352: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1748890Z ﹣ status entry themes before paint, sizes its frame and gates absent projects (3.269958ms) # Work Status is disabled
353: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1750110Z ﹣ status automatic references ignore legacy saved choices without tracking writes (0.065125ms) # Work Status is disabled
354: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1751210Z ﹣ status automatic tracking uses listing counts only and coalesces shown-session turns (0.027625ms) # Work Status is disabled
355: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1760870Z ﹣ status compact rows retain Open focus across activity renders and native touch sizing across refresh (0.027541ms) # Work Status is disabled
356: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1764120Z ﹣ status offers only scoped Open at every stage and hides all progress for zero tasks (0.034459ms) # Work Status is disabled
357: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1765250Z ﹣ status failed listings retain last-known counts and disable Open until recovery (0.035541ms) # Work Status is disabled
358: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1767070Z ﹣ status inference waits for coverage and accepts only matching active item identities before exact worktree fallback (0.028334ms) # Work Status is disabled
359: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1770070Z ﹣ status handoff selects on a mounted or closed rail and reuses its scaffold dialogue without board refresh (0.026ms) # Work Status is disabled
360: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1771140Z ﹣ status handoff cancels unsupported openers and ignores page frames and stale sessions (0.030042ms) # Work Status is disabled
361: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1773240Z ﹣ status tooltip preference follows saved board settings without status reads (0.159209ms) # Work Status is disabled
362: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1775800Z ﹣ status held listing cannot restore a previous session's automatic reference (0.024791ms) # Work Status is disabled
363: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1776790Z ﹣ status exact worktree fallback excludes bulk items and archived names (0.022708ms) # Work Status is disabled
364: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1777750Z ﹣ status queues one listing refresh without summary workers or visibility revalidation (0.022666ms) # Work Status is disabled
365: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1778680Z ﹣ status cache keeps fifty contexts, restores device snapshots and gates device support (0.018791ms) # Work Status is disabled
366: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1779880Z ﹣ status handoff lost replies cancel once, duplicate events do not replay and phone disposal preserves request (0.017208ms) # Work Status is disabled
367: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1781350Z ﹣ status pending Open cancels without navigation after session replacement (0.018167ms) # Work Status is disabled
368: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1782710Z ﹣ status handoff rejects stale loaded changes and late claims after context replacement (0.018833ms) # Work Status is disabled
369: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1783780Z ﹣ status tooltip notification failure retains saved preference until explicit reread (0.020916ms) # Work Status is disabled
370: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1784700Z ﹣ status taskless long names truncate before Open without a goal or progress block (0.192209ms) # Work Status is disabled
371: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1785730Z ﹣ status device cache failure stays optional and listing failures disable stale actions (0.021625ms) # Work Status is disabled
372: Native (macos-latest)	Run npm test	2026-12-02T10:07:23.1786770Z ﹣ status held refresh retains the compact row and guards Open until listing completion (0.01875ms) # Work Status is disabled
669: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3945250Z ℹ duration_ms 199881.457833
670: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3946940Z 
671: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3947360Z ✖ failing tests:
672: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3947720Z 
673: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3948190Z test at test/panel.test.mjs:2109:1
674: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3949570Z ✖ Project tab changes pin the document start for pointer, touch and keyboard with short, empty or loading content (2669.511166ms)
675: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3950330Z   AssertionError [ERR_ASSERTION]: tab selection reuses scoped reads
676: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3951400Z   
677: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3951980Z   2 !== 0
678: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3952500Z   
679: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3953580Z       at file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:2187:16
680: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3954600Z       at async withPanel (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:762:5)
681: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3955590Z       at async TestContext.<anonymous> (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:2110:3)
682: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3956340Z       at async Test.run (node:internal/test_runner/test:1409:7)
683: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3956950Z       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
684: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3957350Z     generatedMessage: false,
685: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3957670Z     code: 'ERR_ASSERTION',
686: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3957890Z     actual: 2,
687: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3958180Z     expected: 0,
688: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3958600Z     operator: 'strictEqual',
689: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3959000Z     diff: 'simple'
690: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.3959260Z   }
691: Native (macos-latest)	Run npm test	2026-12-02T10:09:48.4111720Z ##[error]Process completed with exit code 1.
692: Native (macos-latest)	Post Run actions/checkout@v6	﻿2026-12-02T10:09:48.4300310Z Post job cleanup.
693: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-02T10:09:48.7801720Z [command]/opt/homebrew/bin/git version
694: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-02T10:09:48.8074770Z git version 2.56.1
695: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-02T10:09:48.8119810Z Copying '/Users/runner/.gitconfig' to '/Users/runner/work/_temp/3bca5c87-fe8e-4118-9c03-674656338a17/.gitconfig'
696: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-02T10:09:48.8129780Z Temporarily overriding HOME='/Users/runner/work/_temp/3bca5c87-fe8e-4118-9c03-674656338a17' before making global git config changes
697: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-02T10:09:48.8131930Z Adding repository directory to the temporary git global config as a safe directory
698: Native (macos-latest)	Post Run actions/checkout@v6	2026-12-02T10:09:48.8134120Z [command]/opt/homebrew/bin/git config --global --add safe.directory /Users/runner/work/openchamber-openspec/openchamber-openspec
```

## setup-diagnostic-native-46864923382-full.log

```text
491: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.6669610Z   ✔ disabled Project authoring keeps presence reads gated on reopen and Refresh (5.329083ms)
492: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.6771830Z ✔ release flags retain search, collapse controls and read-only Config and Specs (1985.479666ms)
493: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.6874350Z ✖ Project tab changes pin the document start for pointer, touch and keyboard with short, empty or loading content (3532.981ms)
494: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.6980150Z ﹣ status entry themes before paint, sizes its frame and gates absent projects (1.812542ms) # Work Status is disabled
495: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7079500Z ﹣ status automatic references ignore legacy saved choices without tracking writes (0.066667ms) # Work Status is disabled
496: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7186030Z ﹣ status automatic tracking uses listing counts only and coalesces shown-session turns (0.045667ms) # Work Status is disabled
497: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7287220Z ﹣ status compact rows retain Open focus across activity renders and native touch sizing across refresh (0.0725ms) # Work Status is disabled
498: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7389540Z ﹣ status offers only scoped Open at every stage and hides all progress for zero tasks (0.035625ms) # Work Status is disabled
499: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7492060Z ﹣ status failed listings retain last-known counts and disable Open until recovery (0.034083ms) # Work Status is disabled
500: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7595000Z ﹣ status inference waits for coverage and accepts only matching active item identities before exact worktree fallback (0.02475ms) # Work Status is disabled
501: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7697800Z ﹣ status handoff selects on a mounted or closed rail and reuses its scaffold dialogue without board refresh (0.03375ms) # Work Status is disabled
502: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7802710Z ﹣ status handoff cancels unsupported openers and ignores page frames and stale sessions (0.108917ms) # Work Status is disabled
503: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.7904850Z ﹣ status tooltip preference follows saved board settings without status reads (0.070375ms) # Work Status is disabled
504: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8007090Z ﹣ status held listing cannot restore a previous session's automatic reference (0.056667ms) # Work Status is disabled
505: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8108630Z ﹣ status exact worktree fallback excludes bulk items and archived names (0.161042ms) # Work Status is disabled
506: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8208630Z ﹣ status queues one listing refresh without summary workers or visibility revalidation (0.038917ms) # Work Status is disabled
507: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8310450Z ﹣ status cache keeps fifty contexts, restores device snapshots and gates device support (0.235ms) # Work Status is disabled
508: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8415380Z ﹣ status handoff lost replies cancel once, duplicate events do not replay and phone disposal preserves request (0.137083ms) # Work Status is disabled
509: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8514930Z ﹣ status pending Open cancels without navigation after session replacement (0.108167ms) # Work Status is disabled
510: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8616360Z ﹣ status handoff rejects stale loaded changes and late claims after context replacement (0.089709ms) # Work Status is disabled
511: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8718900Z ﹣ status tooltip notification failure retains saved preference until explicit reread (0.098ms) # Work Status is disabled
512: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8822470Z ﹣ status taskless long names truncate before Open without a goal or progress block (0.071791ms) # Work Status is disabled
513: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.8928640Z ﹣ status device cache failure stays optional and listing failures disable stale actions (0.340875ms) # Work Status is disabled
514: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:50:30.9034020Z ﹣ status held refresh retains the compact row and guards Open until listing completion (0.1055ms) # Work Status is disabled
690: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:30.8392000Z ✔ review-ui metadata no-op blur avoids writes and keyboard dismissal restores focus (1767.121041ms)
691: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:32.2740190Z ✔ review-ui metadata label pointer actions survive non-focusing buttons and null relatedTarget (1435.087833ms)
692: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:33.0755670Z ✖ Project alone shows native skills guidance without per-button warnings (800.00425ms)
693: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:34.5324280Z ✔ approved stacked metadata keeps chip Remove focus and tap-to-add Labels without accidental saves (1456.826166ms)
694: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:36.2776300Z ✔ Settings About uses disabled fields and label-row GitHub buttons with native modal rhythm (1734.775416ms)
695: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:37.9356670Z ✔ native operational toasts leave no local error shell and recover through Refresh (1666.625292ms)
696: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:37.9376020Z ﹣ compact status fills guest bounds with automatic tracking and sessionless navigation (0.238459ms) # Work Status is disabled
697: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.7470090Z ✔ review-ui activity transitions retain the focused button and update its icon and destination (810.407375ms)
698: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.7477550Z ﹣ status review refresh recovers subscription and initial snapshot failures without replacing context (0.24075ms) # Work Status is disabled
699: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.7479420Z ﹣ status treats an absent OpenSpec root as empty without hiding real read failures (0.071708ms) # Work Status is disabled
700: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.7480460Z ﹣ status empty state requires resolved automatic references and a successful listing (0.110792ms) # Work Status is disabled
701: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.7481900Z ﹣ status Open identifies its change without tooltips and stale counts use text rather than alerts (0.069625ms) # Work Status is disabled
702: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.7483350Z ﹣ status ignores legacy tracking storage quota while retaining automatic references and tooltip updates (0.099125ms) # Work Status is disabled
703: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8244080Z ✔ selected reads share pending work and remain loaded until explicit refresh (0.855167ms)
704: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8270610Z ✔ old generations, removed changes and disposed reads never restore retained data (0.906792ms)
705: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8298480Z ✔ capacity errors do not evict loaded observations or truncate results (0.259ms)
706: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8299630Z ✔ planning identity replacement discards late reads even with identical directory and root (0.163875ms)
707: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8301530Z ✔ project config presence honours primary fallback and safe linked planning scopes (474.670666ms)
708: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8302900Z ✔ project authoring skills extends discovery without losing core workflow skills (52.440916ms)
709: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8303890Z ✔ Work Status counts come from one real CLI listing without status or metadata reads (1271.322875ms)
710: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8306490Z ✔ retired section summary route rejects requests without invoking the CLI (3.90375ms)
711: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8307640Z ✔ settings notify allows only tooltips and reports one callback delivery failure (12.524333ms)
712: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8308730Z ✔ board request mailbox is scoped consume-once latest-wins cancellable bounded and expires (140.495292ms)
713: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8309840Z ✔ archived listing and documents decode real CLI and reject stale names and malformed output (3480.810333ms)
819: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8455720Z ℹ duration_ms 259337.756375
820: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8456110Z 
821: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8456430Z ✖ failing tests:
822: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8456600Z 
823: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8456870Z test at test/panel.test.mjs:2045:1
824: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8457780Z ✖ Project tab changes pin the document start for pointer, touch and keyboard with short, empty or loading content (3532.981ms)
825: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8458610Z   AssertionError [ERR_ASSERTION]: tab selection reuses scoped reads
826: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8459050Z   
827: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8459260Z   2 !== 0
828: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8459470Z   
829: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8460030Z       at file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:2123:16
830: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8461580Z       at async withPanel (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:762:5)
831: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8462770Z       at async TestContext.<anonymous> (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:2046:3)
832: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8463520Z       at async Test.run (node:internal/test_runner/test:1409:7)
833: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8464050Z       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
834: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8464590Z     generatedMessage: false,
835: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8464880Z     code: 'ERR_ASSERTION',
836: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8465190Z     actual: 2,
837: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8465510Z     expected: 0,
838: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8465820Z     operator: 'strictEqual',
839: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8466150Z     diff: 'simple'
840: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8466420Z   }
841: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8466570Z 
842: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8470240Z test at test/panel.test.mjs:11892:1
843: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8471100Z ✖ Project alone shows native skills guidance without per-button warnings (800.00425ms)
844: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8471790Z   AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
845: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8472960Z   
846: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8473240Z   17 !== 15
847: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8473560Z   
848: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8474150Z       at file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:11921:12
849: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8475180Z       at async withPanel (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:762:5)
850: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8476420Z       at async TestContext.<anonymous> (file:///Users/runner/work/openchamber-openspec/openchamber-openspec/test/panel.test.mjs:11893:3)
851: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8477900Z       at async Test.run (node:internal/test_runner/test:1409:7)
852: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8478680Z       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
853: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8479120Z     generatedMessage: true,
854: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8479430Z     code: 'ERR_ASSERTION',
855: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8479740Z     actual: 17,
856: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8480030Z     expected: 15,
857: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8480380Z     operator: 'strictEqual',
858: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8480710Z     diff: 'simple'
859: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.8481130Z   }
860: Setup diagnostic (original-pr)	Run npm test	2026-12-02T10:53:38.9150420Z ##[error]Process completed with exit code 1.
861: Setup diagnostic (original-pr)	Post Run actions/checkout@v6	﻿2026-12-02T10:53:38.9557790Z Post job cleanup.
862: Setup diagnostic (original-pr)	Post Run actions/checkout@v6	2026-12-02T10:53:39.4078260Z [command]/opt/homebrew/bin/git version
863: Setup diagnostic (original-pr)	Post Run actions/checkout@v6	2026-12-02T10:53:39.4364460Z git version 2.56.1
864: Setup diagnostic (original-pr)	Post Run actions/checkout@v6	2026-12-02T10:53:39.4395260Z Copying '/Users/runner/.gitconfig' to '/Users/runner/work/_temp/892e32ea-c5e4-4554-849e-f2cbc40cdde6/.gitconfig'
865: Setup diagnostic (original-pr)	Post Run actions/checkout@v6	2026-12-02T10:53:39.4405040Z Temporarily overriding HOME='/Users/runner/work/_temp/892e32ea-c5e4-4554-849e-f2cbc40cdde6' before making global git config changes
866: Setup diagnostic (original-pr)	Post Run actions/checkout@v6	2026-12-02T10:53:39.4406010Z Adding repository directory to the temporary git global config as a safe directory
867: Setup diagnostic (original-pr)	Post Run actions/checkout@v6	2026-12-02T10:53:39.4409470Z [command]/opt/homebrew/bin/git config --global --add safe.directory /Users/runner/work/openchamber-openspec/openchamber-openspec
```
