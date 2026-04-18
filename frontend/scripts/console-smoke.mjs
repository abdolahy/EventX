import { chromium } from "playwright-core";

const baseUrl = process.env.SMOKE_BASE_URL || "https://localhost:8443";
const routes = ["/", "/events", "/organizations", "/login", "/dashboard/bookings"];
const executablePath = process.env.CHROME_PATH || "/usr/bin/google-chrome";

const browser = await chromium.launch({
  headless: true,
  executablePath,
  args: ["--ignore-certificate-errors", "--no-sandbox"],
});

const context = await browser.newContext({ ignoreHTTPSErrors: true });
const issues = [];

for (const route of routes) {
  const page = await context.newPage();

  page.on("console", (msg) => {
    const type = msg.type();
    if (type === "error" || type === "warning") {
      issues.push({ route, source: "console", type, text: msg.text() });
    }
  });

  page.on("pageerror", (err) => {
    issues.push({ route, source: "pageerror", type: "error", text: err.message });
  });

  page.on("requestfailed", (req) => {
    issues.push({
      route,
      source: "requestfailed",
      type: "error",
      text: `${req.method()} ${req.url()} :: ${req.failure()?.errorText || "request failed"}`,
    });
  });

  try {
    await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(1200);
  } catch (error) {
    issues.push({ route, source: "navigation", type: "error", text: String(error) });
  }

  await page.close();
}

await browser.close();

console.log(JSON.stringify({ total: issues.length, issues }, null, 2));
if (issues.length > 0) {
  process.exit(1);
}
