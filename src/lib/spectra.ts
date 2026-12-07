// Spectra Studio 的版本與連結集中在這裡，產品頁、下載頁與工具頁共用。
// 發新版時只改 VERSION 與 SETUP_SHA。
export const SPECTRA_VERSION = '2.2.4';
const RELEASE_BASE = `https://github.com/hujerry96/Web/releases/download/v${SPECTRA_VERSION}`;

export const SPECTRA = {
  version: SPECTRA_VERSION,
  setupUrl: `${RELEASE_BASE}/SpectraStudio-Setup-v${SPECTRA_VERSION}.exe`,
  portableUrl: `${RELEASE_BASE}/SpectraStudio-v${SPECTRA_VERSION}-portable.exe`,
  releaseUrl: `https://github.com/hujerry96/Web/releases/tag/v${SPECTRA_VERSION}`,
  releasesUrl: 'https://github.com/hujerry96/Web/releases',
  issuesUrl: 'https://github.com/hujerry96/Web/issues',
  setupSha: '199b34013911480c90f6892cde0c21a2e9fc12916a12d9a4e171ead21c25553a',
  buyUrl: 'https://buy.polar.sh/polar_cl_DBZ8Ma2IljbS2HEgypycUbTTQQq3sVq3OGMvf4EKvmO',
} as const;

/** Polar 結帳連結加上來源，之後在 Polar 的結帳紀錄看得出是哪一頁帶來的。 */
export function buyUrl(source: string): string {
  return `${SPECTRA.buyUrl}?utm_source=hulab&utm_medium=site&utm_campaign=${encodeURIComponent(source)}`;
}

/** 下載先經過感謝頁：頁面會自動開始下載，同時提供上手步驟、訂閱與 Pro 介紹。 */
export function downloadPagePath(locale: string, edition: 'setup' | 'portable' = 'setup'): string {
  return `/${locale}/spectra-studio/download${edition === 'portable' ? '?edition=portable' : ''}`;
}
