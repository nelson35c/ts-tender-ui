# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: home.spec.ts >> Header >> has a Connect Wallet button
- Location: e2e/home.spec.ts:12:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: /connect/i })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('button', { name: /connect/i })

```

```yaml
- banner:
  - text: TSender
  - link "GitHub":
    - /url: https://github.com
    - img
- main: Please connect a wallet...
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test"
  2  | 
  3  | test.describe("Header", () => {
  4  |   test.beforeEach(async ({ page }) => {
  5  |     await page.goto("/")
  6  |   })
  7  | 
  8  |   test("shows TSender branding", async ({ page }) => {
  9  |     await expect(page.getByText("TSender")).toBeVisible()
  10 |   })
  11 | 
  12 |   test("has a Connect Wallet button", async ({ page }) => {
> 13 |     await expect(page.getByRole("button", { name: /connect/i })).toBeVisible()
     |                                                                  ^ Error: expect(locator).toBeVisible() failed
  14 |   })
  15 | 
  16 |   test("has a GitHub link", async ({ page }) => {
  17 |     const githubLink = page.getByRole("link", { name: /github/i })
  18 |     await expect(githubLink).toBeVisible()
  19 |     await expect(githubLink).toHaveAttribute("href", /github\.com/)
  20 |     await expect(githubLink).toHaveAttribute("target", "_blank")
  21 |   })
  22 | })
  23 | 
  24 | test.describe("Wallet gate", () => {
  25 |   test("prompts to connect a wallet when not connected", async ({ page }) => {
  26 |     await page.goto("/")
  27 |     await expect(page.getByText("Please connect a wallet")).toBeVisible()
  28 |   })
  29 | 
  30 |   test("does not show the airdrop form when not connected", async ({ page }) => {
  31 |     await page.goto("/")
  32 |     await expect(page.getByText("Airdrop Tokens")).not.toBeVisible()
  33 |   })
  34 | })
  35 | 
  36 | test.describe("Page metadata", () => {
  37 |   test("has correct page title", async ({ page }) => {
  38 |     await page.goto("/")
  39 |     await expect(page).toHaveTitle(/TSender/)
  40 |   })
  41 | })
  42 | 
```