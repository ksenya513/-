document.addEventListener("DOMContentLoaded", () => {
    // === 1. УВЕДОМЛЕНИЯ ===
    const alertBox = document.querySelector("#alertBox");
    function showAlert(text) {
        if (!alertBox) return;
        const msg = document.createElement("div");
        msg.className = "alert-msg";
        msg.textContent = text;
        alertBox.appendChild(msg);
        setTimeout(() => msg.remove(), 2000);
    }



    // === 2. ПЕРЕКЛЮЧЕНИЕ ТЕМЫ (Светло-розовая / Чёрно-розовая) ===
    const themeBtn = document.querySelector("#themeBtn");
    const savedTheme = localStorage.getItem("daysbefore_theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark");
        if (themeBtn) themeBtn.textContent = "Светло-розовая тема";
    }

    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            const isDark = document.body.classList.toggle("dark");
            localStorage.setItem("daysbefore_theme", isDark ? "dark" : "light");
            themeBtn.textContent = isDark ? "Светло-розовая тема" : "Черно-розовая тема";
            showAlert(isDark ? "Включена чёрно-розовая тема 🖤🩷" : "Включена светло-розовая тема 🌸");
        });
    }



    // === 3. КНОПКА «НАВЕРХ» ===
    const topBtn = document.querySelector("#topBtn");
    if (topBtn) {
        window.addEventListener("scroll", () => {
            topBtn.hidden = window.scrollY < 300;
        });
        topBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }





    // === 5. СЧЁТЧИК ДНЕЙ ДО ВСТРЕЧИ ===
    const dateInput = document.querySelector("#dateInput");
    const daysResult = document.querySelector("#daysResult");

    function updateDays(dateString) {
        if (!dateString || !daysResult) return;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const targetDate = new Date(dateString);
        targetDate.setHours(0, 0, 0, 0);

        const diffTime = targetDate - today;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);

        if (diffDays > 0) {
            daysResult.textContent = `Осталось дней: ${diffDays} 💖`;
        } else if (diffDays === 0) {
            daysResult.textContent = "Встреча уже сегодня! 🎉💕";
        } else {
            daysResult.textContent = `Встреча была ${Math.abs(diffDays)} дн. назад😘`;
        }
    }

    if (dateInput && daysResult) {
        const savedDate = localStorage.getItem("daysbefore_date");
        if (savedDate) {
            dateInput.value = savedDate;
            updateDays(savedDate);
        }

        dateInput.addEventListener("change", () => {
            const val = dateInput.value;
            localStorage.setItem("daysbefore_date", val);
            updateDays(val);
            showAlert("Дата встречи сохранена 📅");
        });
    }




    // === 6. КАЛЕНДАРЬ НАСТРОЕНИЯ И КАЛЬКУЛЯТОР ПРОЦЕНТОВ ===
    //• const — создаёт переменную-константу, в которую записывается найденный тег.
    // • document.querySelector("#...") — ищет на странице один элемент по его уникальному id (символ # означает поиск по id).
    // • document.querySelectorAll(".mood-btn") — ищет все элементы с классом mood-btn (точка . означает поиск по классу) и собирает их в список.
    const daysGrid = document.querySelector("#daysGrid");
    const monthTitle = document.querySelector("#monthTitle");
    const prevBtn = document.querySelector("#prevBtn");
    const nextBtn = document.querySelector("#nextBtn");
    const statsList = document.querySelector("#statsList");
    const totalDaysText = document.querySelector("#totalDaysText");
    const moodBtns = document.querySelectorAll(".mood-btn");

    if (daysGrid) {
        const MOODS = [
            { id: "happy", icon: "🥰", name: "Отлично" },
            { id: "calm", icon: "😊", name: "Спокойно" },
            { id: "sad", icon: "🥺", name: "Скучаю" },
            { id: "tired", icon: "😴", name: "Нет сил" }
        ];

        const MONTHS = [
            "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
            "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
        ];

        let viewDate = new Date();
        let activeMood = "calm";
        let savedMoods = JSON.parse(localStorage.getItem("daysbefore_moods") || "{}");

        // Выбор кнопки настроения сверху
        moodBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                moodBtns.forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                activeMood = btn.dataset.mood;
            });
        });



        // Расчёт процентов и отрисовка шкалы справа
        function drawStats(year, month) {
            const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
            const counts = { happy: 0, calm: 0, sad: 0, tired: 0 };
            let total = 0;

            Object.entries(savedMoods).forEach(([dayKey, moodId]) => {
                if (dayKey.startsWith(monthPrefix) && counts.hasOwnProperty(moodId)) {
                    counts[moodId]++;
                    total++;
                }
            });

            totalDaysText.textContent = `Отмечено дней за месяц: ${total}`;
            statsList.innerHTML = "";

            MOODS.forEach((mood) => {
                const count = counts[mood.id];
                const percent = total > 0 ? Math.round((count / total) * 100) : 0;

                const row = document.createElement("div");
                row.className = "bar-item";
                row.innerHTML = `
                    <div class="bar-text">
                        <span>${mood.icon} ${mood.name} (${count})</span>
                        <strong>${percent}%</strong>
                    </div>
                    <div class="bar-line">
                        <div class="bar-fill" style="width: ${percent}%"></div>
                    </div>
                `;
                statsList.appendChild(row);
            });
        }

        // Отрисовка сетки дней месяца
        function drawCalendar() {
            const year = viewDate.getFullYear();
            const month = viewDate.getMonth();
            monthTitle.textContent = `${MONTHS[month]} ${year}`;
            daysGrid.innerHTML = "";

            const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
            const daysCount = new Date(year, month + 1, 0).getDate();

            const today = new Date();
            const isThisMonth = today.getFullYear() === year && today.getMonth() === month;

            // Пустые клетки перед 1-м числом
            for (let i = 0; i < firstDay; i++) {
                const empty = document.createElement("div");
                daysGrid.appendChild(empty);
            }

            // Кнопки дней
            for (let day = 1; day <= daysCount; day++) {
                const dayKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "day-btn";
                if (isThisMonth && day === today.getDate()) {
                    btn.classList.add("today");
                }

                const foundMood = MOODS.find((m) => m.id === savedMoods[dayKey]);
                const icon = foundMood ? foundMood.icon : "·";
                btn.setAttribute("aria-label", `${day} ${MONTHS[month]}`);
                btn.innerHTML = `<span>${day}</span><span class="day-icon">${icon}</span>`;

                btn.addEventListener("click", () => {
                    if (activeMood === "clear") {
                        delete savedMoods[dayKey];
                        showAlert(`Запись за ${day} число удалена`);
                    } else {
                        savedMoods[dayKey] = activeMood;
                        const chosen = MOODS.find((m) => m.id === activeMood);
                        showAlert(`Сохранено: ${chosen.icon} (${day}.${String(month + 1).padStart(2, "0")})`);
                    }
                    localStorage.setItem("daysbefore_moods", JSON.stringify(savedMoods));
                    drawCalendar();
                });

                daysGrid.appendChild(btn);
            }

            drawStats(year, month);
        }




        // Перелистывание месяцев
        prevBtn.addEventListener("click", () => {
            viewDate.setMonth(viewDate.getMonth() - 1);
            drawCalendar();
        });

        nextBtn.addEventListener("click", () => {
            viewDate.setMonth(viewDate.getMonth() + 1);
            drawCalendar();
        });

        drawCalendar();
    }
});
