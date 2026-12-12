import { CircleAlert } from "lucide-react";

/** Message d'erreur réutilisable (Server ou Client Component). */
export default function ErrorMessage({ message, children }: { message: string; children?: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="space-y-2">
        <p>{message}</p>
        {children}
      </div>
    </div>
  );
}
