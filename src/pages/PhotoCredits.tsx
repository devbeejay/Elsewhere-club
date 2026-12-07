import { photos, type PhotoId } from "../data/photos.ts";
import { Photo } from "../components/Photo.tsx";
import { Shell, SiteNav } from "../components/Shell.tsx";
import { usePage } from "../lib/router.tsx";
import styles from "./PhotoCredits.module.css";

export function PhotoCredits() {
  usePage("Photo credits");
  return (
    <Shell nav={<SiteNav />}>
      <div className={`container ${styles.page}`}>
        <h1 className="h1">Photo credits</h1>
        <p>
          <span className="brand">Elsewhere Club</span> is a concept, so these photos stand in for
          its trips. They don’t show real guests, hosts or rooms. Thank you to the photographers who
          share their work.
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
        <h2 className="h3">Place names</h2>
        <p>
          The country, region and city lists come from the{" "}
          <a
            href="https://github.com/dr5hn/countries-states-cities-database"
            target="_blank"
            rel="noopener noreferrer"
          >
            Countries States Cities Database
          </a>{" "}
          by Darshan Gada, under the{" "}
          <a
            href="https://opendatacommons.org/licenses/odbl/1-0/"
            target="_blank"
            rel="license noopener noreferrer"
          >
            Open Database Licence
          </a>
          .
        </p>
      </div>
    </Shell>
  );
}
