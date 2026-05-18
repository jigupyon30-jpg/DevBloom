// プロジェクト追加・編集画面の動きをまとめる場所
window.ProjectFormModule = {
    // 初期化
    init() {
        this.form = document.querySelector("#js-project-form");
        this.toast = document.querySelector("#js-toast");

        this.mode = this.getModeFromUrl();
        this.projectId = this.getProjectIdFromUrl();
        this.editProject = null;

        this.tagsInput = document.querySelector("#project-tags");
        this.tagsSuggestions = document.querySelector("#js-tag-suggestions");

        if (!this.form) return;

        this.setupEditMode();
        this.bindEvents();
        this.renderTagSuggestions();
    },


    // URLからmodeを取得する役割
    getModeFromUrl() {
        const params = new URLSearchParams(location.search);
        return params.get("mode");
    },

    // URLからプロジェクトIDを取得する役割
    getProjectIdFromUrl() {
        const params = new URLSearchParams(location.search);
        return params.get("id");
    },

    // 編集モードの準備をする役割
    setupEditMode() {
        if (this.mode !== "edit") return;

        const projects = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.projects
        );

        this.editProject = projects.find((project) => {
            return project.id === this.projectId;
        });

        if (!this.editProject) {
            alert("編集するプロジェクトが見つかりませんでした");
            location.href = "../../projects.html";
            return;
        }

        this.fillForm(this.editProject);
        this.updatePageText();
    },

    // 編集時にフォームへ既存データを入れる役割
    fillForm(project) {
        this.form.title.value = project.title || "";
        this.form.type.value = project.type || "Webアプリ";
        this.form.status.value = project.status || "アイデア";
        this.form.tech.value = project.tech || "";
        this.form.todayAction.value = project.todayAction || "";
        this.form.nextAction.value = project.nextAction || "";
        this.form.githubUrl.value = project.githubUrl || "";
        this.form.liveUrl.value = project.liveUrl || "";
        this.form.memo.value = project.memo || "";
        this.form.tags.value = (project.tags || []).join(", ");
    },

    // 編集モード用に画面の文言を変える
    updatePageText() {
        const label = document.querySelector(".page-header__label");
        const title = document.querySelector(".page-header__title");
        const text = document.querySelector(".page-header__text");
        const submitButton = this.form.querySelector('button[type="submit"]');

        if (label) label.textContent = "Edit Project";
        if (title) title.textContent = "プロジェクト編集";
        if (text) text.textContent = "制作内容や進捗を更新しよう。";

        if (submitButton) {
            submitButton.innerHTML = `
                <i class="fa-solid fa-check"></i>
                更新する
            `;
        }
    },

    // イベント登録
    bindEvents() {
        this.form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.handleSubmit();
        });

        if (this.tagsSuggestions) {
            this.tagsSuggestions.addEventListener("click", (event) => {
                const button = event.target.closest(".tag-chip");

                if (!button) return;

                this.addTagToInput(button.dataset.tag);
            });
        }
    },

    // フォーム送信時の処理
    handleSubmit() {
        const formData = new FormData(this.form);

        const project = {
            id: this.mode === "edit"
                ? this.projectId
                : window.DevBloomUtils.createId("project"),
            title: formData.get("title").trim(),
            type: formData.get("type"),
            status: formData.get("status"),
            tech: formData.get("tech").trim(),
            todayAction: formData.get("todayAction").trim(),
            nextAction: formData.get("nextAction").trim(),
            githubUrl: formData.get("githubUrl").trim(),
            liveUrl: formData.get("liveUrl").trim(),
            memo: formData.get("memo").trim(),
            createdAt: this.mode === "edit"
                ? this.editProject.createdAt
                : window.DevBloomUtils.getTodayKey(),

            updatedAt: window.DevBloomUtils.getTodayKey(),
            tags: window.DevBloomUtils.parseTags(
                formData.get("tags")
            ),
        };

        if (!project.title) {
            alert("プロジェクト名を入力してね");
            return;
        }

        if (this.mode === "edit") {
            this.updateProject(project);
            this.saveProgressLog(project, "更新");
        } else {
            this.saveProject(project);
            this.saveProgressLog(project, "追加");
        }

        this.saveTags(project.tags);

        this.showToast(this.mode === "edit" ? "更新しました✨" : "保存しました✨");

        setTimeout(() => {
            location.href = `../../project-detail.html?id=${encodeURIComponent(project.id)}`;
        }, 700);
    },

    // タグ候補を表示
    renderTagSuggestions() {
        if (!this.tagsSuggestions) return;

        const tags = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.tags
        );

        if (!tags.length) {
            this.tagsSuggestions.innerHTML = "";
            return;
        }

        this.tagsSuggestions.innerHTML = tags
            .map((tag) => {
                return `
                    <button class="tag-chip" type="button" data-tag="${this.escape(tag)}">
                        #${this.escape(tag)}
                    </button>
                `;
            })
            .join("");
    },
    
    // タグをinputへ追加
    addTagToInput(tag) {
        if (!this.tagsInput) return;

        const currentTags =
            window.DevBloomUtils.parseTags(
                this.tagsInput.value
            );

        if (currentTags.includes(tag)) return;

        currentTags.push(tag);

        this.tagsInput.value =
            currentTags.join(", ");
    },

    saveTags(tags) {
        const savedTags = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.tags
        );

        const mergedTags = [
            ...new Set([
                ...savedTags,
                ...tags,
            ]),
        ];

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.tags,
            mergedTags
        );
    },

    // HTMLエスケープする
    escape(value) {
        return window.DevBloomUtils.escapeHTML(value);
    },

    // プロジェクトをlocalStorageに保存する役割
    saveProject(project) {
        const projects = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.projects
        );

        projects.unshift(project);

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.projects,
            projects
        );
    },

    updateProject(updatedProject) {
        const projects = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.projects
        );

        const updatedProjects = projects.map((project) => {
            if (project.id !== updatedProject.id) {
                return project;
            }
            return updatedProject;
        });

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.projects,
            updatedProjects
        );
    },

    // ホームの最近の記録にも残す
    saveProgressLog(project, actionLabel) {
        const logs = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.logs
        );

        logs.push({
            id: window.DevBloomUtils.createId("log"),
            title: `${project.title}を${actionLabel}`,
            type: "プロジェクト",
            date: window.DevBloomUtils.getTodayKey(),
            projectId: project.id,
        });

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.logs,
            logs
        );
    },

    // 保存完了トーストを表示
    showToast(message) {
        if (!this.toast) return;

        this.toast.textContent = message;
        this.toast.classList.add("is-show");

        setTimeout(() => {
            this.toast.classList.remove("is-show");
        }, 1200);
    },
};