import "react";

declare module "react" {
  interface TdHTMLAttributes<T> {
    /** Atributo clásico que los clientes de correo respetan más que el CSS. */
    bgcolor?: string;
  }
}
