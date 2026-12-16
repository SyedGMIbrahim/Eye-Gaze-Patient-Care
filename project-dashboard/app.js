const cards = [...document.querySelectorAll(".module-card")];
const filters = [...document.querySelectorAll(".filter-button")];
const search = document.querySelector("#module-search");
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const copyStatus = document.querySelector("#copy-status");
let activeFilter = "all";

function updateCards() {
  const query = search.value.trim().toLowerCase();
  let visible = 0;

  for (const card of cards) {
    const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = !query || `${card.dataset.search} ${card.textContent}`.toLowerCase().includes(query);
    const show = matchesFilter && matchesSearch;
    card.hidden = !show;
    if (show) visible += 1;
  }

  resultsCount.textContent = `${visible} ${visible === 1 ? "module" : "modules"}`;
  emptyState.hidden = visible !== 0;
}

async function copyCommand(button) {
  const command = button.dataset.copy;
  try {
    await navigator.clipboard.writeText(command);
    button.textContent = "Copied";
    copyStatus.textContent = "Start command copied to clipboard.";
  } catch {
    copyStatus.textContent = "Clipboard access failed. Select and copy the command shown on the card.";
    button.textContent = "Select";
  }

  window.setTimeout(() => {
    button.textContent = "Copy";
  }, 1600);
}

for (const filter of filters) {
  filter.addEventListener("click", () => {
    activeFilter = filter.dataset.filter;
    for (const item of filters) {
      const selected = item === filter;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    }
    updateCards();
  });
}

search.addEventListener("input", updateCards);
document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", () => copyCommand(button));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    search.focus();
  }
  if (event.key === "Escape" && document.activeElement === search) {
    search.value = "";
    search.blur();
    updateCards();
  }
});

updateCards();
