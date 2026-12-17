let draftItems = [];

async function loadProducts() {
  const category = document.getElementById("category-select").value;
  const keyword = document.getElementById("keyword-input").value.trim();

  const params = new URLSearchParams();
  params.set("active_only", "true");
  if (category && category !== "全部") {
    params.set("category", category);
  }
  if (keyword) {
    params.set("keyword", keyword);
  }

  const grid = document.getElementById("product-grid");
  grid.textContent = "載入中...";

  try {
    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
    const products = await res.json();

    if (!products.length) {
      grid.innerHTML = "<p>找不到符合條件的產品。</p>";
      return;
    }

    grid.innerHTML = products
      .map(
        (p) => `
        <article class="aero-card">
          <div class="aero-card-media">
            <img src="${p.image_url}" alt="${p.name}" />
            <span class="aero-card-badge">${p.category}</span>
          </div>
          <div class="aero-card-body">
            <div class="aero-card-meta">ID // ${p.id}</div>
            <h3 class="aero-card-title">${p.name}</h3>
            <p class="aero-card-specs">${p.specs}</p>
            <div class="aero-card-footer">
              <div class="aero-card-price">NT$ ${p.price.toLocaleString()}</div>
              <div class="aero-card-actions">
                <button type="button" class="aero-btn-secondary" onclick="addToDraft('${p.id}', '${p.name}', ${p.price})">加入暫存</button>
                <a href="/inquiry.html?product=${encodeURIComponent(p.id)}">
                  <button type="button" class="aero-btn-primary">立即詢價</button>
                </a>
              </div>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  } catch (err) {
    grid.innerHTML = `<p style="color:red;">載入產品失敗：${err.message}</p>`;
  }
}

function addToDraft(id, name, price) {
  draftItems.push({ id, name, price });
  renderDraftList();
}

function renderDraftList() {
  const ul = document.getElementById("draft-list");
  if (!draftItems.length) {
    ul.innerHTML = '<li class="muted">尚未加入任何產品</li>';
    return;
  }
  ul.innerHTML = draftItems
    .map((item, idx) => `<li>#${idx + 1} [${item.id}] ${item.name} - NT$ ${item.price.toLocaleString()}</li>`)
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderUserPanel();
  loadProducts();

  document.getElementById("btn-search").addEventListener("click", loadProducts);
  document.getElementById("category-select").addEventListener("change", loadProducts);
  document.getElementById("keyword-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") loadProducts();
  });
});
