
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

    // Show empty state when there are no tasks
    if (tasks.length === 0) {
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");

    // Display each task
    tasks.forEach(function (task) {

        const taskElement = document.createElement("div");

        // Add completed class when task is completed
        taskElement.className = task.completed
            ? "task-item completed"
            : "task-item";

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
