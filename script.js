
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
// Dashboard elements
const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const completedCount = document.getElementById("completedCount");
const totalCount = document.getElementById("totalCount");

const progressPercentage = document.getElementById("progressPercentage");
const progressBar = document.getElementById("progressBar");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const toastContainer = document.getElementById("toastContainer");
const emptyTitle = document.getElementById("emptyTitle");
const emptyMessage = document.getElementById("emptyMessage");
// Display a toast notification
function showToast(message) {
    const toast = document.createElement("div");

    toast.className = "toast";
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(function () {
        toast.classList.add("hide");

        setTimeout(function () {
            toast.remove();
        }, 300);

    }, 2500);
}
// ==========================================
// 2. LOAD SAVED TASKS
// ==========================================

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];


// ==========================================
// 3. SAVE TASKS
// ==========================================

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}
// Update dashboard statistics
function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    // Calculate progress percentage
    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // Update statistics
    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;

    // Update progress section
    completedCount.textContent = completed;
    totalCount.textContent = total;

    progressPercentage.textContent = percentage + "%";
    progressBar.style.width = percentage + "%";
}
// Current selected filter
let currentFilter = "all";

// Filter navigation and buttons
const filterButtons = document.querySelectorAll(
    ".nav-link, .filter-btn"
);

// Handle filter clicks
filterButtons.forEach(function (button) {

    button.addEventListener("click", function (event) {

        event.preventDefault();

        currentFilter = button.dataset.filter;

        // Update active button appearance
        filterButtons.forEach(function (item) {
            item.classList.toggle(
                "active",
                item.dataset.filter === currentFilter
            );
        });

        displayTasks();
    });

});
// Search tasks by title
searchInput.addEventListener("input", function () {
    displayTasks();
});
// Sort tasks when selection changes
sortSelect.addEventListener("change", function () {
    displayTasks();
});
// ==========================================
// 4. ADD A NEW TASK
// ==========================================

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskName = taskInput.value.trim();

    // Prevent empty task names
    if (taskName === "") {
        taskInput.focus();
        return;
    }

    // Create a new task
    const newTask = {
        id: Date.now(),
        title: taskName,
        priority: taskPriority.value,
        dueDate: taskDate.value,
        dueTime: taskTime.value,
        completed: false
    };

    // Add task to array
    tasks.push(newTask);

    // Save and display
    saveTasks();
    displayTasks();
    showToast("Task added successfully!");

    // Clear form
    taskForm.reset();
    taskInput.focus();
});


// ==========================================
// 5. DISPLAY ALL TASKS
// ==========================================

function displayTasks() {

    // Clear previous task elements
    taskList.innerHTML = "";
    // Update dashboard statistics
updateStats();

// Filter tasks based on selection
let filteredTasks = tasks;

if (currentFilter === "active") {
    filteredTasks = tasks.filter(function (task) {
        return !task.completed;
    });
}

else if (currentFilter === "completed") {
    filteredTasks = tasks.filter(function (task) {
        return task.completed;
    });
}
// Search tasks
const searchText = searchInput.value.toLowerCase().trim();

filteredTasks = filteredTasks.filter(function (task) {
    return task.title.toLowerCase().includes(searchText);
});
// Sort tasks
const sortValue = sortSelect.value;

if (sortValue === "newest") {
    filteredTasks.sort(function (a, b) {
        return b.id - a.id;
    });
}

else if (sortValue === "priority") {
    const priorityOrder = {
        High: 1,
        Medium: 2,
        Low: 3
    };

    filteredTasks.sort(function (a, b) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}

else if (sortValue === "date") {
    filteredTasks.sort(function (a, b) {
        const dateA = a.dueDate
            ? new Date(a.dueDate + "T" + (a.dueTime || "23:59"))
            : new Date("9999-12-31");

        const dateB = b.dueDate
            ? new Date(b.dueDate + "T" + (b.dueTime || "23:59"))
            : new Date("9999-12-31");

        return dateA - dateB;
    });
}

if (filteredTasks.length === 0) {

    emptyState.classList.remove("hidden");

    if (searchInput.value.trim() !== "") {
        emptyTitle.textContent = "No matching tasks.";
        emptyMessage.textContent =
            "Try a different search term.";
    }

    else if (currentFilter === "active") {
        emptyTitle.textContent = "You're all caught up!";
        emptyMessage.textContent =
            "There are no pending tasks right now.";
    }

    else if (currentFilter === "completed") {
        emptyTitle.textContent = "Nothing completed yet.";
        emptyMessage.textContent =
            "Your completed tasks will appear here.";
    }

    else {
        emptyTitle.textContent = "Nothing on your list just yet.";
        emptyMessage.textContent =
            "Add your first task and give yourself a place to start.";
    }

    return;
}

    emptyState.classList.add("hidden");

    // Display each task
    filteredTasks.forEach(function (task) {

        const taskElement = document.createElement("div");

        // Add completed class when task is completed
        taskElement.className = task.completed
            ? "task-item completed"
            : "task-item";
        // Check whether the task is overdue
const dueDateTime = task.dueDate
    ? new Date(task.dueDate + "T" + (task.dueTime || "23:59"))
    : null;

const isOverdue = dueDateTime &&
    dueDateTime < new Date() &&
    !task.completed;

if (isOverdue) {
    taskElement.classList.add("overdue");
}

        // Create task card
        taskElement.innerHTML = `
            <button type="button" class="task-checkbox"
                aria-label="${task.completed ? "Mark as active" : "Mark as completed"}">
                ${task.completed ? "✓" : ""}
            </button>

            <div class="task-details">

                <h3 class="task-title">
                    ${escapeHTML(task.title)}
                </h3>

                <div class="task-meta">

                    <span class="priority ${escapeHTML(task.priority.toLowerCase())}">
                        ${escapeHTML(task.priority)}
                    </span>

                    ${task.dueDate
                        ? `<span>Due: ${escapeHTML(task.dueDate)}</span>`
                        : ""}

                    ${task.dueTime
                        ? `<span>At: ${escapeHTML(task.dueTime)}</span>`
                        : ""}
                    ${isOverdue ? '<span class="overdue-label">Overdue</span>' : ""}

                </div>
            </div>

            <div class="task-actions">

    <button type="button" class="edit-btn"
        aria-label="Edit task">
        Edit
    </button>

    <button type="button" class="delete-btn"
        aria-label="Delete task">
        Delete
    </button>

</div>
        `;


        // ==================================
        // 6. COMPLETE OR UNCOMPLETE TASK
        // ==================================

        const checkbox = taskElement.querySelector(".task-checkbox");

        checkbox.addEventListener("click", function () {

            task.completed = !task.completed;

            saveTasks();
            displayTasks();
            showToast(task.completed ? "Task completed!" : "Task marked as active.");

        });


        // ==================================
        // 7. DELETE TASK
        // ==================================

        const deleteButton = taskElement.querySelector(".delete-btn");

        deleteButton.addEventListener("click", function () {

            const confirmDelete = confirm(
                "Are you sure you want to delete this task?"
            );

            if (confirmDelete) {

                tasks = tasks.filter(function (item) {
                    return item.id !== task.id;
                });

                saveTasks();
                displayTasks();
                showToast("Task deleted successfully!");

            }

        });
// Edit task
const editButton = taskElement.querySelector(".edit-btn");

editButton.addEventListener("click", function () {

    // Create an editing form
    taskElement.innerHTML = `
        <div class="edit-form">

            <input
                type="text"
                class="edit-title"
                value="${escapeHTML(task.title)}"
                placeholder="Task name"
            >

            <select class="edit-priority">
                <option value="Low" ${task.priority === "Low" ? "selected" : ""}>Low</option>
                <option value="Medium" ${task.priority === "Medium" ? "selected" : ""}>Medium</option>
                <option value="High" ${task.priority === "High" ? "selected" : ""}>High</option>
            </select>

            <input
                type="date"
                class="edit-date"
                value="${escapeHTML(task.dueDate || "")}"
            >

            <input
                type="time"
                class="edit-time"
                value="${escapeHTML(task.dueTime || "")}"
            >

            <div class="edit-actions">
                <button type="button" class="save-edit-btn">Save</button>
                <button type="button" class="cancel-edit-btn">Cancel</button>
            </div>

        </div>
    `;

    const titleInput = taskElement.querySelector(".edit-title");
    const priorityInput = taskElement.querySelector(".edit-priority");
    const dateInput = taskElement.querySelector(".edit-date");
    const timeInput = taskElement.querySelector(".edit-time");

    // Save edited task
    taskElement.querySelector(".save-edit-btn").addEventListener("click", function () {

        const updatedTitle = titleInput.value.trim();

        if (updatedTitle === "") {
            alert("Task name cannot be empty!");
            titleInput.focus();
            return;
        }

        task.title = updatedTitle;
        task.priority = priorityInput.value;
        task.dueDate = dateInput.value;
        task.dueTime = timeInput.value;

        saveTasks();
        displayTasks();
        showToast("Task updated successfully!");
    });

    // Cancel editing
    taskElement.querySelector(".cancel-edit-btn").addEventListener("click", function () {
        displayTasks();
    });

    titleInput.focus();
});

        // Add task to the page
        taskList.appendChild(taskElement);

    });

}

// Clear all completed tasks
clearCompletedBtn.addEventListener("click", function () {
    const completedTasksExist = tasks.some(function (task) {
        return task.completed;
    });

    if (!completedTasksExist) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmClear = confirm("Are you sure you want to clear all completed tasks?");

    if (confirmClear) {
        tasks = tasks.filter(function (task) {
            return !task.completed;
        });

        saveTasks();
        displayTasks();
        showToast("Completed tasks cleared!");
    }
});
// ==========================================
// 8. SAFELY DISPLAY USER-ENTERED TEXT
// ==========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}


// ==========================================
// 9. DISPLAY SAVED TASKS ON PAGE LOAD
// ==========================================

displayTasks();
