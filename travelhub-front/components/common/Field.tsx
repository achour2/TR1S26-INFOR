import { Label } from "@/components/ui/label";

type Props = {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
};

/** Un champ de formulaire : libellé, contrôle, message d'erreur sous le champ. */
export default function Field({ id, label, error, children }: Props) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
