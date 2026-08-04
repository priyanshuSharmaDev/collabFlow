import type { CollaboratorPresence, ConnectionState, SaveState } from "@collabflow/shared";

export function PresenceBar({ users, connectionState, saveState }: { users: CollaboratorPresence[]; connectionState: ConnectionState; saveState: SaveState }) {
  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-muted">{connectionState}</span>
      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-primary">{saveState}</span>
      <div className="flex -space-x-2">
        {users.map((user) => (
          <span key={user.userId} title={user.name} className="grid h-8 w-8 place-items-center rounded-full border-2 border-white text-xs font-semibold text-white" style={{ backgroundColor: user.color }}>
            {user.name.slice(0, 1)}
          </span>
        ))}
      </div>
    </div>
  );
}
