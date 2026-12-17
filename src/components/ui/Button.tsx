import Link from "next/link";
import type { ComponentProps } from "react";

type Look = { look?: "main" | "quiet" };

const classes = (look: Look["look"], extra?: string) => `btn btn-${look ?? "main"} ${extra ?? ""}`;

export function Button({ look, className, type = "button", ...rest }: ComponentProps<"button"> & Look) {
  return <button type={type} className={classes(look, className)} {...rest} />;
}

export function ButtonLink({ look, className, ...rest }: ComponentProps<typeof Link> & Look) {
  return <Link className={classes(look, className)} {...rest} />;
}
