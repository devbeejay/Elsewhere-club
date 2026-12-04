import { photos, type PhotoId } from "../data/photos.ts";
import { Photo } from "../components/Photo.tsx";
import { Shell } from "../components/Shell.tsx";
import { Link, usePage } from "../lib/router.tsx";
import styles from "./PhotoCredits.module.css";

export function PhotoCredits() {
  usePage("Photo credits");
  return (
    <Shell nav={<Link to="/trips">All trips</Link>}>
      <div className={`container ${styles.page}`}>
        <h1 className="h1">Photo credits</h1>
        <p>
          Elsewhere Club is a concept, so these photos stand in for its trips. They don’t show real
          guests, hosts or rooms. Thank you to the photographers who share their work.
        </p>
        <p className="muted">Every photo has been cropped and resized.</p>
        <ul className={styles.list}>
          {(Object.keys(photos) as PhotoId[]).map((id) => {
            const photo = photos[id];
            return (
              <li key={id}>
                <Photo id={id} decorative sizes="7.5rem" />
                <p className="small">
                  <a href={photo.source} target="_blank" rel="noopener noreferrer">
                    {photo.title}
                  </a>
                  <br />
                  By {photo.author}
                  <br />
                  <a href={photo.licenseUrl} target="_blank" rel="license noopener noreferrer">
                    {photo.license}
                  </a>
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </Shell>
  );
}
