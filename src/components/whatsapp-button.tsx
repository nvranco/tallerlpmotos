import { WhatsAppIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/* WhatsApp: botón blanco sólido con el ícono verde; en las listas, cuadrado y en blanco. */
const green = "text-[#1da851]";

export function WhatsAppButton({
  href,
  children = "WhatsApp",
  className,
}: {
  href: string;
  children?: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(buttonClass({ variant: "light", size: "lg" }), className)}
    >
      <WhatsAppIcon className={green} />
      <span className="cap-center">{children}</span>
    </a>
  );
}

/** En las listas, cuadrado, sin fondo y en blanco: no recarga cada fila. */
export function ContactLink({ href, name }: { href: string; name: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Contactar a ${name} por WhatsApp`}
      className="mr-3 grid size-11 shrink-0 place-items-center rounded-md border border-white md:mr-0 text-white hover:bg-white/10"
    >
      <WhatsAppIcon className="size-5" />
    </a>
  );
}
