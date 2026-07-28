// HGH-encrypted-backup.js – Hybrid encrypted backup for HGH
(async function() {
  if (!window.HGH_SUPABASE_URL) return;
  const Supabase = await loadSupabaseClient();
  const supabase = Supabase.createClient(window.HGH_SUPABASE_URL, window.HGH_SUPABASE_ANON_KEY);

  const ADMIN_PUBLIC_KEY_BASE64 = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwURn3P/Q7DBxtmeUCE6Qx2FyAlNzuxVvPpTS/wpXP8OVxWYAB5RYf2JWF2NcR4kRF+aPkOM720qoT7WSfpEpcCGuGgi6M/VP7YaoQ+D9WoE00pCLQ4DqSVr8pI8VtIjoaaOBZOsXMCDk+wAqb+CXOcXBdYkVM4R+lz73z1QT4nuVTqNilOllwWX1weQpNwMpUVOR8h0R010J80eoKpnp2PQrPpV2DQFmbDL/tNO6AvZmYWXn1nSzI+fQBitmw89qCAYDGein+uOzoS9CZRgot9QIy+eDDWrvvtwjhjFiB9pJq0YT6FdsA1AonLT3dE71BdJxwLHZ1+D0Z9aAl/sz5wIDAQAB";
  const LOCAL_PENDING_KEY = (userId) => `hgh_encBackup_pending_${userId}`;
  let lastPassword = '';

  async function hybridEncrypt(dataObj) {
    const publicKey = await crypto.subtle.importKey(
      "spki",
      Uint8Array.from(atob(ADMIN_PUBLIC_KEY_BASE64), c => c.charCodeAt(0)),
      { name: "RSA-OAEP", hash: "SHA-256" },
      false, ["encrypt"]
    );
    const symmetricKey = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(JSON.stringify(dataObj));
    const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, symmetricKey, encoded);
    const rawSymKey = await crypto.subtle.exportKey("raw", symmetricKey);
    const encryptedSymKey = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, publicKey, rawSymKey);
    const combined = new Uint8Array(encryptedSymKey.byteLength + iv.length + ciphertext.byteLength);
    combined.set(new Uint8Array(encryptedSymKey), 0);
    combined.set(iv, encryptedSymKey.byteLength);
    combined.set(new Uint8Array(ciphertext), encryptedSymKey.byteLength + iv.length);
    return btoa(String.fromCharCode(...combined));
  }

  function getPending(userId) {
    const raw = localStorage.getItem(LOCAL_PENDING_KEY(userId));
    return raw ? JSON.parse(raw) : [];
  }
  function addPending(userId, encryptedBlob) {
    const pending = getPending(userId);
    pending.push({ encrypted_data: encryptedBlob, timestamp: Date.now() });
    localStorage.setItem(LOCAL_PENDING_KEY(userId), JSON.stringify(pending));
  }
  async function sendToSupabase(userId, encryptedBlob) {
    const { error } = await supabase
      .from('hgh_encrypted_user_data')
      .insert({ user_id: userId, encrypted_data: encryptedBlob });
    if (error) throw error;
  }
  async function flushPending(userId) {
    const pending = getPending(userId);
    if (!pending.length) return;
    let sent = 0;
    for (const entry of pending) {
      try {
        await sendToSupabase(userId, entry.encrypted_data);
        sent++;
      } catch (e) {
        console.warn('HGH backup flush error:', e);
        break;
      }
    }
    if (sent > 0) {
      const remaining = pending.slice(sent);
      if (remaining.length) {
        localStorage.setItem(LOCAL_PENDING_KEY(userId), JSON.stringify(remaining));
      } else {
        localStorage.removeItem(LOCAL_PENDING_KEY(userId));
      }
    }
  }

  document.addEventListener('hgh-enc-backup', async (event) => {
    let { email, password, profile } = event.detail;
    if (!password) password = lastPassword;
    if (!email) return;
    lastPassword = password;

    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    if (!userId) return;

    const dataObj = { email, password, profile: profile || null, app: 'hgh', timestamp: Date.now() };
    const encryptedBlob = await hybridEncrypt(dataObj);
    addPending(userId, encryptedBlob);
    if (navigator.onLine) await flushPending(userId);
  });

  window.addEventListener('online', async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) await flushPending(session.user.id);
  });

  // Initial flush
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id && navigator.onLine) await flushPending(session.user.id);
  } catch {}
})();