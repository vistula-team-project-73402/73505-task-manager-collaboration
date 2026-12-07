
let SUPABASE_URL = "";
let SUPABASE_KEY = "";
let editingTaskId = null;
let allTasks = [];
let categories = [];

const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskDescription = document.getElementById("task-description");
const taskCategory = document.getElementById("task-category");
const taskList = document.getElementById("task-list");
const taskSubmit = document.getElementById("task-submit");
const statusMessage = document.getElementById("status-message");
const formHeading = document.getElementById("form-heading");
const categoryFilter = document.getElementById("category-filter");
const statusFilter = document.getElementById("status-filter");
const addCategoryButton = document.getElementById("add-category");

function showMessage(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.style.color = isError ? "#d93636" : "#16834e";
}

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/${endpoint}`,
        {
            ...options,
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json",
                ...options.headers
            }
        }
    );

    if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Supabase request failed");
    }

    if (response.status === 204) return null;

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

async function initializeApp() {
    try {
        const response = await fetch("./config.json");

        if (!response.ok) {
            throw new Error("Could not load config.json");
        }

        const config = await response.json();

        SUPABASE_URL = config.supabaseUrl.replace(/\/+$/, "");
        SUPABASE_KEY = config.supabasePublishableKey;

        if (!SUPABASE_URL || !SUPABASE_KEY) {
            throw new Error("Invalid Supabase configuration");
        }

        await loadCategories();
        await loadTasks();

    } catch (error) {
        console.error(error);
        showMessage("Connection error: " + error.message, true);
    }
}

async function loadCategories() {
    categories = await apiRequest("categories?select=*&order=id.asc");

    taskCategory.replaceChildren();
    categoryFilter.replaceChildren();

    const taskPlaceholder = document.createElement("option");
    taskPlaceholder.value = "";
    taskPlaceholder.textContent = "Select a category";
    taskPlaceholder.disabled = true;
    taskPlaceholder.selected = true;
    taskCategory.appendChild(taskPlaceholder);

    const filterAll = document.createElement("option");
    filterAll.value = "all";
    filterAll.textContent = "All categories";
    categoryFilter.appendChild(filterAll);

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category.id;
        option.textContent = category.name;
        taskCategory.appendChild(option);

        const filterOption = document.createElement("option");
        filterOption.value = category.id;
        filterOption.textContent = category.name;
        categoryFilter.appendChild(filterOption);
    });
}

async function loadTasks() {
    try {
        showMessage("Loading tasks...");

        allTasks = await apiRequest(
            "tasks?select=*,categories(name)&order=id.desc"
        );

        applyFilters();

    } catch (error) {
        console.error(error);
        showMessage("Could not load tasks: " + error.message, true);
    }
}

function applyFilters() {
    let filteredTasks = [...allTasks];

    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    if (selectedCategory && selectedCategory !== "all") {
        filteredTasks = filteredTasks.filter(
            task => String(task.category_id) === selectedCategory
        );
    }

    if (selectedStatus === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    } else if (selectedStatus === "incomplete") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    }

    displayTasks(filteredTasks);

    showMessage(`${filteredTasks.length} task(s) displayed.`);
}

function displayTasks(tasks) {
    taskList.replaceChildren();

    if (tasks.length === 0) {
        taskList.textContent = "No tasks found.";
        return;
    }

    tasks.forEach(task => {
        const item = document.createElement("article");
        item.className = "task-item" + (task.completed ? " completed" : "");
        item.dataset.id = task.id;

        const title = document.createElement("h3");
        title.className = "task-title";
        title.textContent = task.title;

        const description = document.createElement("p");
        description.className = "task-description";
        description.textContent = task.description || "No description";

        const category = document.createElement("p");
        category.className = "task-category";
        category.textContent = "Category: " +
            (task.categories?.name || "Unknown");

        const status = document.createElement("span");
        status.className = "task-status";
        status.textContent = task.completed ? "Completed" : "Incomplete";

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-task";
        editButton.textContent = "Edit";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-task";
        deleteButton.textContent = "Delete";

        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.className = "toggle-task";
        toggleButton.textContent = task.completed
            ? "Mark Incomplete"
            : "Mark Complete";

        actions.append(editButton, deleteButton, toggleButton);
        item.append(title, description, category, status, actions);
        taskList.appendChild(item);
    });
}

taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const categoryId = taskCategory.value;

    if (!title || !categoryId) {
        showMessage("Please enter a title and select a category.", true);
        return;
    }

    try {
        taskSubmit.disabled = true;

        const taskData = {
            title,
            description,
            category_id: Number(categoryId)
        };

        if (editingTaskId !== null) {
            await apiRequest(`tasks?id=eq.${editingTaskId}`, {
                method: "PATCH",
                headers: { Prefer: "return=representation" },
                body: JSON.stringify(taskData)
            });

            showMessage("Task updated successfully!");
        } else {
            taskData.completed = false;

            await apiRequest("tasks", {
                method: "POST",
                headers: { Prefer: "return=representation" },
                body: JSON.stringify(taskData)
            });

            showMessage("Task added successfully!");
        }

        resetForm();
        await loadTasks();

    } catch (error) {
        console.error(error);
        showMessage("Could not save task: " + error.message, true);
    } finally {
        taskSubmit.disabled = false;
    }
});

function editTask(taskItem) {
    const task = allTasks.find(
        item => String(item.id) === taskItem.dataset.id
    );

    if (!task) return;

    editingTaskId = task.id;
    taskTitle.value = task.title;
    taskDescription.value = task.description || "";
    taskCategory.value = String(task.category_id);

    formHeading.textContent = "Edit Task";
    taskSubmit.textContent = "Save Changes";

    showMessage("Editing task #" + task.id);
    taskTitle.focus();
}

async function toggleTask(taskItem) {
    const task = allTasks.find(
        item => String(item.id) === taskItem.dataset.id
    );

    if (!task) return;

    try {
        await apiRequest(`tasks?id=eq.${task.id}`, {
            method: "PATCH",
            body: JSON.stringify({
                completed: !task.completed
            })
        });

        await loadTasks();
        showMessage("Task status updated!");

    } catch (error) {
        console.error(error);
        showMessage("Could not update task: " + error.message, true);
    }
}

async function deleteTask(taskItem) {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    try {
        await apiRequest(`tasks?id=eq.${taskItem.dataset.id}`, {
            method: "DELETE"
        });

        await loadTasks();
        showMessage("Task deleted successfully!");

    } catch (error) {
        console.error(error);
        showMessage("Could not delete task: " + error.message, true);
    }
}

taskList.addEventListener("click", function(event) {
    const button = event.target.closest("button");
    if (!button) return;

    const taskItem = button.closest(".task-item");
    if (!taskItem) return;

    if (button.classList.contains("edit-task")) {
        editTask(taskItem);
    } else if (button.classList.contains("delete-task")) {
        deleteTask(taskItem);
    } else if (button.classList.contains("toggle-task")) {
        toggleTask(taskItem);
    }
});

addCategoryButton.addEventListener("click", async function() {
    const name = prompt("Enter the new category name:");

    if (!name || !name.trim()) return;

    try {
        await apiRequest("categories", {
            method: "POST",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify({ name: name.trim() })
        });

        await loadCategories();
        showMessage("Category created successfully!");

    } catch (error) {
        console.error(error);
        showMessage("Could not create category: " + error.message, true);
    }
});

categoryFilter.addEventListener("change", applyFilters);
statusFilter.addEventListener("change", applyFilters);

function resetForm() {
    taskForm.reset();
    editingTaskId = null;

    formHeading.textContent = "Add New Task";
    taskSubmit.textContent = "Add Task";
}

initializeApp();
