import type { ReactNode } from "react";
import type { PhotoId } from "../data/photos.ts";
import { Photo } from "./Photo.tsx";
import styles from "./FeatureBand.module.css";

export function FeatureBand({ photo, children }: { photo: PhotoId; children: ReactNode }) {
  return (
    <section className={styles.band}>
      <Photo id={photo} className={styles.image} sizes="(min-width: 48rem) 45vw, 100vw" />
      <div className={`stack ${styles.text}`}>{children}</div>
    </section>
  );
}
