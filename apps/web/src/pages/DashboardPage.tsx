import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FilePlus2, Grid2X2, List, Search, Star } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { createDocument, listDocuments } from "../features/documents/document-service";

export function DashboardPage({ view }: { view: string }) {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const documents = useQuery({ queryKey: ["documents", view, search], queryFn: () => listDocuments(view, search) });
  const create = useMutation({
    mutationFn: () => createDocument("Untitled document"),
    onSuccess: (document) => {
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      window.location.href = `/documents/${document.id}`;
    }
  });

  const title = view === "all" ? "My Documents" : view.replace(/^\w/, (char) => char.toUpperCase());

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-surface/95 px-5 py-4 backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="text-sm text-muted">Create, search, share, and restore collaborative documents.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
              <input aria-label="Search documents" className="w-72 rounded-md border border-border bg-white py-2 pl-9 pr-3 outline-none focus:ring-2 focus:ring-primary" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search documents" />
            </div>
            <button aria-label="Grid view" className="rounded-md border border-border p-2"><Grid2X2 className="h-4 w-4" /></button>
            <button aria-label="List view" className="rounded-md border border-border p-2"><List className="h-4 w-4" /></button>
            <button onClick={() => create.mutate()} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-medium text-white hover:bg-primary-hover">
              <FilePlus2 className="h-4 w-4" />
              Create
            </button>
          </div>
        </div>
      </header>
      <section className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
        {documents.data?.map((document) => (
          <Link key={document.id} to={`/documents/${document.id}`} className="rounded-lg border border-border bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">{document.title}</h2>
                <p className="mt-1 text-sm text-muted">Owner: {document.owner.name}</p>
              </div>
              {document.isStarred ? <Star className="h-5 w-5 fill-warning text-warning" /> : null}
            </div>
            <div className="mt-6 flex items-center justify-between text-sm text-muted">
              <span>Edited {new Date(document.updatedAt).toLocaleDateString()}</span>
              <div className="flex -space-x-2">
                {document.collaborators.slice(0, 4).map(({ user }) => (
                  <span key={user.id} className="grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-slate-200 text-xs font-semibold">{user.name.slice(0, 1)}</span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
