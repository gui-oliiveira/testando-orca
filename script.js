const welcome = document.querySelector("#welcome");
const studio = document.querySelector("#studio");
const savedCount = document.querySelector("#saved-count");
const ideaGrid = document.querySelector("#idea-grid");
const toast = document.querySelector("#toast");

const ideas = [
  { id: "playlist", icon: "🎧", title: "A trilha do seu dia", text: "Monte uma playlist para um momento que ainda nem aconteceu.", mood: "calmo" },
  { id: "mapa", icon: "🗺️", title: "Mapa de um lugar inventado", text: "Desenhe uma ilha com três lugares que você gostaria de visitar.", mood: "curioso" },
  { id: "objeto", icon: "🪄", title: "Um objeto com superpoder", text: "Escolha algo da sua mesa e invente um poder para ele.", mood: "corajoso" },
  { id: "receita", icon: "🍓", title: "Receita de outro planeta", text: "Crie um lanche com nome, ingredientes e uma história esquisita.", mood: "curioso" },
  { id: "cartao", icon: "💌", title: "Bilhete para o futuro", text: "Escreva uma frase para você encontrar daqui a um mês.", mood: "calmo" },
  { id: "mascote", icon: "🐙", title: "Mascote do projeto", text: "Imagine uma criatura simpática para acompanhar suas ideias.", mood: "corajoso" },
  { id: "capa", icon: "🎨", title: "Capa sem palavras", text: "Conte uma ideia usando só formas, cores e rabiscos.", mood: "calmo" },
  { id: "entrevista", icon: "🎤", title: "Entrevista com sua ideia", text: "Faça três perguntas para o projeto como se ele fosse uma pessoa.", mood: "curioso" },
  { id: "convite", icon: "🛸", title: "Convite impossível", text: "Convide alguém para uma aventura inventada em uma frase.", mood: "corajoso" },
  { id: "colecao", icon: "🧩", title: "Coleção de pequenas coisas", text: "Escolha um tema inesperado e liste cinco coisas que combinam.", mood: "qualquer" },
  { id: "historia", icon: "📚", title: "História em seis palavras", text: "Conte uma história completa com só seis palavras.", mood: "qualquer" },
  { id: "janela", icon: "🌤️", title: "Uma janela diferente", text: "Desenhe o que você gostaria de ver ao olhar pela janela.", mood: "qualquer" },
];

let selectedMood = "qualquer";
let toastTimer;
let savedIdeas = readSavedIdeas();

function readSavedIdeas() {
  try {
    const value = JSON.parse(localStorage.getItem("cantinho-ideias-salvas") || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function updateSavedCount() {
  savedCount.textContent = String(savedIdeas.length);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2300);
}

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function renderIdeas() {
  const pool = selectedMood === "qualquer"
    ? ideas
    : ideas.filter((idea) => idea.mood === selectedMood || idea.mood === "qualquer");
  const selection = shuffled(pool).slice(0, 3);

  ideaGrid.innerHTML = selection.map((idea) => {
    const isSaved = savedIdeas.includes(idea.id);
    return `<article class="idea-card">
      <span class="card-icon" aria-hidden="true">${idea.icon}</span>
      <button class="save-button ${isSaved ? "saved" : ""}" type="button" data-save="${idea.id}" aria-label="${isSaved ? "Remover" : "Salvar"} ideia: ${idea.title}" aria-pressed="${isSaved}">${isSaved ? "♥" : "♡"}</button>
      <h3>${idea.title}</h3><p>${idea.text}</p>
    </article>`;
  }).join("");
}

document.querySelector("#action-button").addEventListener("click", () => {
  welcome.classList.add("hidden");
  studio.classList.remove("hidden");
  renderIdeas();
  updateSavedCount();
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.querySelector("#studio-title").focus?.({ preventScroll: true });
});

document.querySelectorAll(".mood-chip").forEach((button) => {
  button.addEventListener("click", () => {
    selectedMood = button.dataset.mood;
    document.querySelectorAll(".mood-chip").forEach((chip) => {
      const isSelected = chip === button;
      chip.classList.toggle("selected", isSelected);
      chip.setAttribute("aria-pressed", String(isSelected));
    });
    renderIdeas();
  });
});

document.querySelector("#shuffle-button").addEventListener("click", () => {
  renderIdeas();
  showToast("Novas ideias chegando ✨");
});

ideaGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-save]");
  if (!button) return;

  const ideaId = button.dataset.save;
  const wasSaved = savedIdeas.includes(ideaId);
  savedIdeas = wasSaved ? savedIdeas.filter((id) => id !== ideaId) : [...savedIdeas, ideaId];
  try { localStorage.setItem("cantinho-ideias-salvas", JSON.stringify(savedIdeas)); } catch { /* A sessão continua funcional sem armazenamento local. */ }
  updateSavedCount();
  renderIdeas();
  showToast(wasSaved ? "Ideia removida dos salvos" : "Ideia guardada para depois ♥");
});

document.querySelectorAll(".mission-item input").forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    const total = document.querySelectorAll(".mission-item input").length;
    const completed = document.querySelectorAll(".mission-item input:checked").length;
    document.querySelector("#progress-label").textContent = `${completed} de ${total}`;
    document.querySelector("#progress-fill").style.width = `${(completed / total) * 100}%`;
    if (completed === total) showToast("Missão cumprida! Você já começou 🌟");
  });
});

document.querySelector("#theme-toggle").addEventListener("click", (event) => {
  const isDark = studio.classList.toggle("dark");
  event.currentTarget.textContent = isDark ? "☀" : "☾";
  event.currentTarget.setAttribute("aria-label", isDark ? "Ativar tema claro" : "Ativar tema noturno");
});

document.querySelector("#back-button").addEventListener("click", () => {
  studio.classList.add("hidden");
  welcome.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});
