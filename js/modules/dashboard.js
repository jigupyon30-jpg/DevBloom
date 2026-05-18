// ホーム画面の表示処理をまとめる場所
window.DashboardModule = {
    // 初期化
    init() {
        window.DevBloomStorage.seedDemoData();

        this.selectedChartDate = null;

        this.setTodayDate();
        this.setGreeting();
        this.renderSummary();
        this.renderWeeklyChart();
        this.bindChartEvents();
        this.renderRecentLogs();
        this.renderActiveProjects();
        this.renderStudyNotes();
    },

    // 今日の日付を表示
    setTodayDate() {
        const dateElement = document.querySelector("#js-today-date");

        if (!dateElement) return;

        dateElement.textContent = window.DevBloomUtils.formatDisplayDate();
    },

    // ヒーロー文言を時間帯で変える
    setGreeting() {
        const greetingElement = document.querySelector("#js-greeting");

        if (!greetingElement) return;

        const hour = new Date().getHours();

        if (hour < 12) {
            greetingElement.textContent = "朝のうちに小さく進めよう";
            return;
        }

        if (hour < 18) {
            greetingElement.textContent = "今日の進捗を少し残しておこう";
            return;
        }

        greetingElement.textContent = "今日できたことを優しく記録しよう";
    },

    // サマリー数字を表示する
    renderSummary() {
        const projects = window.DevBloomStorage.get(window.DevBloomStorage.keys.projects);
        const studies = window.DevBloomStorage.get(window.DevBloomStorage.keys.studies);
        const logs = window.DevBloomStorage.get(window.DevBloomStorage.keys.logs);

        const todayKey = window.DevBloomUtils.getTodayKey();

        const todayLogs = logs.filter((log) => log.date === todayKey);
        const activeProjects = projects.filter((project) => {
            return project.status !== "完成";
        });

        this.setText("#js-today-count", todayLogs.length);
        this.setText("#js-active-project-count", activeProjects.length);
        this.setText("#js-study-count", studies.length);
        this.setText("#js-streak-count", this.calcStreakDays(logs));
    },

    // 今週の進捗グラフを表示
    renderWeeklyChart() {
        const container = document.querySelector("#js-weekly-chart");

        if (!container) return;

        const weekDates = this.getThisWeekDates();

        const logs = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.logs
        );

        const projects = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.projects
        );

        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        const troubles = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.troubles
        );

        const counts = weekDates.map((date) => {
            const key = window.DevBloomUtils.formatDateKey(date);

            const logCount = logs.filter((log) => log.date === key).length;
            const projectCount = projects.filter((project) => project.updatedAt === key).length;
            const studyCount = studies.filter((study) => study.updatedAt === key).length;
            const troubleCount = troubles.filter((trouble) => trouble.updatedAt === key).length;

            return {
                date,
                key,
                count: logCount + projectCount + studyCount + troubleCount,
            };
        });

        const maxCount = Math.max(...counts.map((item) => item.count), 1);

        container.innerHTML = counts
            .map((item) => {
                const height = item.count === 0
                    ? 8
                    : Math.max((item.count / maxCount) * 100, 12);

                return `
                    <button class="chart-day" type="button" data-date="${item.key}">
                        <p class="chart-day__count">
                            ${item.count}
                        </p>

                        <div class="chart-day__bar-wrap">
                            <div class="chart-day__bar" style="height: ${height}%"></div>
                        </div>

                        <p class="chart-day__label">
                            ${this.getWeekdayLabel(item.date)}
                        </p>
                    </button>
                `;
            })
            .join("");
    },

    //  今週の日付配列を作る
    getThisWeekDates() {
        const today = new Date();
        const day = today.getDay();

        const sunday = new Date(today);
        sunday.setDate(today.getDate() - day);

        return Array.from({ length: 7}, (_, index) => {
            const date = new Date(sunday);
            date.setDate(sunday.getDate() + index);
            return date;
        });
    },

    // 曜日ラベルを作る
    getWeekdayLabel(date) {
        const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        return labels[date.getDay()];
    },

    // 棒グラフのクリックイベント
    bindChartEvents() {
        const chart = document.querySelector("#js-weekly-chart");

        if (!chart) return;

        chart.addEventListener("click", (event) => {
            const chartDay = event.target.closest(".chart-day");

            if (!chartDay) return;

            this.selectedChartDate = chartDay.dataset.date;

            this.updateSelectedChartDay();
            this.renderDayLogs(this.selectedChartDate);
        });
    },

    //  選択中の棒グラフの見た目を更新する
    updateSelectedChartDay() {
        const chartDays = document.querySelectorAll(".chart-day");

        chartDays.forEach((day) => {
            day.classList.toggle(
                "is-selected",
                day.dataset.date === this.selectedChartDate
            );
        });
    },

    // 選択した日のログ一覧を表示する役割
    renderDayLogs(dateKey) {
        const panel = document.querySelector("#js-day-log-panel");

        if (!panel) return;

        const logs = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.logs
        );

        const projects = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.projects
        );

        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        const troubles = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.troubles
        );

        const dayItems = [
            ...logs
                .filter((log) => log.date === dateKey)
                .map((log) => ({
                    type: log.type || "ログ",
                    title: log.title || "無題のログ",
                })),

                ...projects
                .filter((project) => project.updatedAt === dateKey)
                .map((project) => ({
                    type: "プロジェクト",
                    title: project.title || "無題のプロジェクト",
                })),

                ...studies
                .filter((study) => study.updatedAt === dateKey)
                .map((study) => ({
                    type: "学習メモ",
                    title: study.title || "無題の学習メモ",
                })),

                ...troubles
                .filter((trouble) => trouble.updatedAt === dateKey)
                .map((trouble) => ({
                    type: "つまづきログ",
                    title: trouble.title || "無題のつまづきログ",
                })),
        ];

        if (!dayItems.length) {
            panel.innerHTML = `
                <p class="day-log-panel__title">
                    ${dateKey}の記録
                </p>

                <p class="day-log-panel__empty">
                    この日の記録はありません。
                </p>
            `;
            return;
        }

        panel.innerHTML = `
                <p class="day-log-panel__title">
                    ${dateKey}の記録
                </p>

                <div class="day-log-list">
                    ${dayItems.map((item) => {
                        return `
                            <div class="day-log-item">
                                <p class="day-log-item__type">
                                    ${this.escape(item.type)}
                                </p>

                                <p class="day-log-item__title">
                                    ${this.escape(item.title)}
                                </p>
                            </div>
                        `;
                    }).join("")}
                </div>
            `;
    },

    // HTMLエスケープする
    escape(value) {
        return window.DevBloomUtils.escapeHTML(value);
    },

    // 最近の記録を表示
    renderRecentLogs() {
        const container = document.querySelector("#js-recent-logs");
        if (!container) return;

        const logs = window.DevBloomStorage
            .get(window.DevBloomStorage.keys.logs)
            .slice()
            .reverse()
            .slice(0, 4);

        if (!logs.length) {
            container.innerHTML = this.createEmptyHTML("まだ記録がありません。今日やったことを残してみよう。");
            return;
        }

        container.innerHTML = logs.map((log) => {
            const title = window.DevBloomUtils.escapeHTML(log.title);
            const type = window.DevBloomUtils.escapeHTML(log.type);
            const date = window.DevBloomUtils.escapeHTML(log.date);

            return `
                <div class="log-item">
                    <span class="log-item__dot"></span>
                    <div>
                        <p class="log-item__title">${title}</p>
                        <p class="log-item__meta">${type}・${date}</p>
                    </div>
                </div>
            `;
        }).join("");
    },

    getStreak() {
        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        const dates = [...new Set(
            studies.map((study) => study.updatedAt)
        )]
            .sort()
            .reverse();

            if (!dates.length) return 0;

            let streak = 0;

            const current = new Date();

            while (true) {
                const key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}-${String(current.getDate()).padStart(2, "0")}`;

                if (!dates.includes(key)) {
                    break;
                }

                streak++;

                current.setDate(current.getDate() - 1);
            }

            return streak;
    },

    // 進行中プロジェクトを表示する
    renderActiveProjects() {
        const container = document.querySelector("#js-active-projects");
        if (!container) return;

        const projects = window.DevBloomStorage
            .get(window.DevBloomStorage.keys.projects)
            .filter((project) => project.status !== "完成")
            .slice(0, 3);

        if (!projects.length) {
            container.innerHTML = this.createEmptyHTML("進行中のプロジェクトはまだありません。");
            return;
        }

        container.innerHTML = projects.map((project) => {
            const title = window.DevBloomUtils.escapeHTML(project.title);
            const type = window.DevBloomUtils.escapeHTML(project.type);
            const status = window.DevBloomUtils.escapeHTML(project.status);
            const nextActions = window.DevBloomUtils.escapeHTML(project.nextActions);

            return `
                <div class="project-item">
                    <div class="project-item__top">
                        <p class="project-item__title">${title}</p>
                        <span class="badge">${status}</span>
                    </div>
                    <p class="project-item__text">${type}・次：${nextActions}</p>
                </div>
            `;
        }).join("");
    },

    // 学習メモを表示する
    renderStudyNotes() {
        const container = document.querySelector("#js-study-notes");
        if (!container) return;

        const studies = window.DevBloomStorage
            .get(window.DevBloomStorage.keys.studies)
            .slice(0, 3);

        if (!studies.length) {
            container.innerHTML = this.createEmptyHTML("学習メモはまだありません。覚えたいことを追加してみよう。");
            return;
        }

        container.innerHTML = studies.map((study) => {
            const title = window.DevBloomUtils.escapeHTML(study.title);
            const category = window.DevBloomUtils.escapeHTML(study.category);
            const level = window.DevBloomUtils.escapeHTML(study.level);
            const memo = window.DevBloomUtils.escapeHTML(study.memo);

            return `
                <article class="study-card">
                    <span class="badge study-card__category">${category}</span>
                    <h4 class="study-card__title">${title}</h4>
                    <p class="study-card__text">${level}・${memo}</p>
                </article>
            `;
        }).join("");
    },

    // 連続記録日数を計算する
    calcStreakDays(logs) {
        if (!logs.length) return 0;

        const loggedDates = new Set(logs.map((log) => log.date));
        const date = new Date();
        let streak = 0;

        while (true) {
            const key = window.DevBloomUtils.formatDateKey(date);

            if (!loggedDates.has(key)) {
                break;
            }

            streak += 1;
            date.setDate(date.getDate() -1);
        }

        return streak;
    },

    // テキストを安全に入れる
    setText(selector, text) {
        const element = document.querySelector(selector);

        if (!element) return;

        element.textContent = text;
    },

    //空表示HTMLを作る
    createEmptyHTML(message) {
        return `
            <div class="empty-card">
                ${window.DevBloomUtils.escapeHTML(message)}
            </div>
        `;
    },
};