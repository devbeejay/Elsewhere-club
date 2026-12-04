import type { ReactNode } from "react";
import { classes } from "../lib/format.ts";
import styles from "./Hero.module.css";

interface HeroProps {
  image: string;
  alt: string;
  contained?: boolean;
  children: ReactNode;
}

export function Hero({ image, alt, contained = false, children }: HeroProps) {
  return (
    <section className={classes(styles.hero, contained && styles.contained, "on-dark")}>
      <div className={`stack ${styles.text}`}>{children}</div>
      <img className={styles.image} src={image} alt={alt} width={800} height={600} />
    </section>
  );
}
