const welcome = document.querySelector("#welcome");
const studio = document.querySelector("#studio");
const savedCount = document.querySelector("#saved-count");
const savedDialog = document.querySelector("#saved-dialog");
const savedList = document.querySelector("#saved-list");
const ideaGrid = document.querySelector("#idea-grid");
const projectGrid = document.querySelector("#project-grid");
const projectDialog = document.querySelector("#project-dialog");
const toast = document.querySelector("#toast");

const projects = [
  { id: "previsao", icon: "🔮", title: "Uma previsão para hoje", category: "Místico", description: "Uma experiência mística com uma previsão diária por R$ 1,00, feita para surpreender e divertir.", firstStep: "Definir o tom das previsões e como funcionará a experiência." },
  { id: "esquecendo", icon: "🚪", title: "Você está esquecendo alguma coisa?", category: "Utilidade", description: "Um lembrete simpático para ajudar a pessoa a conferir o que precisa antes de sair de casa.", firstStep: "Listar os itens que as pessoas mais esquecem ao sair." },
  { id: "assistente-setor", icon: "🧠", title: "Assistente de IA por setor", category: "IA", description: "Uma assistente especializada para um setor, como odontologia ou agronegócio. O setor ainda está em aberto.", firstStep: "Conversar com profissionais de dois setores e mapear tarefas repetitivas." },
  { id: "amazonia-incremental", icon: "🌳", title: "Incremental: Amazônia", category: "Jogo", description: "Um jogo incremental com progressão satisfatória em torno do desmatamento da Amazônia e suas consequências.", firstStep: "Rascunhar o ciclo principal de jogo e o jeito de representar os impactos." },
  { id: "garra-pelucia", icon: "🧸", title: "Máquina de pelúcia virtual", category: "Jogo + entrega", description: "Uma máquina de garra online: quem ganhar escolhe uma pelúcia correspondente para receber em casa.", firstStep: "Pesquisar como reproduzir a sensação da garra e cumprir os envios." },
];

const projectStatuses = {
  idea: "Ideia",
  exploring: "Explorando",
  building: "Construindo",
  paused: "Em pausa",
  launched: "Lançado",
};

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
let projectProgress = readProjectProgress();

function readSavedIdeas() {
  try {
    const value = JSON.parse(localStorage.getItem("cantinho-ideias-salvas") || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function readProjectProgress() {
  try {
    const value = JSON.parse(localStorage.getItem("cantinho-projetos") || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function getProjectState(project) {
  const saved = projectProgress[project.id] || {};
  const status = Object.hasOwn(projectStatuses, saved.status) ? saved.status : "idea";
  const rawProgress = Number(saved.progress);
  const progress = Number.isFinite(rawProgress) ? Math.max(0, Math.min(100, rawProgress)) : 0;
  const nextStep = typeof saved.nextStep === "string" && saved.nextStep.trim()
    ? saved.nextStep.trim()
    : project.firstStep;
  return { status, progress, nextStep };
}

function renderProjects() {
  projectGrid.innerHTML = projects.map((project) => {
    const state = getProjectState(project);
    return `<article class="project-card">
      <div class="project-card-top"><span class="project-icon" aria-hidden="true">${project.icon}</span><span class="project-status">${projectStatuses[state.status]}</span></div>
      <h3>${project.title}</h3><p>${project.description}</p>
      <div class="project-meter"><div class="project-meter-label"><span>Progresso</span><b>${state.progress}%</b></div><div class="project-meter-track"><div class="project-meter-fill" style="width:${state.progress}%"></div></div></div>
      <span class="project-next-preview"><strong>Próximo:</strong> ${escapeHTML(state.nextStep)}</span>
      <button class="project-open" type="button" data-project="${project.id}">Acompanhar projeto →</button>
    </article>`;
  }).join("");
}

function openProject(projectId) {
  const project = projects.find((item) => item.id === projectId);
  if (!project) return;
  const state = getProjectState(project);
  document.querySelector("#project-dialog-title").textContent = project.title;
  document.querySelector("#project-dialog-description").textContent = project.description;
  document.querySelector("#project-status").value = state.status;
  document.querySelector("#project-progress").value = String(state.progress);
  document.querySelector("#project-progress-value").textContent = `${state.progress}%`;
  document.querySelector("#project-next-step").value = state.nextStep;
  projectDialog.dataset.activeProject = project.id;
  projectDialog.showModal();
}

function updateSavedCount() {
  savedCount.textContent = String(savedIdeas.length);
}

function renderSavedIdeas() {
  const saved = savedIdeas.map((id) => ideas.find((idea) => idea.id === id)).filter(Boolean);
  if (saved.length === 0) {
    savedList.innerHTML = '<div class="saved-empty"><strong>Ainda não tem ideia salva por aqui.</strong><p>Toque no coração de uma sugestão para guardar e reencontrar depois.</p></div>';
    return;
  }

  savedList.innerHTML = saved.map((idea) => `<article class="saved-item">
    <span class="saved-item-icon" aria-hidden="true">${idea.icon}</span>
    <div class="saved-item-copy"><h3>${idea.title}</h3><p>${idea.text}</p></div>
    <button class="saved-remove" type="button" data-remove-saved="${idea.id}" aria-label="Remover ${idea.title} das ideias salvas">Remover</button>
  </article>`).join("");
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
  renderProjects();
  updateSavedCount();
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.querySelector("#studio-title").focus?.({ preventScroll: true });
});

projectGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-project]");
  if (button) openProject(button.dataset.project);
});

document.querySelector("#project-close").addEventListener("click", () => projectDialog.close());

document.querySelector("#project-progress").addEventListener("input", (event) => {
  document.querySelector("#project-progress-value").textContent = `${event.currentTarget.value}%`;
});

document.querySelector("#project-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const projectId = projectDialog.dataset.activeProject;
  if (!projects.some((project) => project.id === projectId)) return;

  projectProgress[projectId] = {
    status: document.querySelector("#project-status").value,
    progress: Number(document.querySelector("#project-progress").value),
    nextStep: document.querySelector("#project-next-step").value.trim(),
  };
  try { localStorage.setItem("cantinho-projetos", JSON.stringify(projectProgress)); } catch { /* O painel continua utilizável sem armazenamento local. */ }
  renderProjects();
  projectDialog.close();
  showToast("Acompanhamento atualizado ✨");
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
  renderSavedIdeas();
  showToast(wasSaved ? "Ideia removida dos salvos" : "Ideia guardada para depois ♥");
});

document.querySelector("#saved-open").addEventListener("click", () => {
  renderSavedIdeas();
  savedDialog.showModal();
});

document.querySelector("#saved-close").addEventListener("click", () => savedDialog.close());

savedList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-saved]");
  if (!button) return;

  const ideaId = button.dataset.removeSaved;
  savedIdeas = savedIdeas.filter((id) => id !== ideaId);
  try { localStorage.setItem("cantinho-ideias-salvas", JSON.stringify(savedIdeas)); } catch { /* A sessão continua funcional sem armazenamento local. */ }
  updateSavedCount();
  renderSavedIdeas();
  renderIdeas();
  showToast("Ideia removida dos salvos");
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

const themeSelects = document.querySelectorAll(".theme-select");
const availableThemes = ["light", "dark", "lavender", "ocean", "forest"];

function applyTheme(theme) {
  const selectedTheme = availableThemes.includes(theme) ? theme : "light";
  studio.dataset.theme = selectedTheme;
  themeSelects.forEach((select) => { select.value = selectedTheme; });
  try { localStorage.setItem("cantinho-ideias-tema", selectedTheme); } catch { /* O tema continua disponível sem armazenamento local. */ }
}

let savedTheme = "light";
try { savedTheme = localStorage.getItem("cantinho-ideias-tema") || "light"; } catch { /* Usa o tema claro quando o armazenamento não está disponível. */ }
applyTheme(savedTheme);
themeSelects.forEach((select) => select.addEventListener("change", (event) => applyTheme(event.currentTarget.value)));

document.querySelector("#back-button").addEventListener("click", () => {
  studio.classList.add("hidden");
  welcome.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});
