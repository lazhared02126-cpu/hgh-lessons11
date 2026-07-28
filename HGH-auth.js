// HGH-auth.js – Real Supabase auth for HGH
(async function() {
  if (!window.HGH_SUPABASE_URL) throw new Error('HGH-supabase.js must be loaded first');
  const Supabase = await loadSupabaseClient();
  const supabase = Supabase.createClient(window.HGH_SUPABASE_URL, window.HGH_SUPABASE_ANON_KEY);

  const authBtn = document.getElementById('headerAuthBtn');
  const signOutBtn = document.getElementById('headerSignOutBtn');
  const authDropdown = document.getElementById('headerAuthDropdown');
  const authLabel = document.getElementById('headerAuthLabel');
  const signinForm = document.getElementById('headerSigninForm');
  const signupForm = document.getElementById('headerSignupForm');
  const welcomeBanner = document.getElementById('welcomeBanner');
  const welcomeAvatar = document.getElementById('welcomeAvatar');
  const welcomeMessage = document.getElementById('welcomeMessage');

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }

  // Fetch profile from shared `profiles` table
  async function fetchProfile(user) {
    const { data, error } = await supabase
      .from('profiles')
      .select('username, avatar, avatar_url')
      .eq('id', user.id)
      .maybeSingle();
    return (error || !data) ? {} : data;
  }

  // Update welcome banner
  async function updateWelcomeBanner(user) {
    if (!user) {
      welcomeBanner.style.display = 'none';
      return;
    }
    const profile = await fetchProfile(user);
    const lang = (window.HGH_Prefs && HGH_Prefs.getLang()) || 'ar';
    const displayName = profile.username || (user.email ? user.email.split('@')[0] : 'User');
    welcomeMessage.textContent = lang === 'en' ? `Welcome, ${displayName}` : (lang === 'fr' ? `Bienvenue, ${displayName}` : `مرحباً، ${displayName}`);
    welcomeBanner.style.display = 'flex';
    if (profile.avatar_url) {
      welcomeAvatar.innerHTML = `<img src="${profile.avatar_url}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
    } else {
      welcomeAvatar.textContent = profile.avatar || displayName.charAt(0).toUpperCase();
    }
  }

  // Update UI after session change
  async function updateAuthUI() {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (user) {
      authBtn.style.display = 'none';
      signOutBtn.style.display = 'inline-flex';
      authDropdown.classList.remove('active');
      await updateWelcomeBanner(user);
    } else {
      authBtn.style.display = 'inline-flex';
      signOutBtn.style.display = 'none';
      const lang = (window.HGH_Prefs && HGH_Prefs.getLang()) || 'ar';
      authLabel.textContent = lang === 'en' ? 'Sign In' : (lang === 'fr' ? 'Connexion' : 'دخول');
      welcomeBanner.style.display = 'none';
    }
  }

  // Sign in
  signinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('headerSigninEmail').value.trim();
    const password = document.getElementById('headerSigninPassword').value;
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      authDropdown.classList.remove('active');
      showToast('Signed in');
      // Trigger encrypted backup
      document.dispatchEvent(new CustomEvent('hgh-enc-backup', { detail: { email, password, profile: null } }));
      if (window.HGH_Analytics) HGH_Analytics.trackEvent('login', email);
    } catch (err) {
      alert(err.message);
    }
  });

  // Sign up
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('headerSignupEmail').value.trim();
    const password = document.getElementById('headerSignupPassword').value;
    const username = document.getElementById('headerSignupUsername').value.trim();
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      const user = data.user;
      if (!user) throw new Error('User creation failed');
      // Upsert a profile row with username if provided
      if (username) {
        await supabase.from('profiles').upsert({ id: user.id, username }, { onConflict: 'id' });
      }
      authDropdown.classList.remove('active');
      showToast('Account created');
      document.dispatchEvent(new CustomEvent('hgh-enc-backup', { detail: { email, password, profile: { username } } }));
      if (window.HGH_Analytics) HGH_Analytics.trackEvent('signup', email);
      // Clear fields
      document.getElementById('headerSignupUsername').value = '';
      document.getElementById('headerSignupEmail').value = '';
      document.getElementById('headerSignupPassword').value = '';
    } catch (err) {
      alert(err.message);
    }
  });

  // Sign out
  signOutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut();
    showToast('Signed out');
  });

  // Toggle sign in/up tabs
  document.querySelectorAll('.HGH-History-auth-tab').forEach(tab => {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.HGH-History-auth-tab').forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      const tabName = this.getAttribute('data-auth-tab');
      signinForm.style.display = tabName === 'signin' ? 'flex' : 'none';
      signupForm.style.display = tabName === 'signup' ? 'flex' : 'none';
    });
  });

  // Dropdown toggle
  authBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    authDropdown.classList.toggle('active');
  });
  document.addEventListener('click', (e) => {
    if (!authDropdown.contains(e.target) && e.target !== authBtn) {
      authDropdown.classList.remove('active');
    }
  });

  // Listen to auth state changes
  supabase.auth.onAuthStateChange(() => updateAuthUI());

  // Initial UI
  updateAuthUI();
// Expose for profile updates
window._refreshWelcome = async function(user) {
  await updateWelcomeBanner(user);
};
})();