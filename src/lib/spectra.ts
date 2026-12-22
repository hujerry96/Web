// Spectra Studio 的版本與連結集中在這裡，產品頁、下載頁與工具頁共用。
// 發新版時只改 VERSION 與 SETUP_SHA。
export const SPECTRA_VERSION = '2.2.6';
const RELEASE_BASE = `https://github.com/hujerry96/Web/releases/download/v${SPECTRA_VERSION}`;

export const SPECTRA = {
  version: SPECTRA_VERSION,
  setupUrl: `${RELEASE_BASE}/SpectraStudio-Setup-v${SPECTRA_VERSION}.exe`,
  portableUrl: `${RELEASE_BASE}/SpectraStudio-v${SPECTRA_VERSION}-portable.exe`,
  releaseUrl: `https://github.com/hujerry96/Web/releases/tag/v${SPECTRA_VERSION}`,
  releasesUrl: 'https://github.com/hujerry96/Web/releases',
  issuesUrl: 'https://github.com/hujerry96/Web/issues',
  setupSha: '52ad5f7bfc40adbffc1d88534dcf9869c9ac42eca1ee0065adc9c117900e0c95',
  buyUrl: 'https://buy.polar.sh/polar_cl_DBZ8Ma2IljbS2HEgypycUbTTQQq3sVq3OGMvf4EKvmO',
} as const;

/** 購買連結先經過 /go/pro（functions/go/pro.ts）累計來源次數，再轉到 Polar 結帳。 */
export function buyUrl(source: string, locale: string): string {
  return `/go/pro?src=${encodeURIComponent(source)}&lang=${locale}`;
}

/** 下載先經過感謝頁：頁面會自動開始下載，同時提供上手步驟、訂閱與 Pro 介紹。 */
export function downloadPagePath(locale: string, edition: 'setup' | 'portable' = 'setup'): string {
  return `/${locale}/spectra-studio/download${edition === 'portable' ? '?edition=portable' : ''}`;
}

const DOWNLOADS_FALLBACK = 200;

/** GitHub Releases 上所有版本安裝檔（.exe）的累積下載次數，取到 50 的倍數。
 *  建置時呼叫；連不上 GitHub 時回傳保守的預設值，避免建置失敗。 */
export async function getDownloadCount(): Promise<number> {
  try {
    const res = await fetch('https://api.github.com/repos/hujerry96/Web/releases?per_page=100', {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'hulab-site-build' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return DOWNLOADS_FALLBACK;
    const releases = (await res.json()) as { assets: { name: string; download_count: number }[] }[];
    const total = releases.flatMap((r) => r.assets)
      .filter((a) => a.name.endsWith('.exe'))
      .reduce((sum, a) => sum + a.download_count, 0);
    const rounded = Math.floor(total / 50) * 50;
    return rounded >= DOWNLOADS_FALLBACK ? rounded : DOWNLOADS_FALLBACK;
  } catch {
    return DOWNLOADS_FALLBACK;
  }
}
