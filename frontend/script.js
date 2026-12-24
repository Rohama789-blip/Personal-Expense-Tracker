import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {
    getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

const auth = getAuth(initializeApp({
    apiKey: "AIzaSyBVB_Nm3-V1KMVGZAT9KaqRXcvm-TD1l4A",
    authDomain: "personal-expense-tracker-ec34c.firebaseapp.com",
    projectId: "personal-expense-tracker-ec34c",
    appId: "1:596044032768:web:d48212a9f71bf555fee1e5"
}));

async function authFetch(url, options = {}) {
    if (!auth.currentUser) throw new Error("Not signed in");
    const token = await auth.currentUser.getIdToken();
    return fetch(url, {
        ...options,
        headers: { ...options.headers, Authorization: `Bearer ${token}` }
    });
}

const form = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");
const totalCount = document.getElementById("total-count");
const totalAmount = document.getElementById("total-amount");
const message = document.getElementById("message");

let expenses = [];

document.getElementById("date").value =
    new Date().toLocaleDateString("en-CA");

function formatAmount(amount) {
    return "Rs " + Number(amount).toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function renderExpenses() {
    expenseList.replaceChildren();
    totalCount.textContent = expenses.length;

    const total = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount), 0
    );

    totalAmount.textContent = formatAmount(total);

    if (expenses.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.textContent = "No expenses added yet.";
        cell.style.textAlign = "center";
        row.appendChild(cell);
        expenseList.appendChild(row);
        return;
    }

    expenses.forEach((expense) => {
        const row = document.createElement("tr");

        [
            expense.title,
            formatAmount(expense.amount),
            expense.category,
            expense.date
        ].forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", async () => {
            try {
                const response = await authFetch(
                    `/expenses/${encodeURIComponent(expense.id)}`,
                    { method: "DELETE" }
                );

                if (!response.ok) {
                    throw new Error("Delete failed");
                }

                await loadExpenses();
                message.textContent = "Expense deleted successfully.";
            } catch (error) {
                message.textContent = "Could not delete expense.";
            }
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        expenseList.appendChild(row);
    });
}

async function loadExpenses() {
    try {
        const response = await authFetch("/expenses");

        if (!response.ok) {
            throw new Error("Could not load expenses");
        }

        expenses = await response.json();
        renderExpenses();
    } catch (error) {
        message.textContent =
            "Could not load expenses. Please try again.";
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    if (!title || !Number.isFinite(amount) ||
        amount <= 0 || !category || !date) {
        message.textContent = "Please enter valid expense details.";
        return;
    }

    try {
        const response = await authFetch("/expenses", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, amount, category, date })
        });

        if (!response.ok) {
            throw new Error("Could not save expense");
        }

        await loadExpenses();
        form.reset();

        document.getElementById("date").value =
            new Date().toLocaleDateString("en-CA");

        message.textContent = "Expense added successfully!";
    } catch (error) {
        message.textContent =
            "Could not save expense. Please try again.";
    }
});

const authButton = document.getElementById("auth-btn");

authButton.addEventListener("click", async () => {
    try {
        if (auth.currentUser) await signOut(auth);
        else await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
        message.textContent = "Sign-in failed. Please try again.";
    }
});

onAuthStateChanged(auth, (user) => {
    authButton.textContent = user ? "Sign out" : "Sign in with Google";
    document.getElementById("user-email").textContent = user ? user.email : "";
    expenses = [];
    renderExpenses();
    message.textContent = user ? "" : "Please sign in to see your expenses.";
    if (user) loadExpenses();
});
