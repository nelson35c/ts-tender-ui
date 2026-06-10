"use client"

import Header from "@/app/components/Header"
import HomeContent from "./components/HomeContent"
import { useAccount } from "wagmi"

export default function Home() {
  const { isConnected } = useAccount()
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-8">
        {!isConnected ? (
          <div>
            Please connect a wallet...
          </div>
        ) : (
          <div>
            <HomeContent />
          </div>
        )
        }
      </main>
    </div>
  );
}
