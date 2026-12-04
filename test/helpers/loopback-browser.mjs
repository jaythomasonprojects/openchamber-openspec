let windowsOptions;

async function windowsChromiumOptions(chromium) {
  // Chromium uses the last --disable-features switch. Preserve Playwright's installed defaults
  // when applying its Windows loopback workaround (microsoft/playwright#43605).
  const probe = await chromium.launchServer({ host: "127.0.0.1" });
  try {
    const flags = probe.process().spawnargs.filter((arg) => arg.startsWith("--disable-features="));
    if (flags.length !== 1)
      throw new Error("Expected one Playwright Chromium disabled-feature list");
    const [flag] = flags;
    if (flag.slice("--disable-features=".length).split(",").includes("TcpPortRandomizationWin"))
      return {};
    return { ignoreDefaultArgs: [flag], args: [`${flag},TcpPortRandomizationWin`] };
  } finally {
    await probe.close();
  }
}

export async function launchLoopbackBrowser(browserType) {
  if (process.platform !== "win32" || browserType.name() !== "chromium")
    return browserType.launch({ headless: true });
  windowsOptions ??= windowsChromiumOptions(browserType);
  return browserType.launch({ headless: true, ...(await windowsOptions) });
}
