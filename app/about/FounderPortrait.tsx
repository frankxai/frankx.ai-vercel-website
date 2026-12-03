import { StudioPicture } from "@/components/gallery/StudioPicture";
import styles from "./about.module.css";

export function FounderPortrait() {
  return (
    <figure className={styles.heroArt}>
      <div className={styles.heroFrame}>
        <StudioPicture
          plate="founder"
          priority
          sizes="(max-width: 680px) 92vw, (max-width: 1320px) 47vw, 640px"
        />
      </div>
      <figcaption>
        <span>Presenting agent workflows at Oracle</span>
        <span>2025</span>
      </figcaption>
    </figure>
  );
}
