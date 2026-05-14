export default function SSEIndicator({ connected }: { connected: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-2 h-2 rounded-full ${connected ? "bg-green-500 live-dot" : "bg-red-500"}`}
      />
      <span className="text-xs font-mono text-[#6b7280]">
        {connected ? "Live" : "Disconnected"}
      </span>
    </div>
  );
}
