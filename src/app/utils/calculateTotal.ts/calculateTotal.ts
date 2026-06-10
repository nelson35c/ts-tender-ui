export function calculateTotal(amounts: string): number {
    return amounts
        .split(/[\n,]+/)
        .map(amt => amt.trim())
        .filter(amt => amt !== "")
        .reduce((sum, amt) => sum + Number(amt), 0)

}
