export default function RainbowSpinner() {
    return (
        <div
            className="animate-spin"
            style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #00ff00, #0000ff, #8b00ff, #ff0000)",
                WebkitMask: "radial-gradient(farthest-side, transparent 54%, black 55%)",
                mask: "radial-gradient(farthest-side, transparent 54%, black 55%)",
            }}
        />
    )
}
