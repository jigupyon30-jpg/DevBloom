window.StudyModule = {
    // 初期化
    init() {
        this.container = document.querySelector("#js-study-list");
        this.totalElement = document.querySelector("#js-study-total");
        this.filterButtons = document.querySelectorAll(".study-filter__btn");
        this.searchInput = document.querySelector("#js-search-input");
        
        this.currentFilter = "all";
        this.keyword = "";

        if (!this.container) return;

        this.bindEvents();
        this.render();
    },

    // イベントを登録
    bindEvents() {
        this.filterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                this.currentFilter = button.dataset.filter;
                this.updateActiveFilter(button);
                this.render();
            });
        });

        if (!this.searchInput) return;

        this.searchInput.addEventListener("input", () => {
            this.keyword = this.searchInput.value.trim().toLowerCase();
            this.render();
        });

        this.container.addEventListener("click", (event) => {
            const tagButton = event.target.closest(".tag");

            if (!tagButton) return;

            event.preventDefault();

            this.searchByTag(tagButton.dataset.tag);
        });
    },

    searchByTag(tag) {
        if (!tag) return;

        this.keyword = tag.toLowerCase();

        if (this.searchInput) {
            this.searchInput.value = tag;
        }
        this.render();
    },

    // 選択中フィルターの見た目を変える
    updateActiveFilter(activeButton) {
        this.filterButtons.forEach((button) => {
            button.classList.remove("is-active");
        });

        activeButton.classList.add("is-active");
    },

    // 学習メモ一覧を表示
    render() {
        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        const filteredStudies = this.getFilteredStudies(studies);

        this.updateTotal(studies.length);

        if (!filteredStudies.length) {
            this.container.innerHTML = this.createEmptyHTML();
            return;
        }

        this.container.innerHTML = filteredStudies
            .map((study) => this.createStudyCardHTML(study))
            .join("");
    },

    // カテゴリで絞り込む
    getFilteredStudies(studies) {

        let filtered = studies;

        if (this.currentFilter !== "all") {
            filtered = filtered.filter((study) => {
                return study.category === this.currentFilter;
            });
        }

        if (this.keyword) {
            filtered = filtered.filter((study) => {
                const targetText = [
                    study.title,
                    study.category,
                    study.level,
                    study.memo,
                    study.trouble,
                    study.solution,
                    ...(study.tags || []),
                ]
                    .join(" ")
                    .toLowerCase();
                
                return targetText.includes(this.keyword);
            });
        }

        return filtered;
    },

    // 合計数を表示する
    updateTotal(count) {
        if (!this.totalElement) return;

        this.totalElement.textContent = count;
    },

    // 学習メモカードHTMLを作る
    createStudyCardHTML(study) {
        const id = encodeURIComponent(study.id);
        const title = this.escape(study.title || "無題の学習メモ");
        const category = this.escape(study.category || "未設定");
        const level = this.escape(study.level || "未設定");
        const memo = this.escape(study.memo || "メモはまだありません。");
        const updatedAt = this.escape(study.updatedAt || "未設定");

        return `
        <a class="study-note-card-link" href="../../study-detail.html?id=${id}">
            <article class="study-note-card">
                <div class="study-note-card__top">
                    <div class="study-note-card__icon">
                        <i class="${this.getCategoryIcon(category)}"></i>
                    </div>
                    <span class="badge">${category}</span>
                </div>

                <h3 class="study-note-card__title">${title}</h3>
                <p class="study-note-card__memo">${memo}</p>

                ${this.createTagsHTML(study.tags)}

                <div class="study-note-card__bottom">
                    <p class="study-note-card__date">更新日：${updatedAt}</p>
                    <span class="study-level">${level}</span>
                </div>
            </article>
        </a>
        `;
    },

    createTagsHTML(tags = []) {
        if (!tags.length) return "";

        return `
            <div class="tag-list">
                ${tags.map((tag) => {

                    const safeTag = this.escape(tag);
                    return `
                        <button class="tag" type="button" data-tag="${safeTag}">
                            #${safeTag}
                        </button>
                    `;
                }).join("")}
            </div>
        `;
    },
    //カテゴリごとにFont Awesomeアイコンを変える
    getCategoryIcon(category) {
        const icons = {
            HTML: "fa-brands fa-html5",
            CSS: "fa-brands fa-css3-alt",
            JavaScript: "fa-brands fa-js",
            Figma: "fa-brands fa-figma",
            Git: "fa-brands fa-git-alt",
        };

        return icons[category] || "fa-solid fa-book-open";
    },

    // 空表示HTML
    createEmptyHTML() {
        return `
            <div class="empty-card">
                まだ学習メモがありません<br>
                <a class="text-link" href="../../study-form.html">最初のメモを追加する</a>
            </div>
        `;
    },

    // HTMLエスケープする
    escape(value) {
        return window.DevBloomUtils.escapeHTML(value);
    },
};