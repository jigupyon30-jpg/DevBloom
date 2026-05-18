// プロジェクト一覧画面の表示をまとめる
window.ProjectsModule = {
    // 初期化
    init() {
        this.container = document.querySelector("#js-project-list");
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

    // タグで検索する
    searchByTag(tag) {
        if (!tag) return;

        this.keyword = tag.toLowerCase();

        if (this.searchInput) {
            this.searchInput.value = tag;
        }
        this.render();
    },

    // プロジェクト一覧を表示する役割
    render() {
        const projects = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.projects
        );

        const filteredProjects = this.filteredProjects(projects);

        if (!filteredProjects.length) {
            this.container.innerHTML = `
                <div class="empty-card">
                    該当するプロジェクトがありません。
                </div>
            `;
            return;
        }

        this.container.innerHTML = filteredProjects
            .map((project) => this.createProjectCardHTML(project))
            .join("");
    },

    filteredProjects(projects) {
        if (!this.keyword) return projects;

        return projects.filter((project) => {
            const targetText = [
                project.title,
                project.type,
                project.status,
                project.tech,
                project.todayAction,
                project.nextAction,
                project.memo,
                ...(project.tags || []),
            ]

            .join(" ")
            .toLowerCase();
        
        return targetText.includes(this.keyword);
        });
    },

    //プロジェクトカードHTMLを作る役割
    createProjectCardHTML(project) {
        const id = encodeURIComponent(project.id);
        const title = this.escape(project.title || "無題のプロジェクト");
        const type = this.escape(project.type || "未設定");
        const status = this.escape(project.status || "未設定");
        const tech = this.escape(project.tech || "未設定");
        const nextAction = this.escape(project.nextAction || "次にやることは未登録です。");

        return `
            <a class="project-card-link" href="../../project-detail.html?id=${id}">
                <article class="project-card">
                    <div class="project-card__top">
                        <div class="project-card__icon">
                            <i class="fa-solid fa-laptop-code"></i>
                        </div>
                        <span class="badge">${status}</span>
                    </div>

                    <h3 class="project-card__title">${title}</h3>
                    <p class="project-card__meta">${type} / ${tech}</p>

                    ${this.createTagsHTML(project.tags)}

                    <div class="project-card__next">
                        <p class="project-card__next-label">NEXT</p>
                        <p class="project-card__next-text">${nextAction}</p>
                    </div>
                </article>
            </a>
        `;
    },

    // タグHTMLを作る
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