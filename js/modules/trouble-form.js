// つまずきログ追加・編集画面を管理する場所
window.TroubleFormModule = {
    // 初期化
    init() {
        this.form = document.querySelector("#js-trouble-form");
        this.toast = document.querySelector("#js-toast");

        this.mode = this.getModeFromUrl();
        this.troubleId = this.getTroubleIdFromUrl();

        this.tagsInput = document.querySelector("#trouble-tags");
        this.tagsSuggestions = document.querySelector("#js-tag-suggestions");

        this.editTrouble = null;

        if (!this.form) return;

        this.setupEditMode();
        this.renderTagSuggestions();
        this.bindEvents();
    },


    // URLからmodeを取得する役割
    getModeFromUrl() {
        const params = new URLSearchParams(location.search);
        return params.get("mode");
    },

    // URLからプロジェクトIDを取得する役割
    getTroubleIdFromUrl() {
        const params = new URLSearchParams(location.search);
        return params.get("id");
    },

    // 編集モードの準備をする役割
    setupEditMode() {
        if (this.mode !== "edit") return;

        const troubles = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.troubles
        );

        this.editTrouble = troubles.find((trouble) => {
            return trouble.id === this.troubleId;
        });

        if (!this.editTrouble) {
            alert("ログが見つかりませんでした");
            location.href = "../../trouble.html";
            return;
        }

        this.fillForm(this.editTrouble);
        this.updatePageText();
    },

    // 編集時にフォームへ既存データを入れる役割
    fillForm(trouble) {
        this.form.title.value = trouble.title || "";
        this.form.category.value = trouble.category || "JavaScript";
        this.form.error.value = trouble.error || "";
        this.form.cause.value = trouble.cause || "";
        this.form.solution.value = trouble.solution || "";
        this.form.memo.value = trouble.memo || "";
        this.form.tags.value = (trouble.tags || []).join(", ");
    },

    // 編集モード用に画面の文言を変える
    updatePageText() {
        const label = document.querySelector(".page-header__label");
        const title = document.querySelector(".page-header__title");
        const text = document.querySelector(".page-header__text");
        const submitButton = this.form.querySelector('button[type="submit"]');

        if (label) label.textContent = "Edit Trouble";
        if (title) title.textContent = "つまづきログ編集";
        if (text) text.textContent = "ログ内容を更新しよう。";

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

    // 保存
    handleSubmit() {
        const formData = new FormData(this.form);

        const trouble = {
            id: this.mode === "edit"
                ? this.troubleId
                : window.DevBloomUtils.createId("trouble"),
        
            title: formData.get("title").trim(),
            category: formData.get("category"),
            error: formData.get("error").trim(),
            cause: formData.get("cause").trim(),
            solution: formData.get("solution").trim(),
            memo: formData.get("memo").trim(),
            tags: window.DevBloomUtils.parseTags(
                formData.get("tags")
            ),

            createdAt: this.mode === "edit"
                ? this.editTrouble.createdAt
                : window.DevBloomUtils.getTodayKey(),

            updatedAt: window.DevBloomUtils.getTodayKey(),
        };

        if (!trouble.title) {
            alert("タイトルを入力してね");
            return;
        }

        if (this.mode === "edit") {
            this.updateTrouble(trouble);
        } else {
            this.saveTrouble(trouble);
        }
        this.saveTags(trouble.tags);

        this.showToast(this.mode === "edit" ? "更新しました✨" : "保存しました✨");

        setTimeout(() => {
            location.href = "../../trouble.html";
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
    saveTrouble(trouble) {
        const troubles = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.troubles
        );

        troubles.unshift(trouble);

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.troubles,
            troubles
        );
    },

    updateTrouble(updatedTrouble) {
        const trouble = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.troubles
        );

        const updatedTroubles = troubles.map((trouble) => {
            if (trouble.id !== updatedTrouble.id) {
                return trouble;
            }
            return updatedTrouble;
        });

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.troubles,
            updatedTroubles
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