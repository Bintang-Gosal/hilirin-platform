// Jika sudah login, langsung arahkan ke dashboard.html
supabaseClient.auth.getSession().then(({ data: { session } }) => {
  if (session) window.location.href = 'dashboard.html';
});

const loginForm = document.getElementById('login-form');
const regForm = document.getElementById('register-form');
const alertBox = document.getElementById('alert-box');

function showAlert(msg, isError = true) {
  alertBox.style.display = 'block';
  alertBox.style.background = isError ? '#FDECEA' : '#E6F4F1';
  alertBox.style.color = isError ? '#B42318' : '#0F5F58';
  alertBox.textContent = msg;
}

document.getElementById('show-register').onclick = (e) => {
  e.preventDefault();
  loginForm.style.display = 'none';
  regForm.style.display = 'block';
  alertBox.style.display = 'none';
};

document.getElementById('show-login').onclick = (e) => {
  e.preventDefault();
  regForm.style.display = 'none';
  loginForm.style.display = 'block';
  alertBox.style.display = 'none';
};

// Proses Login (Mendukung Username ATAU Email)
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const identifier = document.getElementById('login-id').value.trim();
  const password = document.getElementById('login-pass').value;
  let emailToUse = identifier;

  // Jika input bukan format email, cari email berdasarkan username di tabel profiles
  if (!identifier.includes('@')) {
    const { data, error } = await supabaseClient
      .from('profiles')
      .select('email')
      .eq('username', identifier)
      .single();

    if (error || !data) {
      return showAlert('Username tidak ditemukan.');
    }
    emailToUse = data.email;
  }

  const { error: authError } = await supabaseClient.auth.signInWithPassword({
    email: emailToUse,
    password: password
  });

  if (authError) {
    showAlert('Gagal masuk: ' + authError.message);
  } else {
    window.location.href = 'dashboard.html';
  }
});

// Proses Registrasi + Simpan Username
regForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('reg-username').value.trim();
  const company = document.getElementById('reg-company').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-pass').value;

  const { data: authData, error: signUpError } = await supabaseClient.auth.signUp({
    email,
    password
  });

  if (signUpError) return showAlert(signUpError.message);

  // Simpan username ke tabel profiles
  if (authData.user) {
    const { error: profError } = await supabaseClient.from('profiles').insert([{
      id: authData.user.id,
      username: username,
      email: email,
      company_name: company
    }]);

    if (profError) return showAlert('Akun dibuat, namun gagal menyimpan username: ' + profError.message);
    window.location.href = 'dashboard.html';
  }
});