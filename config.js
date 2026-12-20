// Supabase bağlantısı: yalnız publishable (herkese açık) anahtar yazılır
const SUPABASE_URL = 'https://exkifosvjmgbkjglacfh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_WMhEMsBg1F_31mZpWFgLBw_oS0mQOYc';

async function robtechKaydet(kayit) {
  try {
    const yanit = await fetch(SUPABASE_URL + '/rest/v1/mesajlar', {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(kayit)
    });
    return yanit.ok;
  } catch (e) {
    return false;
  }
}

async function robtechSorgula(eposta) {
  try {
    const yanit = await fetch(SUPABASE_URL + '/rest/v1/rpc/siparis_sorgula', {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_eposta: eposta })
    });
    if (!yanit.ok) return null;
    return await yanit.json();
  } catch (e) {
    return null;
  }
}
