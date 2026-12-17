
/* FINTRACK - FUNCIONALIDADES */

const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const transactionList = document.getElementById("transaction-list");

// Carregar movimentos guardados
let transactions = [];

try {
  transactions = JSON.parse(
    localStorage.getItem("fintrack_transactions")
  ) || [];

  if (!Array.isArray(transactions)) {
    transactions = [];
  }
} catch (error) {
  transactions = [];
}

// Formatar valores em Kwanzas
function formatMoney(value) {
  return new Intl.NumberFormat("pt-PT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value) + " Kz";
}

// Guardar movimentos
function saveTransactions() {
  localStorage.setItem(
    "fintrack_transactions",
    JSON.stringify(transactions)
  );
}

// Atualizar dashboard
function updateDashboard() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const expense = transactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const balance = income - expense;

  balanceElement.textContent = formatMoney(balance);
  incomeElement.textContent = formatMoney(income);
  expenseElement.textContent = formatMoney(expense);
}

// Mostrar histórico
function renderTransactions() {
  transactionList.replaceChildren();

  if (transactions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent =
      "Ainda não tens movimentos registados.";

    transactionList.appendChild(empty);
    return;
  }

  const sortedTransactions = [...transactions].reverse();

  sortedTransactions.forEach(item => {
    const transaction = document.createElement("div");
    transaction.className = "transaction";

    const info = document.createElement("div");
    info.className = "transaction-info";

    const title = document.createElement("h4");
    title.textContent = item.description;

    const details = document.createElement("p");
    details.textContent =
      `${item.category} • ${item.date}`;

    info.append(title, details);

    const right = document.createElement("div");
    right.className = "transaction-right";

    const amount = document.createElement("span");
    amount.className =
      `transaction-amount ${item.type}`;

    amount.textContent =
      `${item.type === "income" ? "+" : "-"} ${formatMoney(item.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Eliminar";
    deleteButton.type = "button";
    deleteButton.setAttribute(
      "aria-label",
      `Eliminar movimento ${item.description}`
    );

    deleteButton.addEventListener("click", () => {
      deleteTransaction(item.id);
    });

    right.append(amount, deleteButton);
    transaction.append(info, right);

    transactionList.appendChild(transaction);
  });
}

// Adicionar movimento
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;

  if (!description || !Number.isFinite(amount) || amount <= 0) {
    alert("Preenche os campos com valores válidos.");
    return;
  }

  const newTransaction = {
    id: Date.now() + Math.random(),
    description: description,
    amount: amount,
    type: type,
    category: category,
    date: new Date().toLocaleDateString("pt-PT")
  };

  transactions.push(newTransaction);

  saveTransactions();
  updateDashboard();
  renderTransactions();

  form.reset();

  alert("Movimento adicionado com sucesso!");
});

// Eliminar movimento
function deleteTransaction(id) {
  const confirmDelete = confirm(
    "Tens a certeza que queres eliminar este movimento?"
  );

  if (!confirmDelete) return;

  transactions = transactions.filter(
    item => item.id !== id
  );

  saveTransactions();
  updateDashboard();
  renderTransactions();
}

// Iniciar aplicação
updateDashboard();
renderTransactions();
