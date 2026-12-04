import type { ReactNode } from "react";
import type { PhotoId } from "../data/photos.ts";
import { classes } from "../lib/format.ts";
import { Photo } from "./Photo.tsx";
import styles from "./Hero.module.css";

interface HeroProps {
  photo: PhotoId;
  contained?: boolean;
  children: ReactNode;
}

export function Hero({ photo, contained = false, children }: HeroProps) {
  return (
    <section className={classes(styles.hero, contained && styles.contained, "on-dark")}>
      <div className={`stack ${styles.text}`}>{children}</div>
      <Photo
        id={photo}
        priority
        className={styles.image}
        sizes={contained ? "(min-width: 64rem) 27rem, 100vw" : "(min-width: 48rem) 50vw, 100vw"}
      />
    </section>
  );
}
