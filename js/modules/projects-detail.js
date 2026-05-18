// プロジェクト詳細画面の表示をまとめる場所
window.ProjectDetailModule = {
    // 初期化
    init() {
        this.container = document.querySelector("#js-project-detail");
        this.titleElement = document.querySelector("#js-detail-title");
        this.leadElement = document.querySelector("#js-detail-lead");
        this.editLink = document.querySelector("#js-edit-link");
        this.deleteButton = document.querySelector("#js-delete-project");

        if (!this.container) return;

        this.projectId = this.getProjectIdFromUrl();
        this.project = this.findProjectById(this.projectId);

        this.render();
        this.bindEvents();
    },


    bindEvents() {
        if (!this.deleteButton) return;

        this.deleteButton.addEventListener("click", () => {
            this.handleDelete();
        });
    },

    handleDelete() {
        if (!this.project) return;

        const result = confirm(`「${this.project.title}」を削除しますか？`);

        if (!result) return;

        this.deleteProject(this.project.id);

        alert("削除しました");

        location.href = "../../projects.html";
    },

    deleteProject(projectId) {
        const projects = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.projects
        );

        const filteredProjects = projects.filter((project) => {
            return project.id !== projectId;
        });

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.projects,
            filteredProjects
        );
    },
    // URLからプロジェクトIDを取得する役割
    getProjectIdFromUrl() {
        const params = new URLSearchParams(location.search);
        return params.get("id");
    },

    // IDに合うプロジェクトを探す役割
    findProjectById(id) {
        if (!id) return null;

        const projects = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.projects
        );

        return projects.find((project) => project.id === id) || null;
    },

    // 詳細画面を表示する
    render() {
        if (!this.project) {
            this.renderNotFound();
            return;
        }

        this.updateHeader();
        this.updateEditLink();

        this.container.innerHTML = `
            <div class="detail-main">
                ${this.createHeroHTML()}
                ${this.createProgressHTML()}
                ${this.createMemoHTML()}
            </div>

            <aside class="detail-side">
                ${this.createLinkHTML()}
                ${this.createInfoHTML()}
            </aside>
        `;
    },

    // ヘッダーのタイトルを更新
    updateHeader() {
        if (this.titleElement) {
            this.titleElement.textContent = this.project.title || "プロジェクト詳細";
        }
        if (this.leadElement) {
            this.leadElement.textContent = "制作内容・進捗・次にやることを確認しよう。";
        }
    },

    // 編集リンクにIDをつける
    updateEditLink() {
        if (!this.editLink) return;

        this.editLink.href = `../../project-form.html?mode=edit&id=${encodeURIComponent(this.project.id)}`;
    },

    //ヒーロー部分のHTMLを作る
    createHeroHTML() {
        const title = this.escape(this.project.title);
        const type = this.escape(this.project.type || "未設定");
        const status = this.escape(this.project.status || "未設定");
        const tech = this.escape(this.project.tech || "未設定");
        const updatedAt = this.escape(this.project.updatedAt || "未設定");

        return `
            <section class="detail-hero">
                <div class="detail-hero__top">
                    <div>
                        <p class="detail-hero__label">Current Project</p>
                        <h3 class="detail-hero__title">${title}</h3>
                        <p class="detail-hero__text">
                            この制作で使っている技術や進捗をまとめて確認できます。
                        </p>
                    </div>

                    <span class="badge">${status}</span>
                </div>

                <div class="detail-meta-grid">
                    <div class="detail-meta">
                        <p class="detail-meta__label">種類</p>
                        <p class="detail-meta__value">${type}</p>
                    </div>

                    <div class="detail-meta">
                        <p class="detail-meta__label">使用技術</p>
                        <p class="detail-meta__value">${tech}</p>
                    </div>

                    <div class="detail-meta">
                        <p class="detail-meta__label">更新日</p>
                        <p class="detail-meta__value">${updatedAt}</p>
                    </div>
                </div>
            </section>
        `;
    },

    // 今日やったこと・次にやることのHTMLを作る役割
    createProgressHTML() {
        const todayAction = this.escape(this.project.todayAction || "まだ記録がありません。");
        const nextAction = this.escape(this.project.nextAction || "まだ記録がありません。");

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-list-check"></i>
                    進捗メモ
                </h3>

                <div class="progress-list">
                    <div class="progress-item">
                        <div class="progress-item__icon">
                            <i class="fa-solid fa-check"></i>
                        </div>
                        <div>
                            <p class="progress-item__label">今日やったこと</p>
                            <p class="progress-item__text">${todayAction}</p>
                        </div>
                    </div>

                    <div class="progress-item">
                        <div class="progress-item__icon">
                            <i class="fa-solid fa-arrow-right"></i>
                        </div>
                        <div>
                            <p class="progress-item__label">次にやること</p>
                            <p class="progress-item__text">${nextAction}</p>
                        </div>
                    </div>
                </div>
            </section>
        `;
    },

    // メモのHTMLを作る
    createMemoHTML() {
        const memo = this.escape(this.project.memo || "メモはまだありません。");

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-note-sticky"></i>
                    メモ
                </h3>
                <p class="detail-card__body">${memo} </p>
            </section>
        `;
    },

    // URLリンクのHTMLを作る
    createLinkHTML() {
        const githubUrl = this.project.githubUrl;
        const liveUrl = this.project.liveUrl;

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-link"></i>
                    リンク
                </h3>
                
                <div class="link-stack">
                    ${this.createSingleLinkHTML({
                        label: "GitHub",
                        url: githubUrl,
                        icon: "fa-brands fa-github",
                    })}

                    ${this.createSingleLinkHTML({
                        label: "公開URL",
                        url: liveUrl,
                        icon: "fa-solid fa-arrow-up-right-from-square",
                    })}
                </div>
            </section>
        `;
    },

    // 1つ分のリンクHTMLを作る
    createSingleLinkHTML({ label, url, icon}) {
        const safeLabel = this.escape(label);

        if (!url) {
            return `
                <div class="link-card">
                    <div class="link-card__left">
                        <div class="link-card__icon">
                            <i class="${icon}"></i>
                        </div>
                        <div class="link-card__text">
                            <p class="link-card__title">${safeLabel}</p>
                            <p class="link-card__url">未登録</p>
                        </div>
                    </div>
                </div>
            `;
        }

        const safeUrl = this.escape(url);

        return `
            <a class="link-card" href="${safeUrl}" target="_blank" rel="noopener noreferrer">
                <div class="link-card__left">
                    <div class="link-card__icon">
                        <i class="${icon}"></i>
                    </div>
                    <div class="link-card__text">
                        <p class="link-card__title">${safeLabel}</p>
                        <p class="link-card__url">${safeUrl}}</p>
                    </div>
                </div>
                <i class="fa-solid fa-chevron-right"></i>
            </a>
        `;
    },

    // 基本情報のHTMLを作る
    createInfoHTML() {
        const createdAt = this.escape(this.project.createdAt || "未設定");
        const updatedAt = this.escape(this.project.updatedAt || "未設定");
        const id = this.escape(this.project.id);

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-circle-info"></i>
                    基本情報
                </h3>

                <div class="progress-list">
                    <div class="progress-item">
                        <div>
                            <p class="progress-item__label">作成日</p>
                            <p class="progress-item__text">${createdAt}</p>
                        </div>
                    </div>

                    <div class="progress-item">
                        <div>
                            <p class="progress-item__label">更新日</p>
                            <p class="progress-item__text">${updatedAt}</p>
                        </div>
                    </div>

                    <div class="progress-item">
                        <div>
                            <p class="progress-item__label">ID</p>
                            <p class="progress-item__text">${id}</p>
                        </div>
                    </div>
                </div>
            </section>
        `;
    },

    // 見つからない時の表示
    renderNotFound() {
        if (this.titleElement) {
            this.titleElement.textContent = "プロジェクトが見つかりません";
        }

        if (this.leadElement) {
            this.leadElement.textContent = "一覧からもう一度選んでみてね。";
        }
        if (this.editLink) {
            this.editLink.style.display = "none";
        }
        if (this.deleteButton) {
            this.deleteButton.style.display = "none";
        }

        this.container.innerHTML = `
            <div class="empty-card">
                プロジェクト情報が見つかりませんでした。<br>
                <a class="text-link" href="../../projects.html">プロジェクト一覧へ戻る</a>
            </div>
        `;
    },

    // HTMLエスケープする
    escape(value) {
        return window.DevBloomUtils.escapeHTML(value);
    },
};