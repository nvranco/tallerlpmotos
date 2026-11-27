"use client";

import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, useEffect, useId, useRef } from "react";
import { cn } from "@/lib/cn";
import { formatPlate, plateMask } from "@/lib/plate";
import { plateBandClass, stepFieldClass } from "./step-field";

type Props = Omit<ComponentProps<"input">, "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
};

/**
 * El input real es transparente; lo que se ve son las celdas de la máscara, con un cursor
 * propio que arranca a la izquierda y avanza a medida que se escribe.
 */
export function PlateField({ value, onValueChange, ...props }: Props) {
  const { cells, caret } = plateMask(value);
  const caretId = useId();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLInputElement>(null);
  const report = useRef(onValueChange);
  // Lo escrito antes de que cargara la página está en el campo pero la máscara no lo ve.
  useEffect(() => {
    if (ref.current?.value) report.current(ref.current.value);
  }, []);

  return (
    <div className={cn(stepFieldClass, plateBandClass, "group relative")}>
      <span aria-hidden className="flex size-full items-center justify-center text-lg">
        {cells.map((cell, i) => (
          <span
            key={i}
            className={cn(
              "relative flex h-6 items-center justify-center",
              cell.char === " " ? "w-2.5" : "w-[1.15em]",
              !cell.typed && "text-black/30",
            )}
          >
            {caret === i && (
              // El foco se mira con CSS: con autoFocus React no llega a enterarse.
              <motion.span
                // El mismo cursor se desliza de una celda a la siguiente.
                layoutId={reduce ? undefined : caretId}
                transition={{ type: "spring", stiffness: 520, damping: 38 }}
                className="absolute inset-y-0 left-0 hidden w-0.5 animate-caret rounded-full bg-black group-focus-within:block"
              />
            )}
            {cell.char}
          </span>
        ))}
      </span>
      <input
        {...props}
        ref={ref}
        type="text"
        value={formatPlate(value)}
        onChange={(e) => onValueChange(e.target.value)}
        // Se escribe de corrido: el cursor real queda siempre al final.
        onSelect={(e) => {
          const end = e.currentTarget.value.length;
          e.currentTarget.setSelectionRange(end, end);
        }}
        autoComplete="off"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        maxLength={9}
        className="absolute inset-x-0 -top-2 bottom-0 cursor-text rounded-md bg-transparent text-center text-base text-transparent caret-transparent outline-offset-2 selection:bg-transparent"
      />
    </div>
  );
}
