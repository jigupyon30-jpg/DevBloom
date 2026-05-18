// つまずきログ一覧を管理する場所
window.TroubleModule = {
    // 初期化
    init() {
        this.container = document.querySelector("#js-trouble-list");
        this.searchInput = document.querySelector("#js-search-input");
        this.keyword = "";

        if (!this.container) return;

        this.bindEvents();
        this.render();
    },

    bindEvents() {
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

    // 表示する役割
    render() {
        const troubles = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.troubles
        );

        const filteredTroubles = this.filterTroubles(troubles);

        if (!filteredTroubles.length) {
            this.container.innerHTML = `
                <div class="empty-card">
                    該当するつまずきログがありません。
                </div>
            `;
            return;
        }

        this.container.innerHTML = filteredTroubles
            .map((trouble) => this.createTroubleCardHTML(trouble))
            .join("");
    },

    filterTroubles(troubles) {
        if (!this.keyword) return troubles;

        return troubles.filter((trouble) => {
            const targetText = [
                trouble.title,
                trouble.category,
                trouble.error,
                trouble.cause,
                trouble.solution,
                trouble.memo,
                ...(trouble.tags || []),
            ]
                .join(" ")
                .toLowerCase();
            return targetText.includes(this.keyword);
        });
    },
    //カードHTMLを作る役割
    createTroubleCardHTML(trouble) {
        const id = encodeURIComponent(trouble.id);

        const title = this.escape(trouble.title || "無題");
        const category = this.escape(trouble.category || "未設定");
        const error = this.escape(trouble.error || "");
        const updatedAt = this.escape(trouble.updatedAt || "");

        return `
            <a class="trouble-card-link" href="../../trouble-detail.html?id=${id}">
                <article class="trouble-card">
                    <div class="trouble-card__top">
                        <div class="trouble-card__icon">
                            <i class="fa-solid fa-bug"></i>
                        </div>
                        <span class="badge">${category}</span>
                    </div>

                    <h3 class="trouble-card__title">${title}</h3>
                    <p class="trouble-card__text">${error}</p>

                    ${this.createTagsHTML(trouble.tags)}

                    <div class="trouble-card__bottom">
                        <p class="trouble-card__date">${updatedAt}</p>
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

    // HTMLエスケープする
    escape(value) {
        return window.DevBloomUtils.escapeHTML(value);
    },
};