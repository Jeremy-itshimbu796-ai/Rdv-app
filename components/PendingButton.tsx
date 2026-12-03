"use client";
import { useT } from "@/components/i18n/LangueProvider";

type PendingButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  pending: boolean;
  pendingLabel?: string;
  children: React.ReactNode;
};

export function PendingButton({
  pending,
  pendingLabel,
  children,
  className = "dash-btn",
  type = "submit",
  disabled,
  ...rest
}: PendingButtonProps) {
  const t = useT();
  return (
    <button type={type} className={className} disabled={pending || disabled} aria-busy={pending} {...rest}>
      {pending && <span className="btn-spinner" aria-hidden="true" />}
      <span>{pending ? (pendingLabel ?? t("cadre.patientez")) : children}</span>
    </button>
  );
}
