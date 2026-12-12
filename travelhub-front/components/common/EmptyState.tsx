import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

type Props = {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
};

/** État vide réutilisable : affiché quand une liste ne contient aucun élément. */
export default function EmptyState({ title, description, actionLabel, actionHref }: Props) {
  return (
    <div className="rounded-xl border border-dashed p-8 text-center">
      <p className="font-medium">{title}</p>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      {actionHref && actionLabel && (
        <Link href={actionHref} className={`${buttonVariants({ variant: "outline" })} mt-4`}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
