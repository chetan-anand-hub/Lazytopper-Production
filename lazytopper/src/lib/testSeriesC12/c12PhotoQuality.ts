/**
 * PHOTO-QUALITY-1 (owner ruling 12 Dec 2026) — the "too blurry or small" page check, ON for the Class 12 Test Series uploads
 * (the runner's upload step and its missing-page dialog) and OFF everywhere else: the Class 10 surfaces pass nothing, so their
 * tray is byte-identical. The record is the first-party activity log's bare event names (analytics.ts `trackNamedEvent`):
 * no image, no measurement, no paper id leaves the device for it.
 */
import { trackNamedEvent } from "../../analytics/analytics";
import { measurePhotoQuality } from "../../services/photoQuality";
import type { PageTrayQualityOptions } from "../../components/upload/PageTray";

const EVENT = {
  warned: "photo_quality_warned",
  retake: "photo_quality_retake",
  used_anyway: "photo_quality_used_anyway",
  sent_flagged: "photo_quality_sent_flagged",
} as const;

export const C12_PHOTO_QUALITY: PageTrayQualityOptions = {
  check: (photo) => measurePhotoQuality(photo),
  onEvent: (e) => trackNamedEvent(EVENT[e]),
};
