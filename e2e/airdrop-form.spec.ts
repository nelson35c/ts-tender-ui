import { test, expect } from "@playwright/test"

// Inject a mock connected-wallet state so the app renders AirdropForm.
// wagmi/RainbowKit reads from localStorage on mount; this bypasses the
// real wallet extension requirement for UI-level tests.
const WAGMI_STORE_KEY = "wagmi.store"
const mockWagmiState = JSON.stringify({
  state: {
    connections: {
      __type: "Map",
      value: [
        [
          "mock",
          {
            accounts: ["0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"],
            chainId: 31337,
            connector: { id: "mock", name: "Mock", type: "mock", uid: "mock" },
          },
        ],
      ],
    },
    chainId: 31337,
    current: "mock",
  },
  version: 2,
})

test.describe("Airdrop form", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(
      ({ key, value }) => localStorage.setItem(key, value),
      { key: WAGMI_STORE_KEY, value: mockWagmiState }
    )
    await page.goto("/")
    // Wait for the form to appear after wagmi hydrates
    await page.waitForSelector("text=Airdrop Tokens", { timeout: 10000 })
  })

  test("renders all form fields", async ({ page }) => {
    await expect(page.getByLabel("Token Address")).toBeVisible()
    await expect(page.getByLabel("Recipients")).toBeVisible()
    await expect(page.getByLabel("Amounts")).toBeVisible()
  })

  test("renders the Send Tokens button", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: "Send Tokens" })
    ).toBeVisible()
  })

  test("shows transaction details panel", async ({ page }) => {
    await expect(page.getByText("Transaction Details")).toBeVisible()
    await expect(page.getByText("Token Name")).toBeVisible()
    await expect(page.getByText("Amount (Wei)")).toBeVisible()
    await expect(page.getByText("Amount (Tokens)")).toBeVisible()
  })

  test("amount (wei) updates as amounts are typed", async ({ page }) => {
    const amountsField = page.getByLabel("Amounts")
    await amountsField.fill("100\n200\n300")

    // calculateTotal sums 100+200+300 = 600
    await expect(page.getByText("600")).toBeVisible()
  })

  test("amount (wei) shows dash when amounts field is empty", async ({ page }) => {
    const amountsField = page.getByLabel("Amounts")
    await amountsField.fill("")
    const weiRow = page.locator("span", { hasText: "Amount (Wei)" })
      .locator("..") // parent container
      .locator("span.text-white")
    await expect(weiRow).toHaveText("—")
  })

  test("restores inputs from localStorage on page reload", async ({ page }) => {
    const savedInputs = JSON.stringify({
      tokenAddress: "0xabc",
      recipients: "0x123",
      amounts: "500",
    })
    await page.evaluate(
      ({ key, value }) => localStorage.setItem(key, value),
      { key: "tsender-inputs", value: savedInputs }
    )
    await page.reload()
    await page.waitForSelector("text=Airdrop Tokens", { timeout: 10000 })

    await expect(page.getByLabel("Token Address")).toHaveValue("0xabc")
    await expect(page.getByLabel("Recipients")).toHaveValue("0x123")
    await expect(page.getByLabel("Amounts")).toHaveValue("500")
  })
})
