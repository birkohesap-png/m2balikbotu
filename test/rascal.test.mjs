import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { rascalNonce, rascalHazir, rascalImzala, rascalMesaj, _rascalSifirla } from '../lib/rascal.js';

const VK = 'ab'.repeat(32);

function anahtarCifti() {
  return crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
}

function ortam(imza, vk) {
  if (imza === undefined) delete process.env.K34_RASCAL_IMZA;
  else process.env.K34_RASCAL_IMZA = imza;
  if (vk === undefined) delete process.env.K34_RASCAL_VK;
  else process.env.K34_RASCAL_VK = vk;
  _rascalSifirla();
}

test('rascalNonce: yalniz 32-64 hex', () => {
  assert.equal(rascalNonce('0123456789abcdef0123456789abcdef'), '0123456789abcdef0123456789abcdef');
  assert.equal(rascalNonce('0123456789ABCDEF0123456789ABCDEF'), '0123456789abcdef0123456789abcdef');
  assert.equal(rascalNonce('kisa'), '');
  assert.equal(rascalNonce('zz'.repeat(16)), '');
  assert.equal(rascalNonce(undefined), '');
});

test('yapilandirma yoksa fail-closed: imza YOK', () => {
  ortam(undefined, undefined);
  assert.equal(rascalHazir(), false);
  assert.equal(rascalImzala({ anahtar: 'K34-A', hwid: 'H', bitis: 1, nonce: 'n' }), null);

  const { privateKey } = anahtarCifti();
  ortam(privateKey.export({ type: 'pkcs8', format: 'pem' }), undefined); // vk eksik
  assert.equal(rascalHazir(), false);
  ortam(undefined, VK); // anahtar eksik
  assert.equal(rascalHazir(), false);
});

test('imza acik anahtarla dogrulanir (PEM ve base64-DER)', () => {
  const { privateKey, publicKey } = anahtarCifti();
  for (const bicim of ['pem', 'der']) {
    const ham =
      bicim === 'pem'
        ? privateKey.export({ type: 'pkcs8', format: 'pem' })
        : privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
    ortam(ham, VK);
    assert.equal(rascalHazir(), true);
    const alan = { anahtar: 'K34-AAAAA-BBBBB-CCCCC', hwid: 'ABCDEF', bitis: 1760000000, nonce: 'aa'.repeat(16) };
    const s = rascalImzala(alan);
    assert.equal(s.vk, VK);
    const imza = Buffer.from(s.imza, 'base64');
    assert.equal(imza.length, 64); // ham r||s (launcher BCrypt bu bicimi bekler)
    const ok = crypto.verify('sha256', Buffer.from(rascalMesaj({ ...alan, vk: VK })), { key: publicKey, dsaEncoding: 'ieee-p1363' }, imza);
    assert.equal(ok, true);
    // Bitis degistirilirse (sure uzatma hilesi) imza tutmaz
    const sahte = crypto.verify(
      'sha256',
      Buffer.from(rascalMesaj({ ...alan, bitis: alan.bitis + 999999, vk: VK })),
      { key: publicKey, dsaEncoding: 'ieee-p1363' },
      imza
    );
    assert.equal(sahte, false);
  }
  ortam(undefined, undefined);
});

test('PEM tek satir (\\n kacisli) ortam degiskeni de calisir', () => {
  const { privateKey } = anahtarCifti();
  const tekSatir = privateKey.export({ type: 'pkcs8', format: 'pem' }).replace(/\n/g, '\\n');
  ortam(tekSatir, VK);
  assert.equal(rascalHazir(), true);
  ortam(undefined, undefined);
});
