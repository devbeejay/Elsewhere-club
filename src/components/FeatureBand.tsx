import type { ReactNode } from "react";
import styles from "./FeatureBand.module.css";

export function FeatureBand({
  image,
  alt,
  children,
}: {
  image: string;
  alt: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.band}>
      <img className={styles.image} src={image} alt={alt} width={800} height={500} loading="lazy" />
      <div className={`stack ${styles.text}`}>{children}</div>
    </section>
  );
}
