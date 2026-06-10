import { describe, it, expect } from "vitest"
import { calculateTotal } from "./calculateTotal"

describe("calculateTotal", () => {
    it("sums numbers separated by newlines", () => {
        expect(calculateTotal("100\n200\n300")).toBe(600)
    })

    it("sums numbers separated by commas", () => {
        expect(calculateTotal("100,200,300")).toBe(600)
    })

    it("sums numbers separated by a mix of commas and newlines", () => {
        expect(calculateTotal("100,200\n300")).toBe(600)
    })

    it("handles extra whitespace around values", () => {
        expect(calculateTotal(" 100 , 200 \n 300 ")).toBe(600)
    })

    it("returns 0 for an empty string", () => {
        expect(calculateTotal("")).toBe(0)
    })

    it("handles a single value", () => {
        expect(calculateTotal("42")).toBe(42)
    })
})
