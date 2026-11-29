import { NextResponse } from 'next/server';
import { sql, tablolariHazirla } from '@/lib/db';
import { adminMi } from '@/lib/auth';
import { lisansUrunNormal } from '@/lib/urun';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const yasak = () => NextResponse.json({ ok: false, mesaj: 'Yetkisiz' }, { status: 401 });

/** Tek anahtarin detayi (bagli cihazlar) */
export async function GET(req, { params }) {
  if (!(await adminMi())) return yasak();
  await tablolariHazirla();
  const { id } = await params;
  const { rows } = await sql`SELECT * FROM lisanslar WHERE id = ${id}`;
  // Cihazlar + gunluk limit sayaci (kullanim). donem_sn: bu donemde birikmis
  // aktif saniye; dinlenme_bitis: doluysa 8 saatlik dinlenme bitis ani.
  const { rows: cihazlar } = await sql`
    SELECT c.*, k.donem_sn, k.dinlenme_bitis,
           d.veri->>'ip' AS ip, d.veri->>'pc' AS pc, d.guncelleme AS canli
      FROM cihazlar c
      LEFT JOIN kullanim k ON k.lisans_id = c.lisans_id AND k.hwid = c.hwid
      LEFT JOIN durumlar d ON d.lisans_id = c.lisans_id AND d.hwid = c.hwid
     WHERE c.lisans_id = ${id} ORDER BY c.ilk ASC`;
  return NextResponse.json({ ok: true, lisans: rows[0] || null, cihazlar });
}

/**
 * islem: iptal | geriAl | uzat (saat) | cihazSifirla | cihazSil (hwid) | duzenle
 */
export async function PATCH(req, { params }) {
  if (!(await adminMi())) return yasak();
  await tablolariHazirla();
  const { id } = await params;

  let g = {};
  try {
    g = await req.json();
  } catch {}

  switch (g.islem) {
    case 'iptal':
      await sql`UPDATE lisanslar SET iptal = TRUE WHERE id = ${id}`;
      break;
    case 'geriAl':
      await sql`UPDATE lisanslar SET iptal = FALSE WHERE id = ${id}`;
      break;
    case 'uzat': {
      const saat = Math.max(1, Math.min(24 * 400, parseInt(g.saat, 10) || 24));
      await sql`
        UPDATE lisanslar
           SET bitis = COALESCE(GREATEST(bitis, NOW()), NOW()) + (${saat} || ' hours')::interval,
               sure_saat = sure_saat + ${saat}
         WHERE id = ${id}`;
      break;
    }
    case 'cihazSifirla':
      await sql`DELETE FROM cihazlar WHERE lisans_id = ${id}`;
      break;
    case 'cihazSil':
      await sql`DELETE FROM cihazlar WHERE lisans_id = ${id} AND hwid = ${String(g.hwid || '')}`;
      break;
    case 'duzenle': {
      const cihaz = Math.max(1, Math.min(64, parseInt(g.max_cihaz, 10) || 1));
      // Gunluk limit (saat). 0 = kapali/sinirsiz. Bos gelirse 16.
      const limit = Math.max(0, Math.min(24, parseInt(g.gunluk_limit_saat, 10)));
      await sql`
        UPDATE lisanslar
           SET musteri = ${String(g.musteri || '').slice(0, 120)},
               max_cihaz = ${cihaz},
               gunluk_limit_saat = ${Number.isFinite(limit) ? limit : 14}
         WHERE id = ${id}`;
      break;
    }
    case 'urun': {
      // (3 Eki 2026) Anahtarin calisacagi bot: 'tr' | 'pvp' | 'rascal' | '' (secilmemis = TR+PvP).
      const urun = lisansUrunNormal(g.urun);
      if (urun === 'rascal') {
        // Rascal = tek PC. Fazla bagli cihaz kalmasin: limit 1'e iner, eski
        // cihaz kayitlari silinir (ilk acan PC yeniden kilitlenir).
        await sql`UPDATE lisanslar SET urun = ${urun}, max_cihaz = 1 WHERE id = ${id}`;
        await sql`DELETE FROM cihazlar WHERE lisans_id = ${id}`;
      } else {
        await sql`UPDATE lisanslar SET urun = ${urun} WHERE id = ${id}`;
      }
      break;
    }
    case 'haftasonu': {
      // (KULLANICI ISTEGI 2 Eki 2026) Key'i hafta sonu kisitindan muaf yap/kaldir.
      const serbest = !!g.serbest;
      await sql`UPDATE lisanslar SET haftasonu_serbest = ${serbest} WHERE id = ${id}`;
      break;
    }
    case 'limitSifirla':
      // Gunluk sayaci sifirla (dinlenmeyi de kaldirir). Belirli bir cihaz icin
      // hwid gelirse sadece onu, gelmezse key'in tum cihazlarini sifirlar.
      if (g.hwid) {
        await sql`DELETE FROM kullanim WHERE lisans_id = ${id} AND hwid = ${String(g.hwid)}`;
      } else {
        await sql`DELETE FROM kullanim WHERE lisans_id = ${id}`;
      }
      break;
    case 'uzaktanKapat': {
      // UZAKTAN KAPATMA: bu key'in cihazlarina 'kapat' komutu birakir; bot ~30 sn
      // icinde alir. mod='pc' -> PC kapat (olmazsa oyun), 'oyun' -> sadece oyun.
      // hwid verilirse tek cihaz, yoksa TUM cihazlar. (Bot >=2.7.0 gerekir.)
      const mod = g.mod === 'oyun' ? 'oyun' : 'pc';
      const { rows: cih } = g.hwid
        ? await sql`SELECT DISTINCT hwid FROM durumlar WHERE lisans_id = ${id} AND hwid = ${String(g.hwid)}`
        : await sql`SELECT DISTINCT hwid FROM durumlar WHERE lisans_id = ${id}`;
      for (const c of cih) {
        await sql`
          DELETE FROM komutlar WHERE lisans_id = ${id} AND hwid = ${c.hwid}
             AND tur = 'kapat' AND teslim IS NULL`;
        await sql`
          INSERT INTO komutlar (lisans_id, hwid, tur, veri)
          VALUES (${id}, ${c.hwid}, 'kapat', ${JSON.stringify({ mod })}::jsonb)`;
      }
      return NextResponse.json({ ok: true, gonderilen: cih.length });
    }
    case 'ekranIste': {
      // Admin: bu cihazdan anlik ekran goruntusu iste. Bot yakalayip
      // /api/ekran'a yollar; admin paneli /api/k34/ekran'dan okur. (Bot >=2.7.2)
      const h = String(g.hwid || '');
      if (!h) return NextResponse.json({ ok: false, mesaj: 'hwid gerekli' }, { status: 400 });
      // Eski goruntuyu temizle ki admin panel yeni geleni beklesin.
      await sql`DELETE FROM admin_ekran WHERE lisans_id = ${id} AND hwid = ${h}`;
      await sql`
        DELETE FROM komutlar WHERE lisans_id = ${id} AND hwid = ${h}
           AND tur = 'ekran' AND teslim IS NULL`;
      await sql`
        INSERT INTO komutlar (lisans_id, hwid, tur, veri)
        VALUES (${id}, ${h}, 'ekran', ${JSON.stringify({ hedef: 'admin' })}::jsonb)`;
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ ok: false, mesaj: 'Bilinmeyen işlem' }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, { params }) {
  if (!(await adminMi())) return yasak();
  await tablolariHazirla();
  const { id } = await params;
  await sql`DELETE FROM lisanslar WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
