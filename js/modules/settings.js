// データのエクスポート・インポートを管理する
window.SettingsModule = {
    init() {
        this.exportButton = document.querySelector("#js-export-data");
        this.importInput = document.querySelector("#js-import-file");
        this.clearButton = document.querySelector("#js-clear-data");
        this.toast = document.querySelector("#js-toast");

        console.log("export:", this.exportButton);
        console.log("clear:", this.clearButton);
        console.log("export:", this.importInput);

        this.bindEvents();
    },

    // イベントを登録
    bindEvents() {
        if (this.exportButton) {
            this.exportButton.addEventListener("click", () => {
                this.exportData();
            });
        }

        if (this.importInput) {
            this.importInput.addEventListener("change", () => {
                this.importData(event);
            });
        }

        if (this.clearButton) {
            this.clearButton.addEventListener("click", () => {
                this.clearData();
            });
        }
    },

    // データを書き出す
    exportData() {
        const backupData = {
            app: "Dev Bloom",
            version: "1.0.0",
            exportedAt: new Date().toISOString(),

            data: {
                projects: window.DevBloomStorage.get(
                    window.DevBloomStorage.keys.projects
                ),

                studies: window.DevBloomStorage.get(
                    window.DevBloomStorage.keys.studies
                ),

                troubles: window.DevBloomStorage.get(
                    window.DevBloomStorage.keys.troubles
                ),

                logs: window.DevBloomStorage.get(
                    window.DevBloomStorage.keys.logs
                ),

                tags: window.DevBloomStorage.get(
                    window.DevBloomStorage.keys.tags
                ),

                theme: localStorage.getItem("dev_bloom_theme") || "light",
            },
        };

        const json = JSON.stringify(backupData, null, 2);
        const blob = new Blob([json], {
            type: "application/json",
        });

        const url = URL.createObjectURL(blob);

        const fileName = `dev-bloom-backup-${this.getTodayFileName()}.json`;

        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();

        URL.revokeObjectURL(url);
        this.showToast("エクスポートしました ✨");
    },

    // データを読み込む
    importData(event) {
        const file = event.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.addEventListener("load", () => {
            try {
                const parsedData = JSON.parse(reader.result);

                if (!this.isValidBackupData(parsedData)) {
                    alert("Dev Bloomのバックアップファイルではありません");
                    return;
                }

                const result = confirm(
                    "現在のデータを読み込んだデータで上書きします。よろしいですか？"
                );

                if (!result) return;

                this.restoreData(parsedData.data);

                this.showToast("インポートしました ✨");

                setTimeout(() => {
                    location.href = "../../index.html";
                }, 700);
            } catch (error) {
                console.error(error);
                alert("JSONファイルの読み込みに失敗しました");
            }
        });

        reader.readAsText(file);

        event.target.value = "";
    },

    // バックアップ形式を確認する
    isValidBackupData(data) {
        return (
            data &&
            data.app === "Dev Bloom" &&
            data.data &&
            Array.isArray(data.data.projects) &&
            Array.isArray(data.data.studies) &&
            Array.isArray(data.data.troubles) &&
            Array.isArray(data.data.logs) &&
            Array.isArray(data.data.tags) 
        );
    },

    // 読み込んだデータを復元する
    restoreData(data) {
        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.projects,
            data.projects
        );

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.studies,
            data.studies
        );

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.troubles,
            data.troubles
        );

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.logs,
            data.logs
        );

        window.DevBloomStorage.set(
            window.DevBloomStorage.keys.tags,
            data.tags
        );

        if (data.theme) {
            localStorage.setItem("dev_bloom_theme", data.theme);
        }
    },

    // Dev Bloomの全データを削除する
    clearData() {
        const result = confirm(
            "Dev Bloomの全データを削除します。先にエクスポートしておくと安心です。削除しますか？"
        );

        if (!result) return;

        Object.values(window.DevBloomStorage.keys).forEach((key) => {
            localStorage.removeItem(key);
        });

        localStorage.removeItem("dev_bloom_theme");

        this.showToast("削除しました");

        setTimeout(() => {
            location.href = "../../index.html";
        }, 700);
    },

    // ファイル名用の日付を作る
    getTodayFileName() {
        const date = new Date();

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}${month}${day}`;
    },

    // トーストを表示する
    showToast(message) {
        if (!this.toast) return;

        this.toast.textContent = message;
        this.toast.classList.add("is-show");

        setTimeout(() => {
            this.toast.classList.remove("is-show");
        }, 1200);
    },
};