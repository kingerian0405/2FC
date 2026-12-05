/**
 * 2FC Bodegón & Delicatessen
 * Carta digital dark-luxury desarrollada por Obelisco Studios
 */
const CATEGORY_LABELS = {
  cortes: "Cortes Premium",
  charcuteria: "Charcutería & Quesos",
  cava: "Cava & Acompañantes",
  packs: "Packs Parrilleros",
};

const CATALOG_ITEMS = [
  { id: "CP-01", category: "cortes", name: "Ribeye Prime Marmoleado", unit: "Kilogramo", desc: "Corte jugoso de alta infiltración grasa, ideal para sellado a la brasa.", keywords: "ribeye carne res parrilla" },
  { id: "CP-02", category: "cortes", name: "Tomahawk Steak (Con Hueso)", unit: "Pieza / Kg", desc: "Presentación imponente para parrillas especiales, terneza superior.", keywords: "tomahawk hueso carne" },
  { id: "CP-03", category: "cortes", name: "Punta Trasera Selecta (Picanha)", unit: "Pieza / Kg", desc: "Capa de grasa uniforme y sabor intenso para asado tradicional.", keywords: "punta trasera picanha" },
  { id: "CP-04", category: "cortes", name: "Lomito Fino Limpio", unit: "Kilogramo", desc: "Corte magro de máxima suavidad para medallones o carpaccio.", keywords: "lomito filete" },
  { id: "CH-01", category: "charcuteria", name: "Jamón Serrano Reserva Curado", unit: "250 g / Pieza", desc: "Loncheado fino, curación prolongada y aroma equilibrado.", keywords: "jamon serrano charcuteria" },
  { id: "CH-02", category: "charcuteria", name: "Queso Manchego Curado", unit: "Cuña 250 g", desc: "Textura firme y notas intensas para tablas y maridaje.", keywords: "queso manchego tabla" },
  { id: "CH-03", category: "charcuteria", name: "Chorizo Artesanal Parrillero", unit: "Paquete 500 g", desc: "Elaboración gourmet con especias seleccionadas para brasa.", keywords: "chorizo parrilla" },
  { id: "CA-01", category: "cava", name: "Chimichurri & Mantequilla de Ajo Negro", unit: "Frasco", desc: "Acompañantes artesanales listos para realzar tus cortes.", keywords: "chimichurri salsa mantequilla" },
  { id: "CA-02", category: "cava", name: "Aceitunas Rellenas & Antipasto Gourmet", unit: "Frasco", desc: "Selección importada para entradas y picoteo de mesa.", keywords: "aceituna antipasto" },
  { id: "PK-01", category: "packs", name: "Pack Parrilla Ejecutiva (4–6 personas)", unit: "Combo", desc: "Punta trasera, chorizos artesanales, queso madurado y chimichurri.", keywords: "pack combo parrilla" },
  { id: "PK-02", category: "packs", name: "Pack Tabla Delicatessen VIP", unit: "Combo", desc: "Jamón serrano, queso manchego, antipasto y pan artesanal.", keywords: "tabla delicatessen queso jamon" },
];

const DEFAULT_CATALOG_LIMIT = 9;
const state = {
  activeCategory: "todos",
  searchQuery: "",
  showAllCatalog: false,
};

const catalogGrid = document.getElementById("catalogGrid");
const catalogEmpty = document.getElementById("catalogEmpty");
const catalogMoreWrap = document.getElementById("catalogMoreWrap");
const toggleShowAllCatalogBtn = document.getElementById("toggleShowAllCatalogBtn");
const catalogResultsInfo = document.getElementById("catalogResultsInfo");
const catalogSearch = document.getElementById("catalogSearch");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const categoryTabs = document.querySelectorAll(".cat-tab");

function normalizeText(v) {
  return String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function getFilteredItems() {
  const q = normalizeText(state.searchQuery.trim());
  return CATALOG_ITEMS.filter((item) => {
    if (state.activeCategory !== "todos" && item.category !== state.activeCategory) return false;
    if (!q) return true;
    return normalizeText(`${item.id} ${item.name} ${item.unit} ${item.desc} ${item.keywords}`).includes(q);
  });
}

function renderCatalog() {
  const items = getFilteredItems();
  catalogGrid.innerHTML = "";
  if (items.length === 0) {
    catalogGrid.hidden = true;
    catalogMoreWrap.hidden = true;
    catalogEmpty.hidden = false;
    catalogResultsInfo.textContent = "0 productos encontrados";
    return;
  }
  catalogGrid.hidden = false;
  catalogEmpty.hidden = true;

  const isDefault = state.activeCategory === "todos" && !state.searchQuery.trim();
  const canCollapse = isDefault && items.length > DEFAULT_CATALOG_LIMIT;
  const visible = canCollapse && !state.showAllCatalog ? items.slice(0, DEFAULT_CATALOG_LIMIT) : items;
  catalogMoreWrap.hidden = !canCollapse;
  if (canCollapse) {
    toggleShowAllCatalogBtn.textContent = state.showAllCatalog
      ? "Mostrar menos"
      : `Ver toda la carta (${items.length - DEFAULT_CATALOG_LIMIT} más)`;
  }

  catalogResultsInfo.textContent = visible.length < items.length
    ? `Mostrando ${visible.length} de ${items.length} productos`
    : `Mostrando ${items.length} productos`;

  const frag = document.createDocumentFragment();
  visible.forEach((item) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div>
        <div class="product-card__top">
          <span class="product-card__cat">${CATEGORY_LABELS[item.category]}</span>
          <span class="product-card__sku">${item.id}</span>
        </div>
        <h3 class="product-card__title">${item.name}</h3>
        <p class="product-card__desc">${item.desc}</p>
        <span class="product-card__unit">Presentación: ${item.unit}</span>
      </div>`;
    frag.appendChild(card);
  });
  catalogGrid.appendChild(frag);
}

categoryTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    categoryTabs.forEach((t) => { t.classList.remove("is-active"); t.setAttribute("aria-selected", "false"); });
    tab.classList.add("is-active"); tab.setAttribute("aria-selected", "true");
    state.activeCategory = tab.dataset.category;
    state.showAllCatalog = false;
    renderCatalog();
  });
});

toggleShowAllCatalogBtn.addEventListener("click", () => { state.showAllCatalog = !state.showAllCatalog; renderCatalog(); });
catalogSearch.addEventListener("input", () => { state.searchQuery = catalogSearch.value; clearSearchBtn.hidden = !state.searchQuery.trim(); renderCatalog(); });
clearSearchBtn.addEventListener("click", () => { catalogSearch.value = ""; state.searchQuery = ""; clearSearchBtn.hidden = true; renderCatalog(); });
document.getElementById("resetFiltersBtn").addEventListener("click", () => {
  catalogSearch.value = "";
  state.searchQuery = "";
  clearSearchBtn.hidden = true;
  state.activeCategory = "todos";
  categoryTabs.forEach((t) => {
    const active = t.dataset.category === "todos";
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
  });
  renderCatalog();
});

const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileNav = document.getElementById("mobileNav");
mobileMenuBtn.addEventListener("click", () => { const h = mobileNav.hidden; mobileNav.hidden = !h; mobileMenuBtn.setAttribute("aria-expanded", String(h)); });
mobileNav.querySelectorAll("a").forEach((l) => l.addEventListener("click", () => { mobileNav.hidden = true; mobileMenuBtn.setAttribute("aria-expanded", "false"); }));

renderCatalog();
