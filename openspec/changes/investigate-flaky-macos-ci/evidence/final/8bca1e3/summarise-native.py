"""Match final native job outcomes to their logs, test summaries and published checksums."""

from pathlib import Path
import json
import re

logs = Path(__file__).parent
raw = logs.parent.parent / "47296060379"
run = json.loads((raw / "run.json").read_text())
assert (
    run["status"] == "completed"
    and run["head_sha"] == "a976579581fb3aab0cc0a29364b1d22c417c5b43"
)
jobs = json.loads((raw / "jobs.json").read_text())
expected = {
    file.removeprefix("*"): digest
    for digest, file in (
        line.split()
        for line in (logs / "SHA256SUMS").read_text().splitlines()
        if line.strip()
    )
}
assert len(jobs) == 6
summary = []
for job in sorted(jobs, key=lambda x: x["name"]):
    job_id = job["id"]
    data = re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", (raw / f"job-{job_id}.log").read_text())
    lines = [line.split(" ", 1) for line in data.splitlines() if " " in line]
    totals = []
    count = None
    restore = []
    setup = []
    checksums = {}
    repeats = {}
    failures = []
    for utc, text in lines:
        if text.startswith("ℹ tests "):
            count = {"tests": int(text.split()[2])}
            totals.append(count)
        elif count and (
            m := re.fullmatch(r"ℹ (pass|fail|skipped|cancelled) (\d+)", text)
        ):
            count[m[1]] = int(m[2])
        if m := re.fullmatch(
            r"Verified standalone (\S+) SHA256 ([0-9a-fA-F]{64})", text
        ):
            checksums[m[1]] = {
                "actual": m[2].lower(),
                "matchesRelease": expected.get(m[1]) == m[2].lower(),
            }
        if re.fullmatch(r".*Restored touch emulation that the browser dropped", text):
            restore.append({"utc": utc, "line": text})
        if re.match(r"^(?:suite \d+: )?✔ setup installs OpenCode skills", text):
            setup.append({"utc": utc, "line": text})
        if m := re.fullmatch(
            r"(normal suite repeat|focused workflow-menu|focused touch-target) failures: (\d+)/(\d+)",
            text,
        ):
            repeats[m[1]] = {"failed": int(m[2]), "total": int(m[3])}
        if text.startswith(
            (
                "✖ ",
                "::warning::",
                "##[warning]normal suite repeat",
                "##[warning]focused repeat",
                "##[warning]touch repeat",
                "##[error]",
            )
        ):
            failures.append({"utc": utc, "line": text})
    steps = {
        step["name"]: {
            key: step.get(key) for key in ("conclusion", "started_at", "completed_at")
        }
        for step in job["steps"]
    }
    summary.append(
        {
            "job": job_id,
            "name": job["name"],
            "url": job["html_url"],
            "outcome": job["conclusion"],
            "steps": steps,
            "testSummaries": totals,
            "checksums": checksums,
            "setup": setup,
            "repeatResults": repeats,
            "restores": restore,
            "failures": failures,
        }
    )
(logs / "native-results.json").write_text(json.dumps(summary, indent=2))
for j in summary:
    print(j["name"], j["job"], j["outcome"])
    print(
        " gates:",
        {
            k: v["conclusion"]
            for k, v in j["steps"].items()
            if k
            in (
                "Installed npm launcher",
                "Run npm test",
                "Normal suite repeats",
                "Install pinned standalone OpenSpec",
                "Installed standalone launcher",
                "Focused workflow-menu repeats",
                "Focused touch-target repeats",
            )
        },
    )
    print(
        " tests:",
        j["testSummaries"],
        "repeats:",
        j["repeatResults"],
        "verified:",
        j["checksums"],
        "restores:",
        len(j["restores"]),
    )
    print(" failures:", j["failures"][:20])
