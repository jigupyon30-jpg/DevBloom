// つまづきログ詳細・削除の動きをまとめる場所
window.TroubleDetailModule = {
    // 初期化
    init() {
        this.container = document.querySelector("#js-trouble-detail");
        this.titleElement = document.querySelector("#js-trouble-detail-title");
        this.leadElement = document.querySelector("#js-trouble-detail-lead");
        this.editLink = document.querySelector("#js-trouble-edit-link");
        this.deleteButton = document.querySelector("#js-trouble-delete");

        if (!this.container) return;

        this.troubleId = this.getTroubleIdFromUrl();
        this.trouble = this.findTroubleById(this.troubleId);

        this.render();
        this.bindEvents();
    },

    // URLからプロジェクトIDを取得する役割
    getTroubleIdFromUrl() {
        const params = new URLSearchParams(location.search);
        return params.get("id");
    },

    // IDに合うプロジェクトを探す役割
    findTroubleById(id) {
        if (!id) return null;

        const troubles = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.troubles
        );

        return troubles.find((trouble) => trouble.id === id) || null;
    },

    bindEvents() {
        if (!this.deleteButton) return;

        this.deleteButton.addEventListener("click", () => {
            this.handleDelete();
        });
    },

    // 詳細画面を表示する
    render() {
        if (!this.trouble) {
            this.renderNotFound();
            return;
        }

        this.updateHeader();
        this.updateEditLink();

        this.container.innerHTML = `
            <div class="trouble-detail-main">
                ${this.createHeroHTML()}
                ${this.createErrorHTML()}
                ${this.createCauseHTML()}
                ${this.createSolutionHTML()}
                ${this.createMemoHTML()}
            </div>

            <aside class="trouble-detail-side">
                ${this.createInfoHTML()}
            </aside>
        `;
    },

    // ヘッダーのタイトルを更新
    updateHeader() {
        if (this.titleElement) {
            this.titleElement.textContent = this.trouble.title || "つまづきログ詳細";
        }
        if (this.leadElement) {
            this.leadElement.textContent = "エラー内容・原因・解決方法を確認しよう。";
        }
    },

    // 編集リンクにIDをつける
    updateEditLink() {
        if (!this.editLink) return;

        this.editLink.href = `../../trouble-form.html?mode=edit&id=${encodeURIComponent(this.trouble.id)}`;
    },

    handleDelete() {
        if (!this.trouble) return;

        const result = confirm(`「${this.trouble.title}」を削除しますか？`);

        if (!result) return;

        this.deleteTrouble(this.trouble.id);

        alert("削除しました");

        location.href = "../../trouble.html";
    },

    deleteTrouble(troubleId) {
        const troubles = window.DevBloomStorage.get(
            window.DevBloomStorage.keys.troubles
        );

        const filteredTroubles = troubles.filter((trouble) => {
            return trouble.id !== troubleId;
        });

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.troubles,
            filteredTroubles
        );
    },

    //ヒーロー部分のHTMLを作る
    createHeroHTML() {
        const title = this.escape(this.trouble.title || "無題のログ");
        const category = this.escape(this.trouble.category || "未設定");
        const updatedAt = this.escape(this.trouble.updatedAt || "未設定");

        return `
            <section class="trouble-detail-hero">
                <div class="trouble-detail-hero__top">
                    <div>
                        <p class="trouble-detail-hero__label">Trouble Log</p>
                        <h3 class="trouble-detail-hero__title">${title}</h3>
                        <p class="trouble-detail-hero__text">
                            つまずいた原因と解決方法を、次の自分のために残しています。
                        </p>
                    </div>

                    <span class="badge">${category}</span>
                </div>

                <div class="trouble-detail-meta">
                    <div class="trouble-detail-meta__item">
                        <p class="trouble-detail-meta__label">カテゴリ</p>
                        <p class="trouble-detail-meta__value">${category}</p>
                    </div>

                    <div class="trouble-detail-meta__item">
                        <p class="trouble-detail-meta__label">更新日</p>
                        <p class="trouble-detail-meta__value">${updatedAt}</p>
                    </div>

                    <div class="trouble-detail-meta__item">
                        <p class="trouble-detail-meta__label">種類</p>
                        <p class="trouble-detail-meta__value">つまづきログ</p>
                    </div>
                </div>
            </section>
        `;
    },

    // エラー内容HTML
    createErrorHTML() {
        const error = this.escape(this.trouble.error || "エラー内容は未登録です。");

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    エラー内容
                </h3>
                <p class="code-box">${error} </p>
            </section>
        `;
    },

    // 原因HTML
    createCauseHTML() {
        const cause = this.escape(this.trouble.cause || "原因はまだ記録されていません。");

        return `
            <section class="detail-card">
                <h3 class="detail-card__title">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    原因
                </h3>
                <p class="detail-card__body">${cause} </p>
            </section>
        `;
    },

    // メモのHTMLを作る
    createMemoHTML() {
        const memo = this.escape(this.trouble.memo || "まだメモがありません。");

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

    // 解決方法HTMLを作る
    createSolutionHTML() {
        const solution = this.escape(this.trouble.solution || "解決方法はまだ記録されていません。");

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

    // 基本情報のHTMLを作る
    createInfoHTML() {
        const createdAt = this.escape(this.trouble.createdAt || "未設定");
        const updatedAt = this.escape(this.trouble.updatedAt || "未設定");
        const id = this.escape(this.trouble.id || "未設定");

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
            this.titleElement.textContent = "つまづきログが見つかりません";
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
                つまずきログが見つかりませんでした。<br>
                <a class="text-link" href="../../trouble.html">つまずきログ一覧へ戻る</a>
            </div>
        `;
    },

    // HTMLエスケープする
    escape(value) {
        return window.DevBloomUtils.escapeHTML(value);
    },
};