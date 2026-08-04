import { api } from "../../services/api";

export type DocumentSummary = {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  isStarred: boolean;
  owner: { id: string; name: string; email: string; avatarUrl?: string | null };
  collaborators: { user: { id: string; name: string; avatarUrl?: string | null } }[];
};

export function listDocuments(view: string, search: string) {
  const params = new URLSearchParams({ view: view === "templates" || view === "settings" ? "all" : view, search });
  return api<DocumentSummary[]>(`/documents?${params.toString()}`);
}

export function createDocument(title: string) {
  return api<DocumentSummary>("/documents", { method: "POST", body: JSON.stringify({ title }) });
}
