import { MessageSquarePlus } from "lucide-react";

export function CommentsPanel() {
  return (
    <aside className="hidden w-80 border-l border-border bg-surface p-4 xl:block">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Comments</h2>
        <button aria-label="Add comment" className="rounded-md border border-border p-2"><MessageSquarePlus className="h-4 w-4" /></button>
      </div>
      <div className="mt-4 rounded-md border border-dashed border-border p-4 text-sm text-muted">Select text to add contextual comments.</div>
    </aside>
  );
}
