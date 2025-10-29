/* admin.js
   Painel administrativo simples da Real Fortte – gerencia produtos e clientes.
   Senha padrão: admin123
*/

(() => {
  const ADMIN_PASSWORD = "admin123";

  /* Utilidades de armazenamento */
  const getProducts = () => JSON.parse(localStorage.getItem("rf_products") || "[]");
  const saveProducts = (list) => localStorage.setItem("rf_products", JSON.stringify(list));

  const getClients = () => JSON.parse(localStorage.getItem("rf_clients") || "[]");
  const saveClients = (list) => localStorage.setItem("rf_clients", JSON.stringify(list));

  const makeId = (prefix = "id") => prefix + Math.random().toString(36).substr(2, 9);

  /* -------- LOGIN -------- */
  document.addEventListener("DOMContentLoaded", () => {
    const loginBtn = document.getElementById("login-btn");
    const adminSection = document.getElementById("admin-section");
    const loginSection = document.getElementById("login-section");

    loginBtn?.addEventListener("click", () => {
      const pwd = document.getElementById("admin-password").value;
      if (pwd === ADMIN_PASSWORD) {
        loginSection.style.display = "none";
        adminSection.style.display = "block";
        renderProducts();
        renderClients();
      } else {
        alert("Senha incorreta!");
      }
    });

    /* -------- PRODUTOS -------- */
    const productForm = document.getElementById("product-form");
    productForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("product-id").value || makeId("p");
      const name = document.getElementById("product-name").value;
      const price = parseFloat(document.getElementById("product-price").value);
      const stock = parseInt(document.getElementById("product-stock").value);
      let products = getProducts();

      const existing = products.find((p) => p.id === id);
      if (existing) {
        existing.name = name;
        existing.price = price;
        existing.stock = stock;
      } else {
        products.push({ id, name, price, stock });
      }
      saveProducts(products);
      productForm.reset();
      renderProducts();
    });

    /* -------- CLIENTES -------- */
    const clientForm = document.getElementById("client-form");
    clientForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("client-id").value || makeId("c");
      const name = document.getElementById("client-name").value;
      const phone = document.getElementById("client-phone").value;
      let clients = getClients();

      const existing = clients.find((c) => c.id === id);
      if (existing) {
        existing.name = name;
        existing.phone = phone;
      } else {
        clients.push({ id, name, phone });
      }
      saveClients(clients);
      clientForm.reset();
      renderClients();
    });
  });

  /* -------- RENDERIZAR LISTAS -------- */
  function renderProducts() {
    const container = document.getElementById("product-list-admin");
    const products = getProducts();
    if (!container) return;
    if (products.length === 0) {
      container.innerHTML = "<p>Nenhum produto cadastrado.</p>";
      return;
    }
    container.innerHTML =
      "<table><thead><tr><th>Nome</th><th>Preço (R$)</th><th>Estoque</th><th>Ações</th></tr></thead><tbody>" +
      products
        .map(
          (p) =>
            `<tr>
              <td>${p.name}</td>
              <td>${p.price.toFixed(2)}</td>
              <td>${p.stock}</td>
              <td>
                <button class='btn' onclick='editProduct("${p.id}")'>Editar</button>
                <button class='btn' onclick='deleteProduct("${p.id}")'>Excluir</button>
              </td>
            </tr>`
        )
        .join("") +
      "</tbody></table>";
  }

  function renderClients() {
    const container = document.getElementById("client-list-admin");
    const clients = getClients();
    if (!container) return;
    if (clients.length === 0) {
      container.innerHTML = "<p>Nenhum cliente cadastrado.</p>";
      return;
    }
    container.innerHTML =
      "<table><thead><tr><th>Nome</th><th>Telefone</th><th>Ações</th></tr></thead><tbody>" +
      clients
        .map(
          (c) =>
            `<tr>
              <td>${c.name}</td>
              <td>${c.phone}</td>
              <td>
                <button class='btn' onclick='editClient("${c.id}")'>Editar</button>
                <button class='btn' onclick='deleteClient("${c.id}")'>Excluir</button>
              </td>
            </tr>`
        )
        .join("") +
      "</tbody></table>";
  }

  /* -------- Funções globais -------- */
  window.editProduct = (id) => {
    const p = getProducts().find((x) => x.id === id);
    if (!p) return;
    document.getElementById("product-id").value = p.id;
    document.getElementById("product-name").value = p.name;
    document.getElementById("product-price").value = p.price;
    document.getElementById("product-stock").value = p.stock;
  };

  window.deleteProduct = (id) => {
    if (!confirm("Excluir produto?")) return;
    const newList = getProducts().filter((p) => p.id !== id);
    saveProducts(newList);
    renderProducts();
  };

  window.editClient = (id) => {
    const c = getClients().find((x) => x.id === id);
    if (!c) return;
    document.getElementById("client-id").value = c.id;
    document.getElementById("client-name").value = c.name;
    document.getElementById("client-phone").value = c.phone;
  };

  window.deleteClient = (id) => {
    if (!confirm("Excluir cliente?")) return;
    const newList = getClients().filter((c) => c.id !== id);
    saveClients(newList);
    renderClients();
  };
})();
