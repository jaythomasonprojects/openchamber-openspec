# RC1 immutable source context

Revision: `a51939afebb0700de6a3c26bc991ec3b0463c423`. Excerpts are line-numbered from `git show`.

## test/panel.test.mjs:1411-1480

```text
1411: async function withPanel(run) {
1412:   const [html, js] = await Promise.all([
1413:     readFile(new URL("../panel/index.html", import.meta.url)),
1414:     readFile(new URL("../panel/main.js", import.meta.url)),
1415:   ]);
1416:   const server = createServer(async (request, response) => {
1417:     const path = new URL(request.url, "http://127.0.0.1").pathname;
1418:     if (path === "/") {
1419:       response.setHeader("content-type", "text/html");
1420:       response.end(hostHtml(new URL(request.url, "http://localhost").searchParams.has("status")));
1421:     } else if (path === "/panel/index.html") {
1422:       response.setHeader("content-type", "text/html");
1423:       response.end(html);
1424:     } else if (path === "/panel/main.js") {
1425:       response.setHeader("content-type", "text/javascript");
1426:       response.end(js);
1427:     } else if (path === "/panel/status.html" || path === "/panel/status.js") {
1428:       response.setHeader("content-type", path.endsWith(".html") ? "text/html" : "text/javascript");
1429:       try {
1430:         response.end(await readFile(new URL(".." + path, import.meta.url)));
1431:       } catch {
1432:         response.statusCode = 404;
1433:         response.end();
1434:       }
1435:     } else {
1436:       response.statusCode = 404;
1437:       response.end();
1438:     }
1439:   });
1440:   await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
1441:   let browser;
1442:   const pageErrors = [];
1443:   try {
1444:     browser = await browserType.launch({ headless: true });
1445:     await run(
1446:       {
1447:         newPage: async (...args) => {
1448:           const page = await browser.newPage(...args);
1449:           page.on("pageerror", (error) => pageErrors.push(error.message));
1450:           return page;
1451:         },
1452:       },
1453:       `http://127.0.0.1:${server.address().port}`,
1454:     );
1455:     if (pageErrors.length) throw new Error(`Browser page error: ${pageErrors.join("; ")}`);
1456:   } finally {
1457:     const cleanup = await Promise.allSettled([
1458:       ...(browser ? [browser.close()] : []),
1459:       new Promise((resolve, reject) =>
1460:         server.close((error) => (error ? reject(error) : resolve())),
1461:       ),
1462:     ]);
1463:     const failures = cleanup.filter((result) => result.status === "rejected");
1464:     if (failures.length) throw new AggregateError(failures.map((result) => result.reason));
1465:   }
1466: }
1467: 
1468: const manifestPath = fileURLToPath(new URL("../package.json", import.meta.url));
1469: 
1470: test("a build under another manifest panel id references only that id", async () => {
1471:   const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
1472:   const releaseId = manifest.openchamber.contributes.panel.id;
1473:   manifest.openchamber.contributes.panel.id = "side-by-side-copy";
1474:   const alternateManifest = {
1475:     name: "alternate-manifest",
1476:     setup(build) {
1477:       build.onLoad({ filter: /package\.json$/ }, (args) =>
1478:         args.path === manifestPath
1479:           ? { contents: JSON.stringify(manifest), loader: "json" }
1480:           : undefined,
```

## test/panel.test.mjs:10970-11195

```text
10970:     );
10971:     await panel.getByRole("button", { name: "Refresh", exact: true }).waitFor();
10972:     assert.equal(
10973:       await panel
10974:         .getByRole("button", { name: "In progress 1", exact: true })
10975:         .getAttribute("aria-expanded"),
10976:       "false",
10977:     );
10978:     await page.evaluate(() => __areas("first-change", ["billing"]));
10979:     await panel.getByRole("button", { name: "Refresh", exact: true }).click();
10980:     await panel
10981:       .locator(".change-card .affected-areas")
10982:       .filter({ hasText: "billing" })
10983:       .waitFor({ state: "attached" });
10984:     const writes = await page.evaluate(
10985:       () => __requests.filter((item) => item.path === "storage" && item.body.op === "set").length,
10986:     );
10987:     await panel.getByRole("searchbox").fill("billing");
10988:     await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
10989:     await panel.getByRole("searchbox").fill("");
10990:     assert.equal(
10991:       await panel
10992:         .getByRole("button", { name: "In progress 1", exact: true })
10993:         .getAttribute("aria-expanded"),
10994:       "false",
10995:     );
10996:     assert.equal(
10997:       await page.evaluate(
10998:         () => __requests.filter((item) => item.path === "storage" && item.body.op === "set").length,
10999:       ),
11000:       writes,
11001:     );
11002:     await page.reload();
11003:     await panel.getByRole("button", { name: "In progress 1", exact: true }).waitFor();
11004:     assert.equal(
11005:       await panel
11006:         .getByRole("button", { name: "In progress 1", exact: true })
11007:         .getAttribute("aria-expanded"),
11008:       "false",
11009:     );
11010:     await panel.getByRole("button", { name: "Expand all", exact: true }).click();
11011:     assert.equal(
11012:       await panel
11013:         .getByRole("button", { name: "Archived 0", exact: true })
11014:         .getAttribute("aria-expanded"),
11015:       "true",
11016:     );
11017:     await panel.getByRole("button", { name: "Collapse all", exact: true }).click();
11018:     assert.equal(
11019:       await panel
11020:         .getByRole("button", { name: "Ready 1", exact: true })
11021:         .getAttribute("aria-expanded"),
11022:       "false",
11023:     );
11024:     assert.equal(
11025:       await page.evaluate(() =>
11026:         __requests
11027:           .filter((item) => item.path === "storage")
11028:           .every((item) => item.body.key.length <= 128),
11029:       ),
11030:       true,
11031:     );
11032:     await page.evaluate(() => __directory("/other"));
11033:     await panel.getByRole("button", { name: "Ready 0", exact: true }).waitFor();
11034:     assert.equal(
11035:       await panel
11036:         .getByRole("button", { name: "Ready 0", exact: true })
11037:         .getAttribute("aria-expanded"),
11038:       "true",
11039:     );
11040:     await page.evaluate(() => __directory("/tmp/fixture-project"));
11041:     await panel.getByRole("button", { name: "Ready 1", exact: true }).waitFor();
11042:     assert.equal(
11043:       await panel
11044:         .getByRole("button", { name: "Ready 1", exact: true })
11045:         .getAttribute("aria-expanded"),
11046:       "false",
11047:     );
11048:     await page.close();
11049:   });
11050: });
11051: 
11052: test("workflows retain current and new-chat launches with worktrees only for Apply", async () => {
11053:   await withPanel(async (browser, url) => {
11054:     for (const hasTouch of [false, true]) {
11055:       const page = await browser.newPage({ hasTouch });
11056:       await page.goto(url);
11057:       const panel = page.frameLocator("iframe");
11058:       const card = panel
11059:         .locator(".change-card")
11060:         .filter({ has: panel.getByRole("button", { name: "first-change", exact: true }) });
11061:       await card.waitFor();
11062:       assert.deepEqual(await card.locator(".workflow-main").allTextContents(), ["Apply"]);
11063:       await card.getByRole("button", { name: "More", exact: true }).click();
11064:       await panel.getByRole("menuitem", { name: "Verify in current chat", exact: true }).click();
11065:       await page.waitForFunction(() => __requests.some((item) => item.path === "attach"));
11066:       assert.match(await page.evaluate(() => __draft()), /openspec-verify-change/);
11067:       assert.equal(
11068:         await page.evaluate(
11069:           () => __requests.filter((item) => item.path === "start-session").length,
11070:         ),
11071:         0,
11072:       );
11073:       const attachment = await page.evaluate(
11074:         () => __requests.filter((item) => item.path === "attach").at(-1).body,
11075:       );
11076:       assert.equal(attachment.providerId, "openspec-board");
11077:       assert.equal(attachment.id, "first-change");
11078:       assert.equal(attachment.data.change, "first-change");
11079:       await card.getByRole("button", { name: "More", exact: true }).click();
11080:       await panel.getByRole("menuitem", { name: "Verify in new chat", exact: true }).click();
11081:       await page.waitForFunction(() => __requests.some((item) => item.path === "start-session"));
11082:       const chat = await page.evaluate(
11083:         () => __requests.filter((item) => item.path === "start-session").at(-1).body,
11084:       );
11085:       assert.equal(chat.providerId, "openspec-board");
11086:       assert.equal(chat.worktree, undefined);
11087:       assert.match(chat.text, /openspec-verify-change/);
11088:       assert.deepEqual(chat.data, attachment.data);
11089:       await page.evaluate(() =>
11090:         __startResult({
11091:           sessionId: "apply-session",
11092:           directory: "/apply-tree",
11093:           worktree: { name: "first-change", directory: "/apply-tree" },
11094:           sent: "sent",
11095:           linked: true,
11096:         }),
11097:       );
11098:       await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
11099:       await panel.getByRole("menuitem", { name: "New worktree", exact: true }).click();
11100:       await page.waitForFunction(
11101:         () => __requests.filter((item) => item.path === "start-session").length === 2,
11102:       );
11103:       await card.getByRole("button", { name: "More", exact: true }).waitFor();
11104:       assert.equal(
11105:         await page.evaluate(
11106:           () =>
11107:             __requests.filter((item) => item.path === "start-session").at(-1).body.worktree.name,
11108:         ),
11109:         "first-change",
11110:       );
11111:       await page.evaluate(() => __proposalStatus("ready"));
11112:       await panel.getByRole("button", { name: "Refresh", exact: true }).click();
11113:       await card.getByRole("button", { name: "Propose", exact: true }).waitFor();
11114:       assert.deepEqual(await card.locator(".workflow-main").allTextContents(), ["Propose"]);
11115:       await card.getByRole("button", { name: "first-change", exact: true }).click();
11116:       assert.deepEqual(await panel.locator(".detail .workflow-main").allTextContents(), [
11117:         "Propose",
11118:       ]);
11119:       await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
11120:       await page.evaluate(() => {
11121:         __proposalStatus("done");
11122:         __edit("Complete");
11123:       });
11124:       await panel.getByRole("button", { name: "Refresh", exact: true }).click();
11125:       await card.getByRole("button", { name: "Archive", exact: true }).waitFor();
11126:       assert.deepEqual(await card.locator(".workflow-main").allTextContents(), ["Archive"]);
11127:       await page.evaluate(() => __clearTasks());
11128:       await panel.getByRole("button", { name: "Refresh", exact: true }).click();
11129:       await card.getByRole("button", { name: "Apply", exact: true }).waitFor();
11130:       assert.deepEqual(await card.locator(".workflow-main").allTextContents(), ["Apply"]);
11131:       await card.getByRole("button", { name: "More", exact: true }).click();
11132:       await panel.getByRole("menuitem", { name: "Update in current chat", exact: true }).click();
11133:       await page.waitForFunction(() => __draft().includes("openspec-update-change"));
11134:       assert.match(await page.evaluate(() => __draft()), /Do not implement tasks or edit code/);
11135:       assert.equal(
11136:         await card.getByRole("button", { name: "Apply", exact: true }).getAttribute("data-variant"),
11137:         "default",
11138:       );
11139:       assert.equal(
11140:         await card.getByRole("button", { name: "More", exact: true }).getAttribute("data-variant"),
11141:         "secondary",
11142:       );
11143:       assert.equal(
11144:         await card
11145:           .locator(".workflow-button")
11146:           .first()
11147:           .evaluate((n) => getComputedStyle(n.parentElement.parentElement).gap),
11148:         "6px",
11149:       );
11150:       await card.getByRole("button", { name: "first-change", exact: true }).click();
11151:       const footer = panel.locator(".detail-footer");
11152:       assert.deepEqual(await footer.locator(".workflow-main").allTextContents(), ["Apply"]);
11153:       for (const width of [1076, 640, 360]) {
11154:         await page.setViewportSize({ width, height: 700 });
11155:         const geometry = await footer.evaluate((n) => {
11156:           const groups = [...n.querySelectorAll(".workflow-button")];
11157:           return {
11158:             gap: getComputedStyle(groups[0].parentElement.parentElement).gap,
11159:             joined: groups.every((group) => {
11160:               const [main, menu] = group.querySelectorAll("button");
11161:               return (
11162:                 Math.abs(main.getBoundingClientRect().right - menu.getBoundingClientRect().left) < 1
11163:               );
11164:             }),
11165:             rows: new Set(
11166:               [...n.querySelectorAll("button")].map((b) => b.getBoundingClientRect().top),
11167:             ).size,
11168:           };
11169:         });
11170:         assert.equal(geometry.gap, width <= 640 ? "4px" : "6px");
11171:         assert.equal(geometry.joined, true);
11172:         if (!hasTouch || width > 640) assert.equal(geometry.rows, 1);
11173:         assert.equal(
11174:           await footer
11175:             .locator("button")
11176:             .first()
11177:             .evaluate((n) => n.getBoundingClientRect().height),
11178:           hasTouch ? 44 : 28,
11179:         );
11180:       }
11181:       await page.evaluate(() => __fontSize("20px"));
11182:       await panel.locator('html[style*="font-size: 20px"]').waitFor();
11183:       assert.equal(
11184:         await panel.locator("html").evaluate((n) => n.scrollWidth <= n.clientWidth),
11185:         true,
11186:       );
11187:       const menu = footer.getByRole("button", { name: "Run Apply in", exact: true });
11188:       await menu.focus();
11189:       await menu.press("Enter");
11190:       await panel.getByRole("menuitem", { name: "New chat", exact: true }).waitFor();
11191:       await panel.getByRole("menuitem", { name: "New chat", exact: true }).press("Escape");
11192:       await page.close();
11193:     }
11194:   });
11195: });
```

## test/panel.test.mjs:12715-12815

```text
12715:     const panel = page.frameLocator("iframe");
12716:     await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
12717:     await page.evaluate(() => __areas("second-change", ["frontend"]));
12718:     await panel.getByRole("button", { name: "Refresh", exact: true }).click();
12719:     await panel.getByRole("button", { name: "first-change", exact: true }).click();
12720:     await panel.locator(".metadata-label-box").click({
12721:       position: {
12722:         x: await panel.locator(".metadata-label-box").evaluate((node) => node.clientWidth - 4),
12723:         y: 4,
12724:       },
12725:     });
12726:     const input = panel.getByRole("textbox", { name: "Add label", exact: true });
12727:     await input.evaluate((node) => {
12728:       node.closest(".metadata-editor").addEventListener("mousedown", (event) => {
12729:         if (event.target.closest("button")) {
12730:           event.preventDefault();
12731:           node.blur();
12732:         }
12733:       });
12734:     });
12735:     const clickWithoutFocus = async (button) => {
12736:       const box = await button.boundingBox();
12737:       await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
12738:       await page.mouse.down();
12739:       await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
12740:       assert.equal(await input.isVisible(), true);
12741:       await page.mouse.up();
12742:     };
12743:     await clickWithoutFocus(panel.getByRole("button", { name: "frontend", exact: true }));
12744:     await panel.getByRole("button", { name: "Remove frontend", exact: true }).waitFor();
12745:     await clickWithoutFocus(panel.getByRole("button", { name: "Remove frontend", exact: true }));
12746:     assert.equal(await input.isVisible(), true);
12747:     assert.equal(await input.evaluate((node) => node === document.activeElement), true);
12748:     await input.press("Escape");
12749:     assert.equal(
12750:       await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
12751:       0,
12752:     );
12753:     await page.close();
12754:   });
12755: });
12756: 
12757: test("Project alone shows native skills guidance without per-button warnings", async (t) => {
12758:   await withPanel(async (browser, url) => {
12759:     const page = await browser.newPage();
12760:     await page.goto(url);
12761:     const panel = page.frameLocator("iframe");
12762:     await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
12763:     await page.evaluate(() => __skills([]));
12764:     await panel.getByRole("button", { name: "Refresh" }).click();
12765:     await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
12766:     assert.equal(await panel.getByRole("alert").count(), 0);
12767:     await panel.getByRole("button", { name: "Project and specs" }).click();
12768:     const alert = panel.locator(".project-notices").getByRole("alert");
12769:     await alert.filter({ hasText: "openspec-verify-change" }).waitFor();
12770:     const planningRoot = panel.getByRole("textbox", { name: "Planning root", exact: true });
12771:     const originalField = await planningRoot.elementHandle();
12772:     assert.equal(
12773:       await planningRoot.evaluate(
12774:         (n) =>
12775:           n.closest(".oc-sdk-field").getBoundingClientRect().top -
12776:           document.querySelector(".project-notices").getBoundingClientRect().bottom,
12777:       ),
12778:       16,
12779:     );
12780:     const refresh = panel.getByRole("button", { name: "Refresh", exact: true });
12781:     await refresh.focus();
12782:     const reads = await page.evaluate(() => __requests.length);
12783:     await page.evaluate(() => __theme("light"));
12784:     assert.equal(await refresh.evaluate((n) => document.activeElement === n), true);
12785:     assert.equal(await originalField.evaluate((n) => n.isConnected), true);
12786:     assert.equal(await page.evaluate(() => __requests.length), reads);
12787:     assert.match(await alert.innerText(), /openspec config profile.*openspec update/s);
12788:     assert.equal(await alert.locator("code").count(), 2);
12789:     await t.test(
12790:       "disabled Project authoring has no per-button warnings",
12791:       {
12792:         skip: releaseFeatures.projectAuthoring && "Project authoring is enabled",
12793:       },
12794:       async () => {
12795:         assert.equal(await panel.locator(".project-page .workflow-button").count(), 0);
12796:       },
12797:     );
12798:     await page.evaluate(() =>
12799:       __skills([
12800:         "openspec-propose",
12801:         "openspec-explore",
12802:         "openspec-apply-change",
12803:         "openspec-update-change",
12804:         "openspec-verify-change",
12805:         "openspec-archive-change",
12806:       ]),
12807:     );
12808:     await refresh.click();
12809:     await panel.locator(".project-notices").waitFor({ state: "hidden" });
12810:     assert.equal(
12811:       await planningRoot.evaluate(
12812:         (n) =>
12813:           n.closest(".oc-sdk-field").getBoundingClientRect().top -
12814:           document.querySelector(".project-page .view-scroll").getBoundingClientRect().top,
12815:       ),
```

## .github/workflows/verify.yml

```text
name: Verify

on:
  push:
    branches: [dev, main]
  pull_request:
    branches: [dev, main]

permissions:
  contents: read

jobs:
  native:
    name: Native (${{ matrix.os }})
    runs-on: ${{ matrix.os }}
    timeout-minutes: 20
    strategy:
      fail-fast: false
      matrix:
        os: [windows-latest, macos-latest]
    env:
      OPENSPEC_TELEMETRY: "0"
      OPENSPEC_TEST_INSTALL: npm
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: "24"
          cache: npm
      - run: npm ci
      - run: npm install --global @fission-ai/openspec@2.1.0
      - run: npx playwright install chromium
      - run: npm run build:service
      - name: Installed npm launcher
        run: node --test --test-name-pattern="CLI launches installed OpenSpec" test/service.test.mjs
      - run: npm test
      - name: Install pinned standalone OpenSpec
        shell: pwsh
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          $platform = if ($IsWindows) { "windows" } else { "darwin" }
          $architecture = $env:RUNNER_ARCH.ToLowerInvariant()
          $extension = if ($IsWindows) { "zip" } else { "tar.gz" }
          $asset = "openspec-$platform-$architecture.$extension"
          $download = Join-Path $env:RUNNER_TEMP "openspec-release"
          $install = Join-Path $env:RUNNER_TEMP "openspec-standalone"
          New-Item -ItemType Directory -Force $download, $install | Out-Null
          gh release download v2.1.0 --repo Fission-AI/OpenSpec --pattern $asset --pattern SHA256SUMS --dir $download
          if ($LASTEXITCODE -ne 0) { throw "OpenSpec release download failed" }
          $archive = Join-Path $download $asset
          $checksum = @(Get-Content (Join-Path $download "SHA256SUMS") | Where-Object {
            ($_ -split '\s+')[-1].TrimStart('*') -eq $asset
          })
          if ($checksum.Count -ne 1) { throw "Expected one checksum for $asset" }
          $expected = ($checksum[0] -split '\s+')[0]
          if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne $expected) {
            throw "OpenSpec checksum mismatch"
          }
          tar -xf $archive -C $install
          if ($LASTEXITCODE -ne 0) { throw "OpenSpec archive extraction failed" }
          $install | Out-File -FilePath $env:GITHUB_PATH -Encoding utf8 -Append
      - name: Installed standalone launcher
        shell: pwsh
        env:
          OPENSPEC_TEST_INSTALL: standalone
        run: |
          $binary = if ($IsWindows) { "openspec.exe" } else { "openspec" }
          $expected = Join-Path $env:RUNNER_TEMP "openspec-standalone" $binary
          $resolved = (Get-Command openspec -CommandType Application | Select-Object -First 1).Source
          if ($resolved -ne $expected) { throw "Wrong OpenSpec selected: $resolved" }
          node --test --test-name-pattern="CLI launches installed OpenSpec" test/service.test.mjs
```

## package.json

```text
{
  "name": "openchamber-openspec",
  "version": "1.4.0-rc.1",
  "private": true,
  "type": "module",
  "scripts": {
    "preversion": "npm run check",
    "version": "npm run build && git add panel/main.js panel/status.js service/main.js",
    "build": "npm run build:panel && npm run build:status && npm run build:service",
    "build:panel": "esbuild src/panel.ts --bundle --format=iife --platform=browser --target=es2022 --outfile=panel/main.js",
    "build:status": "esbuild src/status.ts --bundle --format=iife --platform=browser --target=es2022 --outfile=panel/status.js",
    "build:service": "esbuild src/service.ts --bundle --format=cjs --platform=node --target=node22 --outfile=service/main.js",
    "build:model:test": "esbuild src/model.ts --bundle --format=esm --platform=node --target=node22 --outfile=build/model.mjs",
    "build:resources:test": "esbuild src/panel/resources.ts --bundle --format=esm --platform=node --target=node22 --outfile=build/resources.mjs",
    "check": "npm run lint && npm run format:check && npm run typecheck && npm test && npm run build",
    "lint": "eslint src eslint.config.mjs",
    "lint:fix": "eslint src eslint.config.mjs --fix",
    "format:check": "prettier --check src test panel/*.html service/package.json package.json tsconfig.json eslint.config.mjs README.md .prettierrc .vscode/tasks.json",
    "format": "prettier --write src test panel/*.html service/package.json package.json tsconfig.json eslint.config.mjs README.md .prettierrc .vscode/tasks.json",
    "typecheck": "tsc --noEmit",
    "test": "npm run build:panel && npm run build:status && npm run build:service && npm run build:model:test && npm run build:resources:test && node --test test/*.test.mjs",
    "clean": "node -e \"for (const file of ['panel/main.js', 'panel/status.js', 'service/main.js']) require('node:fs').rmSync(file, { force: true })\""
  },
  "openchamber": {
    "apiVersion": 1,
    "engines": {
      "openchamber": ">=2.7.3"
    },
    "contributes": {
      "panel": {
        "id": "openspec-board",
        "name": "OpenSpec",
        "icon": "assets/openspec-logo.svg",
        "entry": "panel/index.html",
        "mobile": true
      },
      "page": true,
      "capabilities": [
        "prompt",
        "sessions",
        "model"
      ],
      "service": {
        "entry": "service/main.js",
        "runtime": "host",
        "permissions": {
          "exec": [
            "openspec"
          ]
        }
      }
    }
  },
  "dependencies": {
    "@openchamber/sdk": "2.7.3",
    "cross-spawn": "^7.1.0",
    "dompurify": "^3.4.16",
    "marked": "^18.0.14",
    "yaml": "^2.8.2"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/cross-spawn": "^6.0.6",
    "@types/node": "^22.20.4",
    "esbuild": "^0.28.2",
    "eslint": "^10.11.0",
    "playwright": "^1.58.2",
    "prettier": "^3.9.9",
    "typescript": "^6.0.3",
    "typescript-eslint": "^8.70.1"
  }
}
```

## Locked browser and SDK packages

```json
{
  "node_modules/@openchamber/sdk": {
    "version": "2.7.3",
    "resolved": "https://registry.npmjs.org/@openchamber/sdk/-/sdk-2.7.3.tgz",
    "integrity": "sha512-SLsmUY+lDYQ44V8oHJlObWY3yHtJhfW6mtwMBqKKoD3dHDxIgBjR24Ts1tXNo1RDS6RFkW2yJgkQf3J6smvTyA==",
    "dependencies": {
      "zod": "^4.3.6"
    },
    "bin": {
      "openchamber-guest-bundle": "scripts/bundle-guest.ts",
      "openchamber-guest-check": "scripts/check-guest.ts"
    }
  },
  "node_modules/playwright": {
    "version": "1.63.0",
    "resolved": "https://registry.npmjs.org/playwright/-/playwright-1.63.0.tgz",
    "integrity": "sha512-+7ziBLidS4NaNCdt57SUDT+wYmmd5fmiQejUic/kb+YsYSCPyOOE9sebzMjNmQrsnNpDJqd4WHvV/8lfKfUDUg==",
    "dev": true,
    "dependencies": {
      "playwright-core": "1.63.0"
    },
    "bin": {
      "playwright": "cli.js"
    },
    "engines": {
      "node": ">=20"
    }
  },
  "node_modules/playwright-core": {
    "version": "1.63.0",
    "resolved": "https://registry.npmjs.org/playwright-core/-/playwright-core-1.63.0.tgz",
    "integrity": "sha512-rYCsBF/M5HjUch52bbtVONEFjv6Xu8sm8h72dNlR5bzIE1fvC/bxgspzkjSfU+MweEMmPM8KJebG6nnyxo5mCg==",
    "dev": true,
    "bin": {
      "playwright-core": "cli.js"
    },
    "engines": {
      "node": ">=20"
    }
  }
}
```

## Installed locked SDK popup implementation

Package version: 2.7.3. Source: `node_modules/@openchamber/sdk/dist/ui/popover-anchor.js`.

```js
let nextPopoverAnchorId = 0;
const isKeyboardEvent = (event) => 'key' in event;
export const mountPopoverAnchor = (element, options) => {
    const document = element.ownerDocument;
    const window = document.defaultView;
    let timer = null;
    let activeId = null;
    let disposed = false;
    let ignoreNextFocus = false;
    let pointerActive = false;
    let focusActive = false;
    let touchPointerDown = false;
    let observer = null;
    const previousExpanded = element.getAttribute('aria-expanded');
    const previousPopup = element.getAttribute('aria-haspopup');
    const previousLabel = element.getAttribute('aria-label');
    const ownsExpanded = previousExpanded === null;
    const clearTimer = () => {
        if (timer !== null)
            clearTimeout(timer);
        timer = null;
    };
    const removeActiveListeners = () => {
        document.removeEventListener('scroll', closeForAnchor, true);
        document.removeEventListener('pointerdown', closeForOutside, true);
        window?.removeEventListener('resize', closeForAnchor);
        observer?.disconnect();
        observer = null;
    };
    const close = (reason = 'closed', restoreFocus = false) => {
        const id = activeId;
        clearTimer();
        activeId = null;
        removeActiveListeners();
        element.removeAttribute('data-oc-popover-open');
        if (ownsExpanded)
            element.setAttribute('aria-expanded', 'false');
        if (id)
            void options.host.closePopover(id, reason).catch(() => undefined);
        if (restoreFocus) {
            ignoreNextFocus = true;
            element.focus();
            queueMicrotask(() => { ignoreNextFocus = false; });
        }
    };
    const closeForAnchor = () => close();
    const closeForOutside = (event) => {
        const target = event.target;
        // SAFETY: DOM pointer events target a Node; this avoids cross-realm constructors.
        if (target !== element && !element.contains(target))
            close();
    };
    const watchActive = () => {
        document.addEventListener('scroll', closeForAnchor, true);
        document.addEventListener('pointerdown', closeForOutside, true);
        window?.addEventListener('resize', closeForAnchor);
        observer = new MutationObserver(() => { if (!document.contains(element))
            close(); });
        observer.observe(document, { childList: true, subtree: true });
    };
    const reportAnchorActivity = () => {
        if (activeId)
            void options.host.setPopoverAnchorActive(activeId, pointerActive || focusActive).catch(() => undefined);
    };
    const open = (focus) => {
        clearTimer();
        if (disposed || activeId || !element.isConnected)
            return;
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0)
            return;
        const id = `oc-popover-${++nextPopoverAnchorId}`;
        let data;
        try {
            data = options.getData();
        }
        catch {
            return;
        }
        activeId = id;
        element.setAttribute('data-oc-popover-open', 'true');
        if (ownsExpanded)
            element.setAttribute('aria-expanded', 'true');
        watchActive();
        void options.host.openPopover({
            id,
            anchor: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
            width: options.width,
            height: options.height,
            side: options.side,
            focus,
            data,
        }).catch(() => {
            if (activeId === id)
                close();
        });
    };
    const scheduleOpen = () => {
        if (!activeId && !disposed && timer === null)
            timer = setTimeout(() => open(false), 250);
    };
    const onPointerEnter = (event) => {
        if ('pointerType' in event && event.pointerType && event.pointerType !== 'mouse')
            return;
        pointerActive = true;
        if (activeId)
            reportAnchorActivity();
        else if (!ignoreNextFocus)
            scheduleOpen();
    };
    const onPointerLeave = (event) => {
        if ('pointerType' in event && event.pointerType && event.pointerType !== 'mouse')
            return;
        pointerActive = false;
        clearTimer();
        reportAnchorActivity();
    };
    const onPointerDown = (event) => {
        touchPointerDown = 'pointerType' in event && typeof event.pointerType === 'string'
            && event.pointerType !== '' && event.pointerType !== 'mouse';
    };
    const onPointerCancel = () => { touchPointerDown = false; };
    const onClick = (event) => {
        const tapped = touchPointerDown;
        touchPointerDown = false;
        if (!tapped || ('detail' in event && event.detail === 0))
            return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (activeId)
            close();
        else
            open(false);
    };
    const onFocus = () => {
        focusActive = true;
        if (activeId)
            reportAnchorActivity();
        else if (!ignoreNextFocus && element.matches(':focus-visible'))
            open(false);
    };
    const onFocusOut = () => {
        focusActive = false;
        reportAnchorActivity();
    };
    const onKeyDown = (event) => {
        if (!isKeyboardEvent(event))
            return;
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            if (activeId)
                close();
            open(true);
        }
        else if (event.key === 'Escape' && activeId) {
            event.preventDefault();
            close('escape', true);
        }
    };
    const unsubscribe = options.host.onPopoverClosed((event) => {
        if (event.id !== activeId)
            return;
        activeId = null;
        clearTimer();
        removeActiveListeners();
        element.removeAttribute('data-oc-popover-open');
        if (ownsExpanded)
            element.setAttribute('aria-expanded', 'false');
        if (event.reason === 'escape') {
            ignoreNextFocus = true;
            element.focus();
            queueMicrotask(() => { ignoreNextFocus = false; });
        }
    });
    element.setAttribute('aria-haspopup', 'dialog');
    if (ownsExpanded)
        element.setAttribute('aria-expanded', 'false');
    if (options.label)
        element.setAttribute('aria-label', options.label);
    element.addEventListener('pointerenter', onPointerEnter);
    element.addEventListener('pointermove', onPointerEnter);
    element.addEventListener('pointerleave', onPointerLeave);
    element.addEventListener('pointerdown', onPointerDown);
    element.addEventListener('pointercancel', onPointerCancel);
    element.addEventListener('click', onClick, true);
    element.addEventListener('focus', onFocus);
    element.addEventListener('focusout', onFocusOut);
    element.addEventListener('keydown', onKeyDown);
    return { dispose: () => {
            if (disposed)
                return;
            disposed = true;
            clearTimer();
            close();
            unsubscribe();
            element.removeAttribute('data-oc-popover-open');
            if (previousExpanded === null)
                element.removeAttribute('aria-expanded');
            if (previousPopup === null)
                element.removeAttribute('aria-haspopup');
            else
                element.setAttribute('aria-haspopup', previousPopup);
            if (options.label) {
                if (previousLabel === null)
                    element.removeAttribute('aria-label');
                else
                    element.setAttribute('aria-label', previousLabel);
            }
            element.removeEventListener('pointerenter', onPointerEnter);
            element.removeEventListener('pointermove', onPointerEnter);
            element.removeEventListener('pointerleave', onPointerLeave);
            element.removeEventListener('pointerdown', onPointerDown);
            element.removeEventListener('pointercancel', onPointerCancel);
            element.removeEventListener('click', onClick, true);
            element.removeEventListener('focus', onFocus);
            element.removeEventListener('focusout', onFocusOut);
            element.removeEventListener('keydown', onKeyDown);
        } };
};

```
