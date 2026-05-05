const ENDPOINT_URL = "https://hook.eu2.make.com/f9xqknfpxk3gey4nsx81xahvepm2s5pm";

async function postJSON(url, data) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

function serializeForm(form) {
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = v; });
  return data;
}

function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || ""); }
function isValidName(v) { return /^[A-Za-zÀ-ÿ' -]{2,}$/.test(v || ""); }
function isValidPhone(v) { return !v || /^[0-9+(). \-]{6,20}$/.test(v); }

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  const btn  = document.getElementById("contactBtn");
  const ok   = document.getElementById("contactOk");
  const ko   = document.getElementById("contactKo");
  const tsEl = document.getElementById("formTs");
  if (!form) return;
  if (!tsEl) return;

  tsEl.value = Date.now().toString();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    ok.classList.add("hidden"); ko.classList.add("hidden");

    if ((form.querySelector('input[name="hp"]')?.value || "").trim() !== "") return;

    const elapsed = Date.now() - parseInt(tsEl.value || "0", 10);
    if (isNaN(elapsed) || elapsed < 3000) {
      ko.textContent = "Veuillez réessayer."; ko.classList.remove("hidden"); return;
    }

    const data = serializeForm(form);

    if (!isValidName(data.first_name) || !isValidName(data.last_name)) {
      ko.textContent = "Nom/Prénom incorrects."; ko.classList.remove("hidden"); return;
    }
    if (!isValidEmail(data.email)) {
      ko.textContent = "Adresse e-mail invalide."; ko.classList.remove("hidden"); return;
    }
    if (!isValidPhone(data.phone)) {
      ko.textContent = "Numéro de téléphone invalide."; ko.classList.remove("hidden"); return;
    }

    const token = data["cf-turnstile-response"];
    if (!token || token.trim() === "") {
      ko.textContent = "Veuillez valider le captcha."; ko.classList.remove("hidden"); return;
    }

    data._meta = { title: document.title, ts: new Date().toISOString() };

    btn.disabled = true;
    const oldText = btn.textContent;
    btn.textContent = "Envoi…";

    try {
      const res = await postJSON(ENDPOINT_URL, data);
      if (res.ok) { form.reset(); ok.classList.remove("hidden"); }
      else { ko.textContent = `Erreur d'envoi (${res.status}).`; ko.classList.remove("hidden"); }
    } catch {
      ko.textContent = "Impossible d'envoyer le message."; ko.classList.remove("hidden");
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
      tsEl.value = Date.now().toString();
    }
  });
});
