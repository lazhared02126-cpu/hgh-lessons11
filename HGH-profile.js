// HGH-profile.js – Full profile editor (like ED dashboard)
(async function() {
  if (!window.HGH_SUPABASE_URL) return;
  const Supabase = await loadSupabaseClient();
  const supabase = Supabase.createClient(window.HGH_SUPABASE_URL, window.HGH_SUPABASE_ANON_KEY);

  const profileContent = document.getElementById('profileContent');
  if (!profileContent) return;

  const t = window.HGH_t || function(k) { return k; };

  async function loadProfile() {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;
    if (!user) {
      profileContent.innerHTML = `<p style="text-align:center; color:var(--HGH-History-text-secondary);">${t('profile.notSignedIn')}</p>
        <button id="profileGoSignInBtn" class="HGH-History-theme-toggle-btn" style="width:100%;margin-top:8px;">${t('profile.signInPrompt')}</button>`;
      document.getElementById('profileGoSignInBtn').addEventListener('click', () => {
        document.getElementById('settingsModalOverlay').classList.remove('active');
        document.getElementById('headerAuthDropdown').classList.add('active');
      });
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    const p = profile || {};
    const grades = ['7','8','9','10','11','12'];

    profileContent.innerHTML = `
      <form id="profileForm" style="display:flex;flex-direction:column;gap:12px;">
        <!-- Avatar selection -->
        <fieldset style="margin: 0.8rem 0; border: none; padding: 0;">
          <legend style="font-size:0.85rem; margin-bottom:0.25rem; color:var(--HGH-History-heading-color);">${t('profile.avatarLabel')}</legend>
          <div style="display:flex; align-items:center; gap:1rem; flex-wrap:wrap;">
            <div style="display:flex; gap:0.3rem; flex-wrap:wrap;">
              <label style="cursor:pointer;">
                <input type="radio" name="profile-avatar-emoji" value="🦊" /> 🦊
              </label>
              <label style="cursor:pointer;">
                <input type="radio" name="profile-avatar-emoji" value="🐼" /> 🐼
              </label>
              <label style="cursor:pointer;">
                <input type="radio" name="profile-avatar-emoji" value="🦉" checked /> 🦉
              </label>
              <label style="cursor:pointer;">
                <input type="radio" name="profile-avatar-emoji" value="🐨" /> 🐨
              </label>
            </div>
            <div style="display:flex; gap:0.5rem; align-items:center;">
              <input type="file" id="profile-avatar-upload" accept="image/*" style="display:none;" />
              <button type="button" id="profile-avatar-upload-btn" class="HGH-History-theme-toggle-btn">${t('profile.uploadAvatar')}</button>
              <button type="button" id="profile-avatar-remove-btn" class="HGH-History-theme-toggle-btn">${t('profile.removeAvatar')}</button>
            </div>
          </div>
          <div style="margin-top:0.3rem;">
            <button type="button" id="profile-create-animated-avatar-btn" class="HGH-History-theme-toggle-btn" style="font-size:0.8rem;"
              title="${t('profile.experimentalNote')}">
              🎞️ ${t('profile.createAnimatedAvatar')}
            </button>
            <div style="font-size:0.7rem; color: var(--HGH-History-text-secondary); margin-top:0.2rem;">
              ${t('profile.experimentalNote')}
            </div>
          </div>
        </fieldset>

        <!-- Username -->
        <label for="profileUsername">${t('profile.usernameLabel')}</label>
        <input type="text" id="profileUsername" class="HGH-History-input" value="${p.username || ''}">

        <!-- Profession -->
        <label for="profileProfession">${t('profile.professionLabel')}</label>
        <select id="profileProfession" class="HGH-History-input">
          <option value="student" ${p.profession==='student'?'selected':''}>${t('profile.studentOption')}</option>
          <option value="teacher" ${p.profession==='teacher'?'selected':''}>${t('profile.teacherOption')}</option>
          <option value="other" ${p.profession==='other'?'selected':''}>${t('profile.otherOption')}</option>
        </select>

        <!-- Class (only if student) -->
        <div id="profileClassGroup" style="display:${p.profession==='student'?'block':'none'};">
          <label for="profileClass">${t('profile.classLabel')}</label>
          <select id="profileClass" class="HGH-History-input">
            ${grades.map(g => `<option value="${g}" ${p.class===g?'selected':''}>${t(`profile.grades.grade${g}`)}</option>`).join('')}
          </select>
        </div>

        <!-- Birthday -->
        <label for="profileBirthday">${t('profile.birthdayLabel')}</label>
        <input type="date" id="profileBirthday" class="HGH-History-input" value="${p.birthday || ''}">

        <!-- Preferred language -->
        <label for="profileLanguage">${t('profile.languageLabel')}</label>
        <select id="profileLanguage" class="HGH-History-input">
          <option value="en" ${p.preferred_language==='en'?'selected':''}>English</option>
          <option value="fr" ${p.preferred_language==='fr'?'selected':''}>Français</option>
          <option value="ar" ${p.preferred_language==='ar'?'selected':''}>العربية</option>
        </select>

        <!-- Preferred mode -->
        <label for="profileMode">${t('profile.modeLabel')}</label>
        <select id="profileMode" class="HGH-History-input">
          <option value="light" ${p.preferred_mode==='light'?'selected':''}>${t('profile.lightOption')}</option>
          <option value="dark" ${p.preferred_mode==='dark'?'selected':''}>${t('profile.darkOption')}</option>
        </select>

        <!-- How did you know -->
        <label for="profileHowKnow">${t('profile.howKnowLabel')}</label>
        <select id="profileHowKnow" class="HGH-History-input">
          <option value="friend" ${p.how_did_you_know==='friend'?'selected':''}>${t('profile.howFriend')}</option>
          <option value="social_media" ${p.how_did_you_know==='social_media'?'selected':''}>${t('profile.howSocial')}</option>
          <option value="search" ${p.how_did_you_know==='search'?'selected':''}>${t('profile.howSearch')}</option>
          <option value="other" ${p.how_did_you_know==='other'?'selected':''}>${t('profile.howOther')}</option>
        </select>

        <button type="submit" class="HGH-History-theme-toggle-btn" style="width:100%;">${t('profile.saveBtn')}</button>
      </form>
      <p id="profileMsg" style="margin-top:8px; color:var(--HGH-History-accent-color);"></p>
    `;

    // Pre‑select the user's current emoji avatar
    const currentEmoji = p.avatar || '🦉';
    const radio = document.querySelector(`input[name="profile-avatar-emoji"][value="${currentEmoji}"]`);
    if (radio) radio.checked = true;

    // Toggle class field based on profession
    const professionSelect = document.getElementById('profileProfession');
    const classGroup = document.getElementById('profileClassGroup');
    if (professionSelect && classGroup) {
      professionSelect.addEventListener('change', () => {
        classGroup.style.display = professionSelect.value === 'student' ? 'block' : 'none';
      });
    }

    // Form submit
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('profileUsername').value.trim();
      const avatar = document.querySelector('input[name="profile-avatar-emoji"]:checked')?.value || '🦉';
      const profession = document.getElementById('profileProfession').value;
      const classGrade = profession === 'student' ? document.getElementById('profileClass').value : null;
      const birthday = document.getElementById('profileBirthday').value || null;
      const prefLanguage = document.getElementById('profileLanguage').value;
      const prefMode = document.getElementById('profileMode').value;
      const howKnow = document.getElementById('profileHowKnow').value;

      const msgEl = document.getElementById('profileMsg');
      try {
        const { error } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            username,
            avatar,
            profession,
            class: classGrade,
            birthday,
            preferred_language: prefLanguage,
            preferred_mode: prefMode,
            how_did_you_know: howKnow
          }, { onConflict: 'id' });
        if (error) throw error;
        msgEl.textContent = t('profile.savedMsg');
        // Refresh welcome banner
        if (window._refreshWelcome) {
          await window._refreshWelcome(user);
        }
        // Encrypted backup event
        document.dispatchEvent(new CustomEvent('hgh-enc-backup', {
          detail: {
            email: user.email,
            password: null,
            profile: {
              username, avatar, profession,
              class: classGrade, birthday,
              preferred_language: prefLanguage,
              preferred_mode: prefMode,
              how_did_you_know: howKnow
            }
          }
        }));
      } catch (err) {
        msgEl.textContent = t('profile.saveError') + err.message;
      }
    });
  }

  // Load when profile tab is selected
  document.querySelectorAll('.HGH-History-modal-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.getAttribute('data-tab') === 'profile') loadProfile();
    });
  });
  // Initial load if already active
  if (document.querySelector('.HGH-History-modal-tab[data-tab="profile"].active')) loadProfile();
})();