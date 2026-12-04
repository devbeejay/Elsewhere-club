import styles from "./Timeline.module.css";

export interface TimelineItem {
  time?: string;
  title: string;
  text: string;
  detour?: boolean;
}

interface TimelineProps {
  items: TimelineItem[];
  titleClass?: string;
}

/**
 * The brand's route line. It always shows a sequence, and bends only where something leaves the
 * usual route. The line is decorative: order and wording carry the meaning.
 */
export function Timeline({ items, titleClass = "strong" }: TimelineProps) {
  return (
    <ol>
      {items.map((item, index) => (
        <li key={item.title} className={styles.item}>
          {item.detour ? (
            <>
              <svg
                aria-hidden="true"
                className={styles.bend}
                viewBox="0 0 40 100"
                preserveAspectRatio="none"
              >
                <path
                  d={`M8 0C8 28 32 18 32 50${index === items.length - 1 ? "" : "S8 72 8 100"}`}
                />
              </svg>
              <span aria-hidden="true" className={styles.detour} />
            </>
          ) : (
            <>
              <span aria-hidden="true" className={styles.line} />
              <span aria-hidden="true" className={styles.stop} />
            </>
          )}
          {item.time && <p className="small muted">{item.time}</p>}
          <p className={titleClass}>{item.title}</p>
          <p>{item.text}</p>
        </li>
      ))}
    </ol>
  );
}
