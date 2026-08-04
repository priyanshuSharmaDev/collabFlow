import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { ArrowLeft, History, Share2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import type { CollaboratorPresence, ConnectionState, SaveState } from "@collabflow/shared";
import { CommentsPanel } from "../components/comments/CommentsPanel";
import { Toolbar } from "../components/editor/Toolbar";
import { PresenceBar } from "../components/presence/PresenceBar";
import { createCollabSocket } from "../features/collaboration/socket";

export function EditorPage() {
  const { documentId } = useParams();
  const [title, setTitle] = useState("Untitled document");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [connectionState, setConnectionState] = useState<ConnectionState>("connecting");
  const [presence, setPresence] = useState<CollaboratorPresence[]>([]);
  const socket = useMemo(() => createCollabSocket(), []);
  const readOnly = false;

  const editor = useEditor({
    editable: !readOnly,
    extensions: [StarterKit, Underline, Placeholder.configure({ placeholder: "Start collaborating..." })],
    content: "<p></p>",
    onUpdate: () => {
      setSaveState("saving");
      window.setTimeout(() => setSaveState(socket.connected ? "saved" : "offline"), 500);
    }
  });

  useEffect(() => {
    if (!documentId) return;
    socket.connect();
    socket.on("connect", () => {
      setConnectionState("connected");
      socket.emit("document:join", { documentId });
    });
    socket.on("disconnect", () => setConnectionState("disconnected"));
    socket.on("presence:list", (payload) => setPresence(payload.users));
    socket.on("presence:update", (payload) => setPresence((users) => [...users.filter((user) => user.userId !== payload.user.userId), payload.user]));
    socket.on("collaborator:left", (payload) => setPresence((users) => users.filter((user) => user.userId !== payload.userId)));
    return () => {
      socket.emit("document:leave", { documentId });
      socket.disconnect();
    };
  }, [documentId, socket]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex min-h-16 items-center justify-between gap-4 border-b border-border bg-surface px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/documents" aria-label="Back to documents" className="rounded-md p-2 hover:bg-slate-100"><ArrowLeft className="h-5 w-5" /></Link>
          <input aria-label="Document title" value={title} onChange={(event) => setTitle(event.target.value)} className="min-w-0 border-none bg-transparent text-lg font-semibold outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div className="flex items-center gap-2">
          <PresenceBar users={presence} connectionState={connectionState} saveState={saveState} />
          <button aria-label="Version history" className="rounded-md border border-border p-2"><History className="h-4 w-4" /></button>
          <button className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-medium text-white hover:bg-primary-hover"><Share2 className="h-4 w-4" />Share</button>
        </div>
      </header>
      <Toolbar editor={editor} readOnly={readOnly} />
      <div className="flex flex-1">
        <main className="flex-1 overflow-auto px-4 py-8">
          <article className="mx-auto min-h-[78vh] max-w-4xl rounded-lg border border-border bg-white px-12 py-10 shadow-sm">
            <EditorContent editor={editor} />
          </article>
        </main>
        <CommentsPanel />
      </div>
    </div>
  );
}
