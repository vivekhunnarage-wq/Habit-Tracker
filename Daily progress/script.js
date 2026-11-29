
// ==========================================
// DISCIPLINE - PERSONAL GROWTH TRACKER
// ==========================================

// HABITS
const habits = [
    "Gym",
    "Drinking Water",
    "Mission 2027",
    "Project",
    "Krish Naik"
];

// STORAGE KEYS
const HABIT_STORAGE = "disciplineHabitHistory";
const DIARY_STORAGE = "diaryEntries";

// GET HTML ELEMENTS
const currentDateElement = document.getElementById("current-date");
const habitsList = document.getElementById("habits-list");
const habitCount = document.getElementById("habit-count");
const percentageElement = document.getElementById("completion-percentage");
const progressFill = document.getElementById("progress-fill");
const ratingElement = document.getElementById("performance-rating");

const currentStreakElement = document.getElementById("current-streak");
const longestStreakElement = document.getElementById("longest-streak");

const calendarGrid = document.getElementById("calendar-grid");
const monthYearElement = document.getElementById("month-year");
const previousMonthButton = document.getElementById("prev-month");
const nextMonthButton = document.getElementById("next-month");
const selectedDayDetails = document.getElementById("selected-day-details");

// DIARY ELEMENTS
const diaryForm = document.getElementById("diary-form");
const diaryTitle = document.getElementById("diary-title");
const diaryEntry = document.getElementById("diary-entry");
const entriesList = document.getElementById("entries-list");
const saveMessage = document.getElementById("save-message");


// ==========================================
// DATE FUNCTIONS - LOCAL TIME
// ==========================================

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseDateKey(key) {
    const [year, month, day] = key.split("-").map(Number);

    return new Date(year, month - 1, day);
}

function addDays(date, amount) {
    const result = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );

    result.setDate(result.getDate() + amount);

    return result;
}

function formatDate(date) {
    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

const today = new Date();
const todayKey = getDateKey(today);

currentDateElement.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});


// ==========================================
// LOAD AND SAVE HABIT HISTORY
// ==========================================

function loadHabitHistory() {
    try {
        const saved = localStorage.getItem(HABIT_STORAGE);
        const data = saved ? JSON.parse(saved) : {};

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            return {};
        }

        return data;
    } catch (error) {
        console.error("Could not load habit history:", error);
        return {};
    }
}

let habitHistory = loadHabitHistory();

function createEmptyDay() {
    const day = {};

    habits.forEach(function(habit) {
        day[habit] = false;
    });

    return day;
}

function saveHabitHistory() {
    localStorage.setItem(
        HABIT_STORAGE,
        JSON.stringify(habitHistory)
    );
}

// Start each new day with unchecked habits.
// Existing historical records are preserved.
if (!habitHistory[todayKey]) {
    habitHistory[todayKey] = createEmptyDay();
    saveHabitHistory();
}

// Ensure all current habits exist in today's record.
habits.forEach(function(habit) {
    if (typeof habitHistory[todayKey][habit] !== "boolean") {
        habitHistory[todayKey][habit] = false;
    }
});

saveHabitHistory();


// ==========================================
// COMPLETION PERCENTAGE
// ==========================================

function getCompletedCount(dateKey) {
    const day = habitHistory[dateKey];

    if (!day) return 0;

    return habits.filter(function(habit) {
        return day[habit] === true;
    }).length;
}

function getPercentage(dateKey) {
    return Math.round(
        (getCompletedCount(dateKey) / habits.length) * 100
    );
}


// ==========================================
// PERFORMANCE RATING
// ==========================================

function getRating(percentage) {

    if (percentage >= 80) {
        return {
            name: "Excellent",
            className: "excellent"
        };
    }

    if (percentage >= 60) {
        return {
            name: "Good",
            className: "good"
        };
    }

    if (percentage >= 40) {
        return {
            name: "Average",
            className: "average"
        };
    }

    return {
        name: "Needs Improvement",
        className: "needs"
    };
}


// ==========================================
// DISPLAY HABITS
// ==========================================

let selectedDateKey = todayKey;

function displayHabits() {

    const isToday = selectedDateKey === todayKey;
    const day = habitHistory[selectedDateKey] || createEmptyDay();

    habitsList.innerHTML = "";

    habits.forEach(function(habit, index) {

        const item = document.createElement("div");
        item.className = "habit-item";

        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = day[habit] === true;
        checkbox.disabled = !isToday;

        checkbox.addEventListener("change", function() {

            habitHistory[todayKey][habit] = checkbox.checked;

            saveHabitHistory();

            displayHabits();
            displayProgress();
            displayCalendar();
            displayStreaks();
        });

        const name = document.createElement("span");
        name.textContent = habit;

        label.appendChild(checkbox);
        label.appendChild(name);

        if (checkbox.checked) {
            item.classList.add("completed");
        }

        item.appendChild(label);

        habitsList.appendChild(item);
    });

    const completed = getCompletedCount(selectedDateKey);

    habitCount.textContent = `${completed} / ${habits.length}`;

    // Show selected date heading
    const heading = document.querySelector(".section-heading h2");

    if (heading) {
        heading.textContent = isToday
            ? "Daily Habits"
            : `Habits - ${formatDate(parseDateKey(selectedDateKey))}`;
    }

    const subtitle = document.querySelector(".section-heading p");

    if (subtitle) {
        subtitle.textContent = isToday
            ? "Build discipline, one day at a time."
            : "Viewing your previous progress. This record is read-only.";
    }
}


// ==========================================
// DISPLAY PROGRESS AND RATING
// ==========================================

function displayProgress() {

    const percentage = getPercentage(selectedDateKey);
    const rating = getRating(percentage);

    percentageElement.textContent = `${percentage}%`;
    progressFill.style.width = `${percentage}%`;

    ratingElement.textContent = rating.name;
    ratingElement.className = `rating ${rating.className}`;

    // Keep progress colour consistent with rating.
    const colors = {
        needs: "#d32f2f",
        average: "#d97706",
        good: "#2563c7",
        excellent: "#218348"
    };

    progressFill.style.backgroundColor = colors[rating.className];
}


// ==========================================
// STREAK CALCULATION
// A day counts when completion is >= 60%
// ==========================================

function isSuccessfulDay(dateKey) {
    if (!habitHistory[dateKey]) return false;

    return getPercentage(dateKey) >= 60;
}

function getCurrentStreak() {

    let streak = 0;

    // An unfinished today does not break yesterday's streak.
    let date = isSuccessfulDay(todayKey)
        ? new Date(today.getFullYear(), today.getMonth(), today.getDate())
        : addDays(today, -1);

    while (isSuccessfulDay(getDateKey(date))) {
        streak++;
        date = addDays(date, -1);
    }

    return streak;
}

function getLongestStreak() {

    const dates = Object.keys(habitHistory).sort();

    let longest = 0;
    let current = 0;
    let previousDate = null;

    dates.forEach(function(key) {

        if (!isSuccessfulDay(key)) {
            current = 0;
            previousDate = null;
            return;
        }

        const date = parseDateKey(key);

        if (
            previousDate &&
            getDateKey(addDays(previousDate, 1)) === key
        ) {
            current++;
        } else {
            current = 1;
        }

        longest = Math.max(longest, current);
        previousDate = date;
    });

    return longest;
}

function displayStreaks() {

    currentStreakElement.textContent = getCurrentStreak();
    longestStreakElement.textContent = getLongestStreak();
}


// ==========================================
// MONTHLY CALENDAR
// ==========================================

let calendarDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
);

function displayCalendar() {

    // Keep weekday headings.
    calendarGrid.innerHTML = `
        <div class="weekday">Sun</div>
        <div class="weekday">Mon</div>
        <div class="weekday">Tue</div>
        <div class="weekday">Wed</div>
        <div class="weekday">Thu</div>
        <div class="weekday">Fri</div>
        <div class="weekday">Sat</div>
    `;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    monthYearElement.textContent = calendarDate.toLocaleDateString(
        "en-IN",
        {
            month: "long",
            year: "numeric"
        }
    );

    // Prevent navigating beyond the current month.
    nextMonthButton.disabled =
        year === today.getFullYear() &&
        month === today.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty cells before the first day.
    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("div");
        empty.className = "calendar-day empty";

        calendarGrid.appendChild(empty);
    }

    // Create monthly dates.
    for (let day = 1; day <= daysInMonth; day++) {

        const date = new Date(year, month, day);
        const dateKey = getDateKey(date);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar-day";
        button.textContent = day;

        const isToday = dateKey === todayKey;
        const isFuture = dateKey > todayKey;

        if (isFuture) {
            button.disabled = true;
        }

        if (isToday) {
            button.classList.add("today");
            button.setAttribute("aria-current", "date");
        }

        if (dateKey === selectedDateKey) {
            button.classList.add("selected");
        }

        // Apply rating colour to recorded dates.
        if (habitHistory[dateKey]) {

            const percentage = getPercentage(dateKey);
            const rating = getRating(percentage);

            button.classList.add(rating.className);
            button.title = `${percentage}% - ${rating.name}`;
        } else {
            button.title = "No habit record";
        }

        button.addEventListener("click", function() {

            selectedDateKey = dateKey;

            displayHabits();
            displayProgress();
            displayCalendar();
            displaySelectedDayDetails();
        });

        calendarGrid.appendChild(button);
    }
}


// ==========================================
// PREVIOUS / NEXT MONTH BUTTONS
// ==========================================

previousMonthButton.addEventListener("click", function() {

    calendarDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() - 1,
        1
    );

    displayCalendar();
});

nextMonthButton.addEventListener("click", function() {

    const nextDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + 1,
        1
    );

    const currentMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    if (nextDate <= currentMonth) {
        calendarDate = nextDate;
        displayCalendar();
    }
});


// ==========================================
// SHOW COMPLETED HABITS FOR SELECTED DATE
// ==========================================

function displaySelectedDayDetails() {

    const day = habitHistory[selectedDateKey];
    const date = formatDate(parseDateKey(selectedDateKey));

    selectedDayDetails.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = date;

    selectedDayDetails.appendChild(heading);

    if (!day) {

        const message = document.createElement("p");
        message.textContent = "No habit records for this date.";

        selectedDayDetails.appendChild(message);
        return;
    }

    const completed = getCompletedCount(selectedDateKey);
    const percentage = getPercentage(selectedDateKey);
    const rating = getRating(percentage);

    const summary = document.createElement("p");
    summary.textContent =
        `${completed}/${habits.length} habits completed - ${percentage}% (${rating.name})`;

    selectedDayDetails.appendChild(summary);

    const list = document.createElement("ul");

    habits.forEach(function(habit) {

        const item = document.createElement("li");

        item.textContent = habit;

        item.className = day[habit] === true
            ? "completed-text"
            : "pending-text";

        item.textContent += day[habit] === true
            ? " - Completed"
            : " - Not completed";

        list.appendChild(item);
    });

    selectedDayDetails.appendChild(list);
}


// ==========================================
// DIARY - PRESERVE ORIGINAL FUNCTIONALITY
// ==========================================

function loadDiaryEntries() {
    try {
        const saved = localStorage.getItem(DIARY_STORAGE);
        const data = saved ? JSON.parse(saved) : [];

        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Could not load diary entries:", error);
        return [];
    }
}

let entries = loadDiaryEntries();

diaryForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = diaryTitle.value.trim();
    const content = diaryEntry.value.trim();

    if (title === "" || content === "") {
        saveMessage.textContent =
            "Please enter both title and diary content.";
        return;
    }

    const newEntry = {
        id: Date.now(),
        title: title,
        content: content,
        date: formatDate(today),
        dateKey: todayKey
    };

    entries.unshift(newEntry);

    localStorage.setItem(
        DIARY_STORAGE,
        JSON.stringify(entries)
    );

    diaryTitle.value = "";
    diaryEntry.value = "";

    saveMessage.textContent =
        "Your diary entry has been saved!";

    displayEntries();
});


// ==========================================
// DISPLAY PREVIOUS DIARY ENTRIES
// ==========================================

function displayEntries() {

    entriesList.innerHTML = "";

    if (entries.length === 0) {

        const message = document.createElement("p");
        message.textContent =
            "Your previous diary entries will appear here.";

        entriesList.appendChild(message);
        return;
    }

    entries.forEach(function(entry) {

        const entryCard = document.createElement("div");
        entryCard.className = "entry-card";

        const title = document.createElement("h3");
        title.textContent = entry.title;

        const date = document.createElement("small");
        date.textContent = entry.date;

        const content = document.createElement("p");
        content.textContent = entry.content;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteEntry(entry.id);
        });

        entryCard.appendChild(title);
        entryCard.appendChild(date);
        entryCard.appendChild(content);
        entryCard.appendChild(deleteButton);

        entriesList.appendChild(entryCard);
    });
}


// ==========================================
// DELETE DIARY ENTRY
// ==========================================

function deleteEntry(id) {

    if (!confirm("Are you sure you want to delete this entry?")) {
        return;
    }

    entries = entries.filter(function(entry) {
        return entry.id !== id;
    });

    localStorage.setItem(
        DIARY_STORAGE,
        JSON.stringify(entries)
    );

    displayEntries();
}


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

displayHabits();
displayProgress();
displayStreaks();
displayCalendar();
displaySelectedDayDetails();
displayEntries();
