const STORAGE_KEY = "taskManager";

let data = JSON.parse(
    localStorage.getItem(STORAGE_KEY)
) || {
    categories: []
};

const categoryInput =
    document.getElementById("categoryInput");

const addCategoryBtn =
    document.getElementById("addCategoryBtn");

const categoriesContainer =
    document.getElementById("categories");

function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
    );
}

function addCategory() {

    const name =
        categoryInput.value.trim();

    if (!name) return;

    data.categories.push({
        id: Date.now(),
        name,
        tasks: []
    });

    categoryInput.value = "";

    saveData();
    render();
}

function addTask(categoryId) {

    const textInput =
        document.getElementById(
            `task-name-${categoryId}`
        );

    const dateInput =
        document.getElementById(
            `task-date-${categoryId}`
        );

    const text =
        textInput.value.trim();

    if (!text) return;

    const category =
        data.categories.find(
            c => c.id === categoryId
        );

    category.tasks.push({
        id: Date.now(),
        text,
        completed: false,
        dueDate:
            dateInput.value || null
    });

    textInput.value = "";
    dateInput.value = "";

    saveData();
    render();
}

function toggleTask(categoryId, taskId) {

    const category =
        data.categories.find(
            c => c.id === categoryId
        );

    const task =
        category.tasks.find(
            t => t.id === taskId
        );

    task.completed =
        !task.completed;

    saveData();
    render();
}

function editTask(categoryId, taskId) {

    const category =
        data.categories.find(
            c => c.id === categoryId
        );

    const task =
        category.tasks.find(
            t => t.id === taskId
        );

    const text =
        prompt(
            "Edit task:",
            task.text
        );

    if (text !== null) {
        task.text = text.trim();
    }

    saveData();
    render();
}

function deleteTask(categoryId, taskId) {

    const category =
        data.categories.find(
            c => c.id === categoryId
        );

    category.tasks =
        category.tasks.filter(
            t => t.id !== taskId
        );

    saveData();
    render();
}

function moveTask(
    categoryId,
    taskId,
    direction
) {

    const category =
        data.categories.find(
            c => c.id === categoryId
        );

    const index =
        category.tasks.findIndex(
            t => t.id === taskId
        );

    const newIndex =
        index + direction;

    if (
        newIndex < 0 ||
        newIndex >= category.tasks.length
    ) {
        return;
    }

    [
        category.tasks[index],
        category.tasks[newIndex]
    ] = [
        category.tasks[newIndex],
        category.tasks[index]
    ];

    saveData();
    render();
}

function moveTaskToCategory(
    taskId,
    fromCategoryId,
    toCategoryId
) {

    if (
        fromCategoryId ===
        toCategoryId
    ) {
        return;
    }

    const from =
        data.categories.find(
            c =>
                c.id ===
                fromCategoryId
        );

    const to =
        data.categories.find(
            c =>
                c.id ===
                toCategoryId
        );

    const index =
        from.tasks.findIndex(
            t => t.id === taskId
        );

    const [task] =
        from.tasks.splice(
            index,
            1
        );

    to.tasks.push(task);

    saveData();
    render();
}

function getDueClass(
    dueDate,
    completed
) {

    if (
        !dueDate ||
        completed
    ) {
        return "";
    }

    const today =
        new Date();

    today.setHours(
        0,
        0,
        0,
        0
    );

    const due =
        new Date(dueDate);

    const diff =
        Math.ceil(
            (due - today) /
            86400000
        );

    if (diff < 0)
        return "overdue";

    if (diff <= 2)
        return "urgent";

    if (diff <= 7)
        return "upcoming";

    return "future";
}

function render() {

    categoriesContainer.innerHTML =
        "";

    data.categories.forEach(
        category => {

            const div =
                document.createElement(
                    "div"
                );

            div.className =
                "category";

            div.innerHTML = `
                <h3>${category.name}</h3>

                <div class="task-form">

                    <input
                        type="text"
                        id="task-name-${category.id}"
                        placeholder="Task name"
                    >

                    <input
                        type="date"
                        id="task-date-${category.id}"
                    >

                    <button
                        onclick="addTask(${category.id})"
                    >
                        Add Task
                    </button>

                </div>

                <div
                    id="tasks-${category.id}"
                ></div>
            `;

            categoriesContainer.appendChild(
                div
            );

            const taskContainer =
                div.querySelector(
                    `#tasks-${category.id}`
                );

            category.tasks.forEach(
                task => {

                    const taskDiv =
                        document.createElement(
                            "div"
                        );

                    taskDiv.className =
                        "task";

                    const dueClass =
                        getDueClass(
                            task.dueDate,
                            task.completed
                        );

                    const options =
                        data.categories
                            .map(
                                c => `
                                <option
                                    value="${c.id}"
                                    ${
                                        c.id === category.id
                                        ? "selected"
                                        : ""
                                    }
                                >
                                    ${c.name}
                                </option>
                            `
                            )
                            .join("");

                    taskDiv.innerHTML = `
                        <input
                            type="checkbox"
                            ${
                                task.completed
                                ? "checked"
                                : ""
                            }
                            onchange="
                                toggleTask(
                                    ${category.id},
                                    ${task.id}
                                )
                            "
                        >

                        <span
                            class="task-text ${
                                task.completed
                                ? "completed"
                                : ""
                            }"
                        >
                            ${task.text}
                        </span>

                        <span
                            class="due-date ${dueClass}"
                        >
                            ${
                                task.dueDate
                                ? new Date(
                                    task.dueDate
                                  ).toLocaleDateString()
                                : "No Due Date"
                            }
                        </span>

                        <button onclick="
                            editTask(
                                ${category.id},
                                ${task.id}
                            )
                        ">
                            Edit
                        </button>

                        <button onclick="
                            deleteTask(
                                ${category.id},
                                ${task.id}
                            )
                        ">
                            Delete
                        </button>

                        <button onclick="
                            moveTask(
                                ${category.id},
                                ${task.id},
                                -1
                            )
                        ">
                            ↑
                        </button>

                        <button onclick="
                            moveTask(
                                ${category.id},
                                ${task.id},
                                1
                            )
                        ">
                            ↓
                        </button>

                        <select onchange="
                            moveTaskToCategory(
                                ${task.id},
                                ${category.id},
                                Number(this.value)
                            )
                        ">
                            ${options}
                        </select>
                    `;

                    taskContainer.appendChild(
                        taskDiv
                    );
                }
            );
        }
    );
}

addCategoryBtn.addEventListener(
    "click",
    addCategory
);

render();