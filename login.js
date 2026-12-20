if (session.token) location.href = "dashboard.html";
if (location.hash === "#register") location.replace("register.html");   // old link style

const { t, getTheme, toggleTheme, toggleLang } = window.cgI18n;
const $ = id => document.getElementById(id);
const loginForm = $("login-form");        // exists on index.html
const registerForm = $("register-form");  // exists on register.html
const isRegisterPage = !!registerForm;
const errorBox = $("auth-error");

function setText(id, key) { const el = $(id); if (el) el.textContent = t(key); }

function applyAuthTexts() {
  const isDark = getTheme() === "dark";
  document.title = t(isRegisterPage ? "auth_register_page_title" : "auth_page_title");
  setText("hero-title", "auth_hero_title");
  setText("hero-desc", "auth_hero_desc");
  setText("snippet-note", "auth_snippet_note");
  setText("tab-btn-login", "auth_tab_login");
  setText("tab-btn-register", "auth_tab_register");
  setText("auth-title", isRegisterPage ? "auth_register_title" : "auth_welcome_title");
  setText("auth-sub", isRegisterPage ? "auth_register_sub" : "auth_welcome_sub");
  setText("alt-text", isRegisterPage ? "auth_have_account" : "auth_no_account");
  setText("alt-link", isRegisterPage ? "auth_tab_login" : "auth_tab_register");

  // login form
  setText("lbl-login-id", "auth_user_or_email");
  setText("lbl-login-pw", "auth_password");
  setText("btn-login-submit", "auth_tab_login");

  // register form
  setText("lbl-reg-user", "account_username");
  setText("hint-reg-user", "auth_user_hint");
  setText("lbl-reg-email", "account_email");
  setText("lbl-reg-pw", "auth_password");
  setText("hint-reg-pw", "auth_pw_hint");
  setText("lbl-reg-pw2", "auth_confirm_pw");
  setText("btn-reg-submit", "auth_tab_register");
  if (registerForm) $("reg_user").title = t("auth_user_hint");

  $("auth-theme-btn").textContent = isDark ? t("theme_to_light") : t("theme_to_dark");
  $("auth-lang-btn").textContent = t("lang_btn");
  bindPasswordToggles(document);
}

function showError(msg) { errorBox.textContent = msg; errorBox.hidden = false; }

// The two tabs are real pages: Sign in -> index.html, Create account -> register.html
document.querySelectorAll(".switch button").forEach(btn => {
  btn.onclick = () => {
    const target = btn.dataset.form === "register" ? "register.html" : "index.html";
    if (!location.pathname.endsWith(target)) location.href = target;
  };
});

$("auth-theme-btn").onclick = () => { toggleTheme(); applyAuthTexts(); };
$("auth-lang-btn").onclick = () => toggleLang();
window.addEventListener("codeguard:lang", () => { errorBox.hidden = true; applyAuthTexts(); });
window.addEventListener("codeguard:theme", applyAuthTexts);

async function submit(form, path, body) {
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true; errorBox.hidden = true;
  try {
    session.save(await api(path, { method: "POST", body, auth: false }));
    location.href = "dashboard.html";
  } catch (e) {
    showError(e.message); btn.disabled = false;
  }
}

if (loginForm) {
  loginForm.onsubmit = e => {
    e.preventDefault();
    submit(loginForm, "/auth/login", { identifier: $("login_id").value.trim(), password: $("login_pw").value });
  };
}

if (registerForm) {
  registerForm.onsubmit = e => {
    e.preventDefault();
    const username = $("reg_user").value.trim();
    if (!/^[A-Za-z0-9_.-]{3,30}$/.test(username)) { showError(t("err_username_chars")); return; }
    if ($("reg_pw").value !== $("reg_pw2").value) { showError(t("auth_pw_mismatch")); return; }
    submit(registerForm, "/auth/register", {
      username,
      email: $("reg_email").value.trim(),
      password: $("reg_pw").value,
    });
  };
}

applyAuthTexts();
