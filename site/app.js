const metaScheme = document.querySelector('meta[name="color-scheme"]');

document.getElementById("theme-toggle").addEventListener("click", () => {
  const dark = metaScheme.content === "dark" ||
    (metaScheme.content === "light dark" && matchMedia("(prefers-color-scheme: dark)").matches);
  metaScheme.content = dark ? "light" : "dark";
  try {
    localStorage.setItem("color-scheme", metaScheme.content);
  } catch {
    // Storage can be unavailable in private browsing; the choice then lasts for this page only.
  }
});

// Query builder: one set of inputs, three output formats.
const inputs = {
  kelime: document.getElementById("q-kelime"),
  daire: document.getElementById("q-daire"),
  karar_yil: document.getElementById("q-yil"),
};
const output = document.getElementById("query-output");
const panel = document.getElementById("query-panel");
const tabs = [...document.querySelectorAll('[role="tab"]')];
let format = "cli";

const shellQuote = (value) => `'${value.replaceAll("'", "'\\''")}'`;

const formatters = {
  cli: (args) => ["yargitay-karar-cli detailed-search",
    ...args.map(([key, value]) => `--${key.replaceAll("_", "-")} ${shellQuote(value)}`)].join(" "),
  python: (args) => [
    "from yargitay_karar_scraper import DetailedSearchCriteria, YargitayClient",
    "",
    "criteria = DetailedSearchCriteria(",
    ...args.map(([key, value]) => `    ${key}=${JSON.stringify(value)},`),
    ")",
    "response = await YargitayClient().detailed_search(criteria)",
  ].join("\n"),
  mcp: (args) => JSON.stringify({ name: "search_cases", arguments: Object.fromEntries(args) }, null, 2),
};

function render() {
  const args = Object.entries(inputs)
    .map(([key, input]) => [key, input.value.trim()])
    .filter(([, value]) => value);
  output.textContent = formatters[format](args);
}

// Fallback for browsers without `field-sizing: content`.
function fitInputs() {
  if (CSS.supports("field-sizing", "content")) return;
  for (const input of Object.values(inputs)) {
    input.style.width = `${(input.value || input.placeholder).length + 1}ch`;
  }
}

function selectTab(tab) {
  format = tab.dataset.format;
  for (const other of tabs) {
    other.setAttribute("aria-selected", String(other === tab));
    other.tabIndex = other === tab ? 0 : -1;
  }
  panel.setAttribute("aria-labelledby", tab.id);
  render();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

document.getElementById("query").addEventListener("input", () => {
  fitInputs();
  render();
});
document.getElementById("query").addEventListener("submit", (event) => event.preventDefault());
fitInputs();
render();

const status = document.getElementById("status");
for (const button of document.querySelectorAll("[data-copy]")) {
  let timer;
  button.addEventListener("click", async () => {
    let message = "Kopyalandı";
    try {
      await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent);
    } catch {
      message = "Kopyalanamadı";
    }
    button.textContent = message;
    status.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = "Kopyala";
      status.textContent = "";
    }, 2000);
  });
}
