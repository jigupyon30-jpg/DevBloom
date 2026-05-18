// 学習カレンダーの表示をまとめる場所
window.CalendarModule = {
    // 初期化
    init() {
        this.grid = document.querySelector("#js-calendar-grid");
        this.title = document.querySelector("#js-calendar-title");
        this.streakCount = document.querySelector("#js-streak-count");

        this.prevButton = document.querySelector("#js-prev-month");
        this.nextButton = document.querySelector("#js-next-month");

        this.currentDate = new Date();

        if (!this.grid) return;

        this.bindEvents();
        this.render();
    },

    //イベント登録
    bindEvents() {
        this.prevButton.addEventListener("click", () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.render();
        });

        this.nextButton.addEventListener("click", () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.render();
        });
    },

    // 表示
    render() {
        this.renderTitle();
        this.renderCalendar();
        this.renderStreak();
    },

    // タイトル表示
    renderTitle() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth() + 1;

        this.title.textContent = `${year}年${month}月`;
    },

    //カレンダー表示
    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();

        const studyDates = this.getStudyDates();

        let html = "";

        // 空白
        for (let i = 0; i < firstDay; i++) {
            html += `
                <div class="calendar-day is-empty"></div>
            `;
        }

        for (let day = 1; day <= lastDate; day++) {
            const dateKey = this.createDateKey(year, month + 1, day);

            const isActive = studyDates.includes(dateKey);

            const today = new Date();

            const isToday =
                today.getFullYear() === year &&
                today.getMonth() === month &&
                today.getDate() === day;
            
            html += `
                <div class="calendar-day ${isActive ? "is-active" : ""} ${isToday ? "is-today" : ""}">
                    ${day}
                </div>
            `;
        }
        this.grid.innerHTML = html;
    },

    // streak表示
    renderStreak() {
        const streak = this.calculateStreak();

        this.streakCount.textContent = streak;
    },

    // 学習日を取得
    getStudyDates() {
        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        return studies.map((study) => {
            return study.updatedAt;
        });
    },

    // streak計算
    calculateStreak() {
        const dates = [...new Set(this.getStudyDates())]
            .sort()
            .reverse();
        
        if (!dates.length) return 0;

        let streak = 0;

        const current = new Date();

        while (true) {
            const key = this.formatDate(current);

            if (!dates.includes(key)) {
                break;
            }

            streak++;

            current.setDate(current.getDate() - 1);
        }

        return streak;
    },

    // 日付キー生成
    createDateKey(year, month, day) {
        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    },

    // Date整形
    formatDate(date) {
        return this.createDateKey(
            date.getFullYear(),
            date.getMonth() + 1,
            date.getDate()
        );
    },
};