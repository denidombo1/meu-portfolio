
/* TECHSTORE - SISTEMA DA LOJA */

// Produtos disponíveis
const products = [
  {
    id: 1,
    name: "Laptop Pro",
    category: "Computadores",
    description: "Computador portátil para trabalho e estudos.",
    price: 450000,
    icon: "💻"
  },
  {
    id: 2,
    name: "Smartphone X",
    category: "Telemóveis",
    description: "Telemóvel moderno com excelente desempenho.",
    price: 280000,
    icon: "📱"
  },
  {
    id: 3,
    name: "Headphones Pro",
    category: "Acessórios",
    description: "Som de qualidade e conforto.",
    price: 45000,
    icon: "🎧"
  },
  {
    id: 4,
    name: "Gaming Mouse",
    category: "Acessórios",
    description: "Rato preciso para jogos e produtividade.",
    price: 25000,
    icon: "🖱️"
  },
  {
    id: 5,
    name: "Tablet Air",
    category: "Telemóveis",
    description: "Ideal para estudar, desenhar e trabalhar.",
    price: 180000,
    icon: "📲"
  },
  {
    id: 6,
    name: "Gaming Laptop",
    category: "Computadores",
    description: "Potência para jogos e tarefas exigentes.",
    price: 650000,
    icon: "🎮"
  }
];

// Elementos HTML
const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search");
const categoryFilter = document.getElementById("category-filter");

const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const summaryCount = document.getElementById("summary-count");
const cartTotal = document.getElementById("cart-total");

const clearCartButton = document.getElementById("clear-cart");
const checkoutButton = document.getElementById("checkout-btn");

// Carregar carrinho
let cart = [];

try {
  const savedCart = JSON.parse(
    localStorage.getItem("techstore_cart")
  );

  if (Array.isArray(savedCart)) {
    cart = savedCart.filter(item =>
      products.some(product => product.id === item.id) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );
  }
} catch (error) {
  cart = [];
}

// Formatar preços em Kwanzas
function formatPrice(value) {
  return new Intl.NumberFormat("pt-PT", {
    maximumFractionDigits: 0
  }).format(value) + " Kz";
}

// Guardar carrinho
function saveCart() {
  localStorage.setItem(
    "techstore_cart",
    JSON.stringify(cart)
  );
}

// Mostrar produtos
function renderProducts() {
  const search = searchInput.value.toLowerCase().trim();
  const category = categoryFilter.value;

  const filteredProducts = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search);

    const matchesCategory =
      category === "all" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  productGrid.replaceChildren();

  if (filteredProducts.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Nenhum produto encontrado.";
    productGrid.appendChild(empty);
    return;
  }

  filteredProducts.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const visual = document.createElement("div");
    visual.className = "product-visual";
    visual.textContent = product.icon;

    const info = document.createElement("div");
    info.className = "product-info";

    const categoryText = document.createElement("span");
    categoryText.className = "product-category";
    categoryText.textContent = product.category;

    const name = document.createElement("h3");
    name.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = product.description;

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const button = document.createElement("button");
    button.className = "add-btn";
    button.textContent = "Adicionar +";
    button.type = "button";

    button.addEventListener("click", () => {
      addToCart(product.id);
    });

    bottom.append(price, button);
    info.append(categoryText, name, description, bottom);
    card.append(visual, info);

    productGrid.appendChild(card);
  });
}

// Adicionar produto
function addToCart(id) {
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      id: id,
      quantity: 1
    });
  }

  updateCart();
}

// Alterar quantidade
function changeQuantity(id, amount) {
  const item = cart.find(item => item.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(item => item.id !== id);
  }

  updateCart();
}

// Remover produto
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

// Mostrar carrinho
function renderCart() {
  cartItems.replaceChildren();

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "O teu carrinho está vazio.";
    cartItems.appendChild(empty);
    return;
  }

  cart.forEach(item => {
    const product = products.find(
      product => product.id === item.id
    );

    if (!product) return;

    const row = document.createElement("div");
    row.className = "cart-item";

    const productInfo = document.createElement("div");
    productInfo.className = "cart-product";

    const emoji = document.createElement("span");
    emoji.className = "cart-emoji";
    emoji.textContent = product.icon;

    const details = document.createElement("div");

    const name = document.createElement("h4");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent =
      formatPrice(product.price * item.quantity);

    details.append(name, price);
    productInfo.append(emoji, details);

    const controls = document.createElement("div");
    controls.className = "quantity-controls";

    const decrease = document.createElement("button");
    decrease.textContent = "−";
    decrease.type = "button";
    decrease.setAttribute("aria-label", "Diminuir quantidade");
    decrease.addEventListener("click", () => {
      changeQuantity(item.id, -1);
    });

    const quantity = document.createElement("span");
    quantity.textContent = item.quantity;

    const increase = document.createElement("button");
    increase.textContent = "+";
    increase.type = "button";
    increase.setAttribute("aria-label", "Aumentar quantidade");
    increase.addEventListener("click", () => {
      changeQuantity(item.id, 1);
    });

    const remove = document.createElement("button");
    remove.textContent = "✕";
    remove.className = "remove-btn";
    remove.type = "button";
    remove.setAttribute("aria-label", "Remover produto");
    remove.addEventListener("click", () => {
      removeFromCart(item.id);
    });

    controls.append(decrease, quantity, increase, remove);
    row.append(productInfo, controls);

    cartItems.appendChild(row);
  });
}

// Atualizar totais
function updateCart() {
  let total = 0;
  let quantity = 0;

  cart.forEach(item => {
    const product = products.find(
      product => product.id === item.id
    );

    if (product) {
      total += product.price * item.quantity;
      quantity += item.quantity;
    }
  });

  cartCount.textContent = quantity;
  summaryCount.textContent = quantity;
  cartTotal.textContent = formatPrice(total);

  saveCart();
  renderCart();
}

// Limpar carrinho
clearCartButton.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("O carrinho já está vazio.");
    return;
  }

  if (confirm("Queres limpar todo o carrinho?")) {
    cart = [];
    updateCart();
  }
});

// Finalizar demonstração
checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Adiciona produtos ao carrinho primeiro.");
    return;
  }

  alert(
    "Compra de demonstração concluída!\n\n" +
    "Total: " + cartTotal.textContent +
    "\n\nEsta loja ainda não processa pagamentos reais."
  );
});

// Pesquisa e categorias
searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);

// Iniciar loja
renderProducts();
updateCart();
