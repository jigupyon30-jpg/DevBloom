// 学習メモ追加・編集画面の動きをまとめる場所
window.StudyFormModule = {
    // 初期化
    init() {
        this.form = document.querySelector("#js-study-form");
        this.toast = document.querySelector("#js-toast");

        this.mode = this.getModeFromUrl();
        this.studyId = this.getStudyIdFromUrl();

        this.tagsInput = document.querySelector("#study-tags");
        this.tagsSuggestions = document.querySelector("#js-tag-suggestions");

        this.editStudy = null;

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
    getStudyIdFromUrl() {
        const params = new URLSearchParams(location.search);
        return params.get("id");
    },

    // 編集モードの準備をする役割
    setupEditMode() {
        if (this.mode !== "edit") return;

        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        this.editStudy = studies.find((study) => {
            return study.id === this.studyId;
        });

        if (!this.editStudy) {
            alert("編集する学習メモが見つかりませんでした");
            location.href = "../../study.html";
            return;
        }

        this.fillForm(this.editStudy);
        this.updatePageText();
    },

    // 編集時にフォームへ既存データを入れる役割
    fillForm(study) {
        this.form.title.value = study.title || "";
        this.form.category.value = study.category || "JavaScript";
        this.form.level.value = study.level || "まだ不安";
        this.form.memo.value = study.memo || "";
        this.form.trouble.value = study.trouble || "";
        this.form.solution.value = study.solution || "";
        this.form.referenceUrl.value = study.referenceUrl || "";
        this.form.tags.value = (project.tags || []).join(", ");
    },

    // 編集モード用に画面の文言を変える
    updatePageText() {
        const label = document.querySelector(".page-header__label");
        const title = document.querySelector(".page-header__title");
        const text = document.querySelector(".page-header__text");
        const submitButton = this.form.querySelector('button[type="submit"]');

        if (label) label.textContent = "Edit Study";
        if (title) title.textContent = "学習メモ編集";
        if (text) text.textContent = "学習内容を更新しよう。";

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

        const study = {
            id: this.mode === "edit"
                ? this.studyId
                : window.DevBloomUtils.createId("study"),
        
            title: formData.get("title").trim(),
            category: formData.get("category"),
            level: formData.get("level"),
            memo: formData.get("memo").trim(),
            trouble: formData.get("trouble").trim(),
            solution: formData.get("solution").trim(),
            referenceUrl: formData.get("referenceUrl").trim(),

            createdAt: this.mode === "edit"
                ? this.editStudy.createdAt
                : window.DevBloomUtils.getTodayKey(),
            
            tags: window.DevBloomUtils.parseTags(
                formData.get("tags")
            ),

            updatedAt: window.DevBloomUtils.getTodayKey(),

        };

        if (!study.title) {
            alert("タイトルを入力してね");
            return;
        }

        if (this.mode === "edit") {
            this.updateStudy(study);
        } else {
            this.saveStudy(study);
        }
        this.saveTags(project.tags);

        this.showToast(this.mode === "edit" ? "更新しました✨" : "保存しました✨");

        setTimeout(() => {
            location.href = "../../study.html";
        }, 700);
    },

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
    saveStudy(study) {
        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        studies.unshift(study);

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.studies,
            studies
        );
    },

    updateStudy(updatedStudy) {
        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        const updatedStudies = studies.map((study) => {
            if (study.id !== updatedStudy.id) {
                return study;
            }
            return updatedStudy;
        });

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.studies,
            updatedStudies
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