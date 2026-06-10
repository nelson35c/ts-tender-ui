import { test, expect } from "@playwright/test"

test.describe("Header", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
  })

  test("shows TSender branding", async ({ page }) => {
    await expect(page.getByText("TSender")).toBeVisible()
  })

  test("has a Connect Wallet button", async ({ page }) => {
    await expect(page.getByRole("button", { name: /connect/i })).toBeVisible()
  })

  test("has a GitHub link", async ({ page }) => {
    const githubLink = page.getByRole("link", { name: /github/i })
    await expect(githubLink).toBeVisible()
    await expect(githubLink).toHaveAttribute("href", /github\.com/)
    await expect(githubLink).toHaveAttribute("target", "_blank")
  })
})

test.describe("Wallet gate", () => {
  test("prompts to connect a wallet when not connected", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByText("Please connect a wallet")).toBeVisible()
  })

  test("does not show the airdrop form when not connected", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByText("Airdrop Tokens")).not.toBeVisible()
  })
})

test.describe("Page metadata", () => {
  test("has correct page title", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle(/TSender/)
  })
})
