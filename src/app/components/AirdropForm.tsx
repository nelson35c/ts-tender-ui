"use client"

import { useState, useMemo, useEffect } from "react"
import { useChainId, useConfig, useAccount, useWriteContract, useReadContract } from "wagmi"
import { isAddress } from "viem"
import { chainsToTSender, tsenderAbi, erc20Abi } from "./constants"
import { readContract, waitForTransactionReceipt } from "@wagmi/core"
import { calculateTotal } from "../utils/calculateTotal.ts/calculateTotal"
import RainbowSpinner from "./RainbowSpinner"

const LS_KEY = "tsender-inputs"

export default function AirdropForm() {
    const [tokenAddress, setTokenAddress] = useState("")
    const [recipients, setRecipients] = useState("")
    const [amounts, setAmounts] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const chainId = useChainId()
    const config = useConfig()
    const account = useAccount()
    const total: number = useMemo(() => calculateTotal(amounts), [amounts])
    const { writeContractAsync } = useWriteContract()

    // Restore inputs from localStorage on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem(LS_KEY)
            if (saved) {
                const { tokenAddress, recipients, amounts } = JSON.parse(saved)
                setTokenAddress(tokenAddress ?? "")
                setRecipients(recipients ?? "")
                setAmounts(amounts ?? "")
            }
        } catch {}
    }, [])

    // Persist inputs to localStorage on change
    useEffect(() => {
        localStorage.setItem(LS_KEY, JSON.stringify({ tokenAddress, recipients, amounts }))
    }, [tokenAddress, recipients, amounts])

    // Token details (only fetch when address looks valid)
    const validAddress = isAddress(tokenAddress)

    const { data: tokenName } = useReadContract({
        abi: erc20Abi,
        address: tokenAddress as `0x${string}`,
        functionName: "name",
        query: { enabled: validAddress },
    })

    const { data: tokenDecimals } = useReadContract({
        abi: erc20Abi,
        address: tokenAddress as `0x${string}`,
        functionName: "decimals",
        query: { enabled: validAddress },
    })

    const amountInTokens =
        tokenDecimals !== undefined && total > 0
            ? (total / Math.pow(10, Number(tokenDecimals))).toString()
            : "—"

    async function getApprovedAmount(tSenderAddress: string | null): Promise<bigint> {
        if (!tSenderAddress) {
            alert("No address found, please use a supported chain")
            return BigInt(0)
        }

        const response = await readContract(config, {
            abi: erc20Abi,
            address: tokenAddress as `0x${string}`,
            functionName: "allowance",
            args: [account.address, tSenderAddress as `0x${string}`]
        })

        return response as bigint
    }

    async function handleSubmit() {
        const tSenderAddress = chainsToTSender[chainId]["tsender"]
        const totalBigInt = BigInt(total)
        setIsLoading(true)

        try {
            const approvedAmount = await getApprovedAmount(tSenderAddress)

            if (approvedAmount < totalBigInt) {
                const approvalHash = await writeContractAsync({
                    abi: erc20Abi,
                    address: tokenAddress as `0x${string}`,
                    functionName: "approve",
                    args: [tSenderAddress as `0x${string}`, totalBigInt]
                })
                await waitForTransactionReceipt(config, { hash: approvalHash })
            }

            const airdropHash = await writeContractAsync({
                abi: tsenderAbi,
                address: tSenderAddress as `0x${string}`,
                functionName: "airdropERC20",
                args: [
                    tokenAddress as `0x${string}`,
                    recipients.split(/[,\n]+/).map(addr => addr.trim()).filter(addr => addr !== '') as `0x${string}`[],
                    amounts.split(/[,\n]+/).map(amt => amt.trim()).filter(amt => amt !== '').map(amt => BigInt(amt)),
                    totalBigInt,
                ],
            })

            const receipt = await waitForTransactionReceipt(config, { hash: airdropHash })

            if (receipt.status === "reverted") {
                alert("Airdrop transaction reverted. Check that you have enough tokens.")
            } else {
                alert("Airdrop successful!")
            }
        } catch (error) {
            console.error("Transaction failed:", error)
            alert(`Transaction failed: ${error instanceof Error ? error.message : String(error)}`)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex gap-6">
            <div className="flex-1 bg-gray-900 rounded-2xl p-6 border border-gray-800">
                <h2 className="text-white text-xl font-semibold mb-6">Airdrop Tokens</h2>

                <div className="flex flex-col gap-5">
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Token Address</label>
                        <input
                            type="text"
                            value={tokenAddress}
                            onChange={(e) => setTokenAddress(e.target.value)}
                            placeholder="0x"
                            className="w-full bg-gray-800 text-white placeholder-gray-600 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Recipients</label>
                        <textarea
                            value={recipients}
                            onChange={(e) => setRecipients(e.target.value)}
                            placeholder={"0x123..., 0x456...\n0x789..."}
                            rows={5}
                            className="w-full bg-gray-800 text-white placeholder-gray-600 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Amounts</label>
                        <textarea
                            value={amounts}
                            onChange={(e) => setAmounts(e.target.value)}
                            placeholder={"100\n200\n300"}
                            rows={5}
                            className="w-full bg-gray-800 text-white placeholder-gray-600 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
                        />
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <>
                                <RainbowSpinner />
                                Processing...
                            </>
                        ) : "Send Tokens"}
                    </button>
                </div>
            </div>

            <div className="w-72 bg-gray-900 rounded-2xl p-6 border border-gray-800 h-fit">
                <h2 className="text-white text-xl font-semibold mb-6">Transaction Details</h2>
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-500 text-xs uppercase tracking-wide">Token Name</span>
                        <span className="text-white text-sm font-medium">
                            {tokenName ? String(tokenName) : "—"}
                        </span>
                    </div>
                    <div className="h-px bg-gray-800" />
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-500 text-xs uppercase tracking-wide">Amount (Wei)</span>
                        <span className="text-white text-sm font-medium">
                            {total > 0 ? total.toString() : "—"}
                        </span>
                    </div>
                    <div className="h-px bg-gray-800" />
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-500 text-xs uppercase tracking-wide">Amount (Tokens)</span>
                        <span className="text-white text-sm font-medium">{amountInTokens}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
