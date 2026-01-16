const apiBase = "";

function showMessage(text, type = "info") {
    const container = document.getElementById("messages");
    const emptyState = document.getElementById("messages-empty");
    if (emptyState) {
        emptyState.style.display = "none";
    }
    const message = document.createElement("div");
    message.className = `message ${type}`;
    message.textContent = text;
    container.prepend(message);
    setTimeout(() => {
        message.remove();
        if (container.children.length === 0 && emptyState) {
            emptyState.style.display = "block";
        }
    }, 5000);
}

async function fetchJson(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
        },
        ...options,
    });

    let data;
    try {
        data = await response.json();
    } catch (e) {
        data = null;
    }

    if (!response.ok) {
        const errorMessage = data && data.error ? data.error : "Request failed";
        throw new Error(errorMessage);
    }

    return data;
}

async function loadUsers() {
    try {
        const users = await fetchJson(`${apiBase}/users`);
        const container = document.getElementById("users-list");
        container.innerHTML = "";
        if (users.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = "No users yet";
            container.appendChild(empty);
            return;
        }
        users.forEach((user) => {
            const item = document.createElement("div");
            item.className = "user-item";
            item.innerHTML = `
                <div class="user-item-name">${user.name}</div>
                <div class="user-item-email">${user.email}</div>
                <div class="user-item-id">ID: ${user.id}</div>
            `;
            container.appendChild(item);
        });
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function loadGroupDetails(groupId) {
    if (!groupId) {
        return;
    }
    try {
        const group = await fetchJson(`${apiBase}/groups/${groupId}`);
        const container = document.getElementById("group-details");
        container.innerHTML = "";

        const header = document.createElement("div");
        header.className = "group-header";
        header.innerHTML = `
            <div class="group-header-name">${group.name}</div>
            <div class="group-header-id">Group ID: ${group.id}</div>
        `;
        container.appendChild(header);

        if (group.members && group.members.length > 0) {
            const membersSection = document.createElement("div");
            membersSection.className = "group-section";
            
            const title = document.createElement("div");
            title.className = "group-section-title";
            title.textContent = "Members";
            membersSection.appendChild(title);

            group.members.forEach((member) => {
                const item = document.createElement("div");
                item.className = "member-item";
                item.innerHTML = `
                    <div class="member-info">
                        <div class="member-name">${member.name}</div>
                        <div class="member-email">${member.email} <span class="member-id">• ID: ${member.id}</span></div>
                    </div>
                `;
                membersSection.appendChild(item);
            });
            container.appendChild(membersSection);
        }

        if (group.expenses && group.expenses.length > 0) {
            const expensesSection = document.createElement("div");
            expensesSection.className = "group-section";
            
            const title = document.createElement("div");
            title.className = "group-section-title";
            title.textContent = "Expenses";
            expensesSection.appendChild(title);

            group.expenses.forEach((expense) => {
                const item = document.createElement("div");
                item.className = "expense-item";
                item.innerHTML = `
                    <div class="expense-info">
                        <div class="expense-description">${expense.description}</div>
                        <div class="expense-meta">Paid by User ${expense.paid_by}</div>
                    </div>
                    <div class="expense-amount">$${expense.amount.toFixed(2)}</div>
                `;
                expensesSection.appendChild(item);
            });
            container.appendChild(expensesSection);
        }

        if ((!group.members || group.members.length === 0) && (!group.expenses || group.expenses.length === 0)) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = "No members or expenses yet";
            container.appendChild(empty);
        }
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function loadGroupsList(groupIdJustCreated = null) {
    try {
        const container = document.getElementById("groups-list");
        container.innerHTML = "";
        const message = document.createElement("div");
        message.className = "info-text";
        message.textContent = "Enter a Group ID below to see members and expenses.";
        container.appendChild(message);

        if (groupIdJustCreated) {
            const linkInfo = document.createElement("div");
            linkInfo.className = "info-text";
            linkInfo.style.marginTop = "12px";
            linkInfo.style.fontWeight = "500";
            linkInfo.innerHTML = `✓ Created! Group ID: <strong>${groupIdJustCreated}</strong>`;
            container.appendChild(linkInfo);
        }
    } catch (error) {
        showMessage(error.message, "error");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadUsers();
    loadGroupsList();

    const createUserForm = document.getElementById("create-user-form");
    createUserForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const name = document.getElementById("user-name").value.trim();
        const email = document.getElementById("user-email").value.trim();

        if (!name || !email) {
            showMessage("Name and email are required", "error");
            return;
        }

        try {
            const user = await fetchJson(`${apiBase}/users`, {
                method: "POST",
                body: JSON.stringify({ name, email }),
            });
            showMessage(`Created user ${user.name} (ID: ${user.id})`, "success");
            createUserForm.reset();
            loadUsers();
        } catch (error) {
            showMessage(error.message, "error");
        }
    });

    const createGroupForm = document.getElementById("create-group-form");
    createGroupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const name = document.getElementById("group-name").value.trim();

        if (!name) {
            showMessage("Group name is required", "error");
            return;
        }

        try {
            const group = await fetchJson(`${apiBase}/groups`, {
                method: "POST",
                body: JSON.stringify({ name }),
            });
            showMessage(`Created group ${group.name} (ID: ${group.id})`, "success");
            createGroupForm.reset();
            loadGroupsList(group.id);
        } catch (error) {
            showMessage(error.message, "error");
        }
    });

    const addUserToGroupForm = document.getElementById("add-user-to-group-form");
    addUserToGroupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const groupId = parseInt(document.getElementById("add-group-id").value, 10);
        const userId = parseInt(document.getElementById("add-user-id").value, 10);

        if (!groupId || !userId) {
            showMessage("Group ID and User ID are required", "error");
            return;
        }

        try {
            const group = await fetchJson(`${apiBase}/groups/${groupId}/add_user`, {
                method: "POST",
                body: JSON.stringify({ user_id: userId }),
            });
            showMessage(`Added user ${userId} to group ${groupId} (${group.name})`, "success");
            addUserToGroupForm.reset();
            loadGroupDetails(groupId);
        } catch (error) {
            showMessage(error.message, "error");
        }
    });

    const addExpenseForm = document.getElementById("add-expense-form");
    addExpenseForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const description = document.getElementById("expense-description").value.trim();
        const amount = parseFloat(document.getElementById("expense-amount").value);
        const paidBy = parseInt(document.getElementById("expense-paid-by").value, 10);
        const groupId = parseInt(document.getElementById("expense-group-id").value, 10);

        if (!description || !amount || !paidBy || !groupId) {
            showMessage("All fields are required", "error");
            return;
        }

        try {
            const expense = await fetchJson(`${apiBase}/expenses`, {
                method: "POST",
                body: JSON.stringify({
                    description,
                    amount,
                    paid_by: paidBy,
                    group_id: groupId,
                }),
            });
            showMessage(`Added expense "${expense.description}" for $${expense.amount.toFixed(2)}`, "success");
            addExpenseForm.reset();
            loadGroupDetails(groupId);
        } catch (error) {
            showMessage(error.message, "error");
        }
    });

    const getBalancesForm = document.getElementById("get-balances-form");
    getBalancesForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const groupId = parseInt(document.getElementById("balances-group-id").value, 10);

        if (!groupId) {
            showMessage("Group ID is required", "error");
            return;
        }

        try {
            const balances = await fetchJson(`${apiBase}/expenses/groups/${groupId}/balances`);
            const container = document.getElementById("balances-list");
            container.innerHTML = "";

            if (!balances.length) {
                const empty = document.createElement("div");
                empty.className = "empty-state";
                empty.textContent = "No balances yet. Add expenses to see who owes what.";
                container.appendChild(empty);
                return;
            }

            balances.forEach((balance) => {
                const item = document.createElement("div");
                item.className = "balance-item";
                
                const amount = Math.abs(balance.amount_owed);
                let amountClass = "settled";
                let amountText = "$0.00";
                
                if (balance.amount_owed > 0) {
                    amountClass = "owed";
                    amountText = `$${amount.toFixed(2)}`;
                } else if (balance.amount_owed < 0) {
                    amountClass = "owed-to";
                    amountText = `$${amount.toFixed(2)}`;
                }

                item.innerHTML = `
                    <div class="balance-info">
                        <div class="balance-name">${balance.user_name}</div>
                        <div class="balance-id">ID: ${balance.user_id}</div>
                    </div>
                    <div class="balance-amount ${amountClass}">${amountText}</div>
                `;
                container.appendChild(item);
            });
        } catch (error) {
            showMessage(error.message, "error");
        }
    });
});
