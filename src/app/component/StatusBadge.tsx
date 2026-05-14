const STATUS_STYLES: Record<string, string> = {
  watching: "bg-green-600 text-white",
  completed: "bg-blue-600 text-white",
  plan_to_watch: "bg-gray-600 text-white",
  on_hold: "bg-amber-600 text-white",
  dropped: "bg-red-600 text-white",
};

const STATUS_LABELS: Record<string, string> = {
  watching: "Watching",
  completed: "Completed",
  plan_to_watch: "Plan to Watch",
  on_hold: "On Hold",
  dropped: "Dropped",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${STATUS_STYLES[status] || "bg-gray-600 text-white"}`}
    >
      {STATUS_LABELS[status] || status.replace(/_/g, " ")}
    </span>
  );
}
