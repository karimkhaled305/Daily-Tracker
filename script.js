
// ===================================
// 1. HABITS CONFIGURATION
// ===================================


const habits = [
    { id: "prayers", name: "Pray all prayers", points: 10 },
    { id: "fajr", name: "Pray Fajr in the mosque", points: 25 },
    { id: "Sadka", name: "adaa sadka to meskin", points: 25 },
    { id: "quraan", name: "Read Quraan", points: 20 },
    { id: "baqra", name: "Save a new Ayah in Baqra", points: 15 },
    { id: "padel", name: "Padel Session Training", points: 20 },
    { id: "gym", name: "Gym Training", points: 20 },
    { id: "homeworkout", name: "Home Workout", points: 15 },
    { id: "work", name: "Work more than 3 hours", points: 15 },
    { id: "housework", name: "Help in houseworking", points: 15 },
    { id: "qyam", name: "Qyam Lyl", points: 30 },
    { id: "tournament", name: "Win a tournament title", points: 30 },
    { id: "family", name: "Go for fun with family", points: 20 },
    { id: "lunch", name: "Cook my next workday lunch", points: 20 }
];

const MAX_POINTS = habits.reduce(
    (sum, habit) => sum + habit.points, 0
);


// ===================================
// 2. LOCAL STORAGE
// ===================================

const STORAGE_KEY = "myLifeTrackerData";

let history = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "{}"
);

let selectedDate = getToday();
let currentPeriod = "day";

function getToday() {
    return formatDate(new Date());
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(history)
    );
}

function isCompleted(date, habitId) {
    return history[date]?.[habitId] === true;
}

// ===================================
// 3. CALCULATIONS
// ===================================

function calculatePoints(date) {
    return habits.reduce((total, habit) => {
        return total + (
            isCompleted(date, habit.id)
                ? habit.points
                : 0
        );
    }, 0);
}

function calculateScore(date) {
    return Math.round(
        calculatePoints(date) / MAX_POINTS * 100
    );
}

function getRating(score) {
    if (score >= 85) return "Excellent day! 🌟";
    if (score >= 70) return "Very good work! 💪";
    if (score >= 50) return "Good effort! 👍";
    if (score >= 30) return "Keep improving!";
    return "Every day is a new chance!";
}

// ===================================
// 4. DISPLAY HABITS
// ===================================

function renderHabits() {
    const list = document.getElementById("habitList");

    list.innerHTML = "";

    habits.forEach(habit => {

        const checked = isCompleted(
            selectedDate,
            habit.id
        );

        const item = document.createElement("label");
        item.className = "habit";

        if (checked) {
            item.classList.add("completed");
        }

        const left = document.createElement("div");
        left.className = "habit-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = checked;

        checkbox.addEventListener("change", () => {

            if (!history[selectedDate]) {
                history[selectedDate] = {};
            }

            history[selectedDate][habit.id] =
                checkbox.checked;

            saveData();
            renderAll();
        });

        const name = document.createElement("span");
        name.className = "habit-name";
        name.textContent = habit.name;

        const points = document.createElement("span");
        points.className = "points";
        points.textContent = `+${habit.points} pts`;

        left.appendChild(checkbox);
        left.appendChild(name);

        item.appendChild(left);
        item.appendChild(points);

        list.appendChild(item);
    });
}

// ===================================
// 5. DAILY STATISTICS
// ===================================

function renderDailyStats() {

    const points = calculatePoints(selectedDate);

    const completed = habits.filter(habit =>
        isCompleted(selectedDate, habit.id)
    ).length;

    const score = calculateScore(selectedDate);

    document.getElementById("totalPoints").textContent =
        `${points} pts`;

    document.getElementById("completedCount").textContent =
        `${completed} / ${habits.length}`;

    document.getElementById("dailyScore").textContent =
        `${score}%`;

    document.getElementById("circleScore").textContent =
        `${score}%`;

    document.getElementById("ratingMessage").textContent =
        getRating(score);

    document.getElementById("progressBar").style.width =
        `${score}%`;

    document.getElementById("maxPoints").textContent =
        `${MAX_POINTS} pts possible`;
}

// ===================================
// 6. WEEK AND MONTH CALCULATIONS
// ===================================

function getWeekDates(dateString) {

    const date = new Date(dateString + "T12:00:00");

    const day = date.getDay();
    const diff = day === 0 ? -6 : 1 - day;

    date.setDate(date.getDate() + diff);

    const dates = [];

    for (let i = 0; i < 7; i++) {

        const current = new Date(date);

        current.setDate(date.getDate() + i);

        dates.push(formatDate(current));
    }

    return dates;
}

function getMonthDates(dateString) {

    const date = new Date(dateString + "T12:00:00");

    const year = date.getFullYear();
    const month = date.getMonth();

    const totalDays = new Date(
        year, month + 1, 0
    ).getDate();

    const dates = [];

    for (let i = 1; i <= totalDays; i++) {

        dates.push(
            formatDate(new Date(year, month, i))
        );
    }

    return dates;
}

function hasData(date) {

    return habits.some(habit =>
        isCompleted(date, habit.id)
    );
}

// ===================================
// 7. PERFORMANCE HISTORY
// ===================================

function renderPeriodStats() {

    const container = document.getElementById("periodStats");

    const dates = currentPeriod === "day"
        ? [selectedDate]
        : currentPeriod === "week"
            ? getWeekDates(selectedDate)
            : getMonthDates(selectedDate);

    const recordedDates = dates.filter(hasData);

    const totalPoints = recordedDates.reduce(
        (sum, date) => sum + calculatePoints(date), 0
    );

    const average = recordedDates.length
        ? Math.round(
            recordedDates.reduce(
                (sum, date) => sum + calculateScore(date), 0
            ) / recordedDates.length
        )
        : 0;

    const bestScore = recordedDates.length
        ? Math.max(...recordedDates.map(calculateScore))
        : 0;

    container.innerHTML = `
        <div class="history-row">
            <span>Recorded days</span>
            <strong>${recordedDates.length} / ${dates.length}</strong>
        </div>

        <div class="history-row">
            <span>Total points</span>
            <strong>${totalPoints} pts</strong>
        </div>

        <div class="history-row">
            <span>Average daily score</span>
            <strong>${average}%</strong>
        </div>

        <div class="history-row">
            <span>Best daily score</span>
            <strong>${bestScore}%</strong>
        </div>
    `;
}

// ===================================
// 8. RECENT HISTORY
// ===================================

function renderHistory() {

    const container = document.getElementById("historyList");

    const dates = Object.keys(history)
        .filter(hasData)
        .sort((a, b) => b.localeCompare(a));

    container.innerHTML = "";

    if (!dates.length) {

        container.innerHTML =
            '<div class="empty">No history yet. Start tracking your habits!</div>';

        return;
    }

    dates.slice(0, 15).forEach(date => {

        const row = document.createElement("div");
        row.className = "history-row";

        const dateText = document.createElement("span");
        dateText.textContent = date;

        const scoreText = document.createElement("span");

        scoreText.textContent =
            `${calculatePoints(date)} pts · ${calculateScore(date)}%`;

        row.appendChild(dateText);
        row.appendChild(scoreText);

        row.style.cursor = "pointer";

        row.addEventListener("click", () => {

            selectedDate = date;

            document.getElementById("selectedDate").value =
                date;

            renderAll();

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });

        container.appendChild(row);
    });
}

// ===================================
// 9. PERIOD BUTTONS
// ===================================

document.querySelectorAll(".tab").forEach(tab => {

    tab.addEventListener("click", () => {

        document.querySelectorAll(".tab").forEach(t => {
            t.classList.remove("active");
        });

        tab.classList.add("active");

        currentPeriod = tab.dataset.period;

        renderPeriodStats();
    });
});

// ===================================
// 10. DATE SELECTOR
// ===================================

const dateInput = document.getElementById("selectedDate");

dateInput.value = selectedDate;
dateInput.max = getToday();

dateInput.addEventListener("change", () => {

    if (dateInput.value > getToday()) {
        dateInput.value = selectedDate;
        return;
    }

    if (!dateInput.value) return;

    selectedDate = dateInput.value;

    renderAll();
});

// ===================================
// 11. MAIN FUNCTION
// ===================================

function renderAll() {

    renderHabits();

    renderDailyStats();

    renderPeriodStats();

    renderHistory();
}

// START WEBSITE

renderAll();
