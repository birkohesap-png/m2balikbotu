import crypto from 'node:crypto';

/**
 * K34 RASCAL LAUNCHER - imzali lisans cevabi (11 Eki 2026).
 *
 * Launcher her /api/check isteginde rastgele bir `nonce` gonderir. Gecerli
 * lisansa sunucu su mesaji ECDSA P-256 (SHA-256, ham r||s = 64 bayt) ile imzalar:
 *
 *     RASCAL1|<anahtar>|<hwid>|<bitis_epoch>|<nonce>|<vk>
 *
 * Launcher gomulu ACIK anahtarla dogrular. Ozel anahtar yalniz sunucudadir:
 *   - sahte sunucu (hosts/DNS yonlendirme) gecerli imza URETEMEZ,
 *   - eski bir cevabi tekrar oynatmak ise yaramaz (nonce her istekte yeni),
 *   - imzali vk olmadan launcher'in gomulu tarifi (kurulum adimlari) cozulmez.
 *
 * Ortam degiskenleri (Vercel):
 *   K34_RASCAL_VK    : 64 hex karakter; launcher deposundaki rascal_vk.secret ile AYNI.
 *   K34_RASCAL_IMZA  : P-256 ozel anahtar - PKCS8 PEM ya da PKCS8 DER'in base64'u.
 * Biri eksikse Rascal cevaplari reddedilir (fail-closed) - imzasiz vk asla gitmez.
 */

const NONCE_RE = /^[0-9a-f]{32,64}$/;

/** Istekteki nonce: 32-64 hex karakter, yoksa ''. */
export function rascalNonce(n) {
  const s = String(n ?? '').trim().toLowerCase();
  return NONCE_RE.test(s) ? s : '';
}

let _anahtar;
function ozelAnahtar() {
  if (_anahtar !== undefined) return _anahtar;
  const ham = String(process.env.K34_RASCAL_IMZA || '').trim();
  _anahtar = null;
  if (!ham) return _anahtar;
  try {
    _anahtar = ham.includes('BEGIN')
      ? crypto.createPrivateKey(ham.replace(/\\n/g, '\n'))
      : crypto.createPrivateKey({ key: Buffer.from(ham, 'base64'), format: 'der', type: 'pkcs8' });
  } catch {
    _anahtar = null;
  }
  return _anahtar;
}

function rascalVk() {
  const v = String(process.env.K34_RASCAL_VK || '').trim().toLowerCase();
  return /^[0-9a-f]{32,128}$/.test(v) ? v : '';
}

/** Sunucu Rascal cevabi imzalayabilir mi? (anahtar + vk tanimli) */
export function rascalHazir() {
  return !!ozelAnahtar() && !!rascalVk();
}

export function rascalMesaj({ anahtar, hwid, bitis, nonce, vk }) {
  return `RASCAL1|${anahtar}|${hwid}|${bitis}|${nonce}|${vk}`;
}

/** Gecerli lisans icin { vk, imza } - yapilandirma eksikse null. */
export function rascalImzala({ anahtar, hwid, bitis, nonce }) {
  const key = ozelAnahtar();
  const vk = rascalVk();
  if (!key || !vk) return null;
  const imza = crypto.sign('sha256', Buffer.from(rascalMesaj({ anahtar, hwid, bitis, nonce, vk })), {
    key,
    dsaEncoding: 'ieee-p1363',
  });
  return { vk, imza: imza.toString('base64') };
}

/** Testler icin: onbellekteki anahtari unut (ortam degiskeni degisince). */
export function _rascalSifirla() {
  _anahtar = undefined;
}
