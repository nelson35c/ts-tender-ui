# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: airdrop-form.spec.ts >> Airdrop form >> shows transaction details panel
- Location: e2e/airdrop-form.spec.ts:22:7

# Error details

```
TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('text=Airdrop Tokens') to be visible

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - generic [ref=e5]:
        - generic [ref=e6]: TSender
        - generic [ref=e7]:
          - link "GitHub" [ref=e8] [cursor=pointer]:
            - /url: https://github.com
            - img [ref=e9]
          - button "Connect Wallet" [ref=e12] [cursor=pointer]
    - main [ref=e13]:
      - generic [ref=e14]: Please connect a wallet...
  - button "Open Next.js Dev Tools" [ref=e20] [cursor=pointer]:
    - img [ref=e21]
  - alert [ref=e24]: TSender
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test"
  2  | 
  3  | // NEXT_PUBLIC_TEST_MODE=true is set in playwright.config.ts webServer env,
  4  | // so the wallet gate in page.tsx is bypassed and AirdropForm always renders.
  5  | 
  6  | test.describe("Airdrop form", () => {
  7  |   test.beforeEach(async ({ page }) => {
  8  |     await page.goto("/")
> 9  |     await page.waitForSelector("text=Airdrop Tokens", { timeout: 10000 })
     |                ^ TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
  10 |   })
  11 | 
  12 |   test("renders all form fields", async ({ page }) => {
  13 |     await expect(page.getByLabel("Token Address")).toBeVisible()
  14 |     await expect(page.getByLabel("Recipients")).toBeVisible()
  15 |     await expect(page.getByLabel("Amounts")).toBeVisible()
  16 |   })
  17 | 
  18 |   test("renders the Send Tokens button", async ({ page }) => {
  19 |     await expect(page.getByRole("button", { name: "Send Tokens" })).toBeVisible()
  20 |   })
  21 | 
  22 |   test("shows transaction details panel", async ({ page }) => {
  23 |     await expect(page.getByText("Transaction Details")).toBeVisible()
  24 |     await expect(page.getByText("Token Name")).toBeVisible()
  25 |     await expect(page.getByText("Amount (Wei)")).toBeVisible()
  26 |     await expect(page.getByText("Amount (Tokens)")).toBeVisible()
  27 |   })
  28 | 
  29 |   test("amount (wei) updates as amounts are typed", async ({ page }) => {
  30 |     await page.getByLabel("Amounts").fill("100\n200\n300")
  31 |     // calculateTotal sums 100+200+300 = 600
  32 |     await expect(page.getByTestId("wei-amount")).toHaveText("600")
  33 |   })
  34 | 
  35 |   test("amount (wei) shows dash when amounts field is empty", async ({ page }) => {
  36 |     await page.getByLabel("Amounts").fill("")
  37 |     await expect(page.getByTestId("wei-amount")).toHaveText("—")
  38 |   })
  39 | 
  40 |   test("restores inputs from localStorage on page reload", async ({ page }) => {
  41 |     await page.evaluate(() =>
  42 |       localStorage.setItem(
  43 |         "tsender-inputs",
  44 |         JSON.stringify({ tokenAddress: "0xabc", recipients: "0x123", amounts: "500" })
  45 |       )
  46 |     )
  47 |     await page.reload()
  48 |     await page.waitForSelector("text=Airdrop Tokens", { timeout: 10000 })
  49 | 
  50 |     await expect(page.getByLabel("Token Address")).toHaveValue("0xabc")
  51 |     await expect(page.getByLabel("Recipients")).toHaveValue("0x123")
  52 |     await expect(page.getByLabel("Amounts")).toHaveValue("500")
  53 |   })
  54 | })
  55 | 
```