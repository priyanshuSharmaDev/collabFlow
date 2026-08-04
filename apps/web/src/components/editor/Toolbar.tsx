import type { Editor } from "@tiptap/react";
import { Bold, Code, Heading1, Italic, List, ListOrdered, Redo2, Strikethrough, Underline, Undo2 } from "lucide-react";

export function Toolbar({ editor, readOnly }: { editor: Editor | null; readOnly: boolean }) {
  const disabled = !editor || readOnly;
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-border bg-surface px-4 py-2">
      <Tool label="Undo" disabled={disabled} onClick={() => editor?.chain().focus().undo().run()} icon={<Undo2 />} />
      <Tool label="Redo" disabled={disabled} onClick={() => editor?.chain().focus().redo().run()} icon={<Redo2 />} />
      <Tool label="Heading" disabled={disabled} onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} icon={<Heading1 />} />
      <Tool label="Bold" disabled={disabled} onClick={() => editor?.chain().focus().toggleBold().run()} icon={<Bold />} />
      <Tool label="Italic" disabled={disabled} onClick={() => editor?.chain().focus().toggleItalic().run()} icon={<Italic />} />
      <Tool label="Underline" disabled={disabled} onClick={() => editor?.chain().focus().toggleUnderline().run()} icon={<Underline />} />
      <Tool label="Strike" disabled={disabled} onClick={() => editor?.chain().focus().toggleStrike().run()} icon={<Strikethrough />} />
      <Tool label="Bullet list" disabled={disabled} onClick={() => editor?.chain().focus().toggleBulletList().run()} icon={<List />} />
      <Tool label="Ordered list" disabled={disabled} onClick={() => editor?.chain().focus().toggleOrderedList().run()} icon={<ListOrdered />} />
      <Tool label="Code block" disabled={disabled} onClick={() => editor?.chain().focus().toggleCodeBlock().run()} icon={<Code />} />
    </div>
  );
}

function Tool({ label, icon, disabled, onClick }: { label: string; icon: React.ReactNode; disabled: boolean; onClick: () => void }) {
  return (
    <button aria-label={label} title={label} disabled={disabled} onClick={onClick} className="grid h-9 w-9 place-items-center rounded-md text-muted hover:bg-slate-100 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40">
      <span className="[&>svg]:h-4 [&>svg]:w-4">{icon}</span>
    </button>
  );
}
