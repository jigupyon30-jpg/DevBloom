// localStorageへの保存・取得をまとめる場所
window.DevBloomStorage = {
    keys: {
        projects: "dev_bloom_projects",
        studies: "dev_bloom_studies",
        logs: "dev_bloom_logs",
        troubles: "dev_bloom_troubles",
        tags: "dev_bloom_tags",
        theme: "dev_bloom_theme",
    },

    // データを取得
    get(key) {
        const rawData = localStorage.getItem(key);

        if (!rawData) {
            return [];
        }

        try {
            return JSON.parse(rawData);
        } catch (error) {
            console.error("localStorageの読み込みに失敗しました", error);
            return [];
        }
    },

    // データを保存
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    // 初回表示用のサンプルデータを入れる
    seedDemoData() {
        const projects = this.get(this.keys.projects);
        const studies = this.get(this.keys.studies);
        const logs = this.get(this.keys.logs);

        if (projects.length || studies.length || logs.length) {
            return;
        }

        const today = window.DevBloomUtils.getTodayKey();

        this.set(this.keys.projects, [
            {
                id: "project-1",
                title: "推し活まとめサイト",
                type: "Webサイト",
                status: "実装中",
                nextActions: "カード一覧のレスポンシブ調整",
                updatedAt: today,
            },
            {
                id: "project-2",
                title: "学習記録アプリ",
                type: "Webアプリ",
                status: "設計中",
                nextActions: "ホーム画面のHTML/CSS作成",
                updatedAt: today,
            },
        ]);

        this.set(this.keys.studies, [
            {
                id: "study-1",
                title: "JavaScriptのDOM操作",
                category: "JavaScript",
                level: "少しわかる",
                memo: "querySelectorとaddEventListenerを復習する",
                updatedAt: today,
            },
            {
                id: "study-2",
                title: "CSS Grid",
                category: "CSS",
                level: "使える",
                memo: "カードレイアウトで使う",
                updatedAt: today,
            },
            {
                id: "study-3",
                title: "localStorage",
                category: "JavaScript",
                level: "まだ不安",
                memo: "保存・取得・JSON変換を整理する",
                updatedAt: today,
            },
        ]);

        this.set(this.keys.logs, [
            {
                id: "log-1",
                title: "ホーム画面のレイアウトを作成",
                type: "実装",
                date: today,
            },
            {
                id: "log-2",
                title: "Appleっぽい余白とカードUIを調整",
                type: "デザイン",
                date: today,
            },
        ]);
    },
};