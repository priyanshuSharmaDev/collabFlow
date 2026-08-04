import { zodResolver } from "@hookform/resolvers/zod";
import { FileText } from "lucide-react";
import { useForm } from "react-hook-form";
import { loginSchema, type LoginInput } from "@collabflow/shared";
import { api } from "../services/api";
import { useAuthStore } from "../features/auth/auth-store";

export function LoginPage() {
  const setUser = useAuthStore((state) => state.setUser);
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  async function submit(input: LoginInput) {
    const user = await api<{ id: string; name: string; email: string }>("/auth/login", { method: "POST", body: JSON.stringify(input) });
    setUser(user);
    window.location.href = "/documents";
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4">
      <section className="w-full max-w-md rounded-lg border border-border bg-surface p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-3">
          <FileText className="h-7 w-7 text-primary" />
          <div>
            <h1 className="text-xl font-semibold">CollabFlow</h1>
            <p className="text-sm text-muted">Sign in to your collaborative workspace.</p>
          </div>
        </div>
        <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
          <label className="block text-sm font-medium">
            Email
            <input className="mt-1 w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-primary" {...form.register("email")} />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input type="password" className="mt-1 w-full rounded-md border border-border px-3 py-2 outline-none focus:ring-2 focus:ring-primary" {...form.register("password")} />
          </label>
          <button className="w-full rounded-md bg-primary px-4 py-2 font-medium text-white hover:bg-primary-hover" type="submit">Sign in</button>
        </form>
      </section>
    </main>
  );
}
