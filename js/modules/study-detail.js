// 学習メモ詳細・削除の動きをまとめる場所
window.StudyDetailModule = {
    // 初期化
    init() {
        this.container = document.querySelector("#js-study-detail");
        this.titleElement = document.querySelector("#js-study-detail-title");
        this.leadElement = document.querySelector("#js-study-detail-lead");
        this.editLink = document.querySelector("#js-study-edit-link");
        this.deleteButton = document.querySelector("#js-study-delete");

        if (!this.container) return;

        this.studyId = this.getStudyIdFromUrl();
        this.study = this.findStudyById(this.studyId);

        this.render();
        this.bindEvents();
    },

    // URLからプロジェクトIDを取得する役割
    getStudyIdFromUrl() {
        const params = new URLSearchParams(location.search);
        return params.get("id");
    },

    // IDに合うプロジェクトを探す役割
    findStudyById(id) {
        if (!id) return null;

        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        return studies.find((study) => study.id === id) || null;
    },

    bindEvents() {
        if (!this.deleteButton) return;

        this.deleteButton.addEventListener("click", () => {
            this.handleDelete();
        });
    },

    // 詳細画面を表示する
    render() {
        if (!this.study) {
            this.renderNotFound();
            return;
        }

        this.updateHeader();
        this.updateEditLink();

        this.container.innerHTML = `
            <div class="study-detail-main">
                ${this.createHeroHTML()}
                ${this.createMemoHTML()}
                ${this.createTroubleHTML()}
                ${this.createSolutionHTML()}
            </div>

            <aside class="study-detail-side">
                ${this.createReferenceHTML()}
                ${this.createInfoHTML()}
            </aside>
        `;
    },

    // ヘッダーのタイトルを更新
    updateHeader() {
        if (this.titleElement) {
            this.titleElement.textContent = this.study.title || "学習メモ詳細";
        }
        if (this.leadElement) {
            this.leadElement.textContent = "学んだこと・理解度・解決メモを確認しよう。";
        }
    },

    // 編集リンクにIDをつける
    updateEditLink() {
        if (!this.editLink) return;

        this.editLink.href = `../../study-form.html?mode=edit&id=${encodeURIComponent(this.study.id)}`;
    },

    handleDelete() {
        if (!this.study) return;

        const result = confirm(`「${this.study.title}」を削除しますか？`);

        if (!result) return;

        this.deleteStudy(this.study.id);

        alert("削除しました");

        location.href = "../../study.html";
    },

    deleteStudy(studyId) {
        const studies = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.studies
        );

        const filteredStudies = studies.filter((study) => {
            return study.id !== studyId;
        });

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.studies,
            filteredStudies
        );
    },

    //ヒーロー部分のHTMLを作る
    createHeroHTML() {
        const title = this.escape(this.study.title || "無題の学習メモ");
        const category = this.escape(this.study.category || "未設定");
        const level = this.escape(this.study.level || "未設定");
        const updatedAt = this.escape(this.study.updatedAt || "未設定");

        return `
            <section class="study-detail-hero">
                <div class="study-detail-hero__top">
                    <div>
                        <p class="study-detail-hero__label">Learning Note</p>
                        <h3 class="study-detail-hero__title">${title}</h3>
                        <p class="study-detail-hero__text">
                            覚えたいことを、あとで見返せる形で残しています。
                        </p>
                    </div>

                    <span class="badge">${category}</span>
                </div>

                <div class="study-detail-meta">
                    <div class="study-detail-meta__item">
                        <p class="study-detail-meta__label">カテゴリ</p>
                        <p class="study-detail-meta__value">${category}</p>
                    </div>

                    <div class="study-detail-meta__item">
                        <p class="study-detail-meta__label">理解度</p>
                        <p class="study-detail-meta__value">${level}</p>
                    </div>

                    <div class="study-detail-meta__item">
                        <p class="study-detail-meta__label">更新日</p>
                        <p class="study-detail-meta__value">${updatedAt}</p>
                    </div>
                </div>
            </section>
        `;
    },

    // メモのHTMLを作る
    createMemoHTML() {
        const memo = this.escape(this.study.memo || "まだ記録がありません。");

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-book-open"></i>
                    学んだこと
                </h3>
                <p class="detail-card__body">${memo} </p>
            </section>
        `;
    },

    // つまづいたことのHTMLを作る
    createTroubleHTML() {
        const trouble = this.escape(this.study.trouble || "まだ記録がありません。");

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-bug"></i>
                    つまづいたこと
                </h3>
                <p class="detail-card__body">${trouble}</p>
            </section>
        `;
    },

    // 解決方法HTMLを作る
    createSolutionHTML() {
        const solution = this.escape(this.study.solution || "まだ記録がありません。");

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                    解決方法
                </h3>
                <p class="detail-card__body">${solution}</p>
        </section>
        `;
    },

    // 参考URL HTMLを作る
    createReferenceHTML() {
        const url = this.study.referenceUrl;

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-link"></i>
                    参考URL
                </h3>
                <div class="link-stack">
                    ${this.createReferenceLinkHTML(url)}
                </div>
        </section>
        `;
    },

    // 参考URLリンクHTMLを作る役割
    createReferenceLinkHTML(url) {
        if (!url) {
            return `
                <div class="link-card">
                    <div class="link-card__left">
                        <div class="link-card__icon">
                            <i class="fa-solid fa-link"></i>
                        </div>

                        <div class="link-card__text">
                            <p class="link-card__title">参考リンク</p>
                            <p class="link-card__url">未登録</p>
                        </div>
                    </div>
                <div>
            `;
        }

        const safeUrl = this.escape(url);

        return `
            <a class="link-card" href="${safeUrl}" target="_blank" rel="noopener noreferrer">
                <div class="link-card__left">
                    <div class="link-card__icon">
                        <i class="fa-solid fa-link"></i>
                    </div>

                    <div class="link-card__text">
                        <p class="link-card__title">参考リンク</p>
                        <p class="link-card__url">未登録</p>
                    </div>
                </div>
            </a>
        `;
    },

    // 基本情報のHTMLを作る
    createInfoHTML() {
        const createdAt = this.escape(this.study.createdAt || "未設定");
        const updatedAt = this.escape(this.study.updatedAt || "未設定");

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
                </div>
            </section>
        `;
    },
    // 見つからない時の表示
    renderNotFound() {
        if (this.titleElement) {
            this.titleElement.textContent = "学習メモが見つかりません";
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
                学習メモが見つかりませんでした。<br>
                <a class="text-link" href="../../study.html">学習メモ一覧へ戻る</a>
            </div>
        `;
    },

    // HTMLエスケープする
    escape(value) {
        return window.DevBloomUtils.escapeHTML(value);
    },
};