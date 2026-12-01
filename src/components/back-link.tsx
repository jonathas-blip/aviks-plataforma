import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";

/** Link de volta no topo das leituras. */
export function BackLink({ href = "/dashboard", label = "Rotina de hoje", className }: { href?: string; label?: string; className?: string }) {
  return (
    <Link href={href} className={cn("mb-4 inline-flex min-h-11 print:hidden items-center gap-1.5 text-sm font-semibold text-navy-800 hover:underline", className)}>
      <ArrowLeft className="size-4" aria-hidden /> {label}
    </Link>
  );
}
