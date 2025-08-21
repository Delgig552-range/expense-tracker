const apiUrl = "https://ljnfhcg2gf.execute-api.us-east-1.amazonaws.com/ExpenseHandlerStage/expense";

// Helper to handle fetch responses
async function handleResponse(res) {
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || res.statusText);
  }
  return res.json();
}

// Add Expense
document.getElementById("expenseForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const category = document.getElementById("category").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const date = document.getElementById("date").value;

  if (!category || isNaN(amount) || !date) {
    alert("Please fill out all fields correctly.");
    return;
  }

  const expense = { category, amount, date };

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(expense)
    });

    const data = await handleResponse(res);
    document.getElementById("response").innerText = "✅ " + JSON.stringify(data);
    fetchExpenses();
  } catch (err) {
    console.error(err);
    document.getElementById("response").innerText = "❌ Error: " + err.message;
  }
});

// Fetch Expenses
async function fetchExpenses() {
  document.getElementById("expenseList").innerHTML = "Loading...";
  try {
    const res = await fetch(apiUrl, {
      method: "GET",
      headers: { "Content-Type": "application/json" }
    });

    const data = await handleResponse(res);

    if (!Array.isArray(data) || data.length === 0) {
      document.getElementById("expenseList").innerHTML = "No expenses found.";
      return;
    }

    const container = document.getElementById("expenseList");
    container.innerHTML = "";
    data.forEach(expense => {
      const div = document.createElement("div");
      div.className = "expense-item";
      div.innerHTML = `
        <strong>${expense.category}</strong> - $${expense.amount} - ${expense.date} <br>
        <button onclick="updateExpense('${expense.expense_id}')">Update</button>
        <button onclick="deleteExpense('${expense.expense_id}')">Delete</button>
      `;
      container.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    document.getElementById("expenseList").innerText = "❌ Error: " + err.message;
  }
}

// Update Expense
async function updateExpense(expense_id) {
  const newAmount = prompt("Enter new amount:");
  const newCategory = prompt("Enter new category:");
  const newDate = prompt("Enter new date (YYYY-MM-DD):");

  if (!newAmount || !newCategory || !newDate) return;

  const payload = {
    expense_id,
    amount: parseFloat(newAmount),
    category: newCategory.trim(),
    date: newDate
  };

  try {
    const res = await fetch(apiUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await handleResponse(res);
    document.getElementById("response").innerText = "✏️ " + JSON.stringify(data);
    fetchExpenses();
  } catch (err) {
    console.error(err);
    document.getElementById("response").innerText = "❌ Error: " + err.message;
  }
}

// Delete Expense
async function deleteExpense(expense_id) {
  if (!confirm("Are you sure you want to delete this expense?")) return;

  try {
    const res = await fetch(`${apiUrl}?expense_id=${expense_id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" }
    });

    const data = await handleResponse(res);
    document.getElementById("response").innerText = "🗑️ " + JSON.stringify(data);
    fetchExpenses();
  } catch (err) {
    console.error(err);
    document.getElementById("response").innerText = "❌ Error: " + err.message;
  }
}

// Fetch expenses on page load
window.addEventListener("load", fetchExpenses);
