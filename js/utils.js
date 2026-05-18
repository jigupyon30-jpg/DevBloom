// 日付整形・ID生成・HTMLエスケープなど共通処理をまとめる場所
window.DevBloomUtils = {
    //今日の日付キーを作る
    getTodayKey() {
        const date = new Date();
        return this.formatDateKey(date);
    },

    // Dateを yyyy-mm-ddに変換する
    formatDateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    },

    // 画面表示用の日付を作る
    formatDisplayDate(date = new Date()) {
        return new Intl.DateTimeFormat("js-JP", {
            month: "long",
            day: "numeric",
            weekday: "short",
        }).format(date);
    },

    // IDを作る
    createId(prefix = "id") {
        return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    },

    // タグ文字列を配列化する役割
    parseTags(tagText) {
        if (!tagText) return [];

        return tagText
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean);
    },

    // HTMLとして表示しても危なくない文字に変換する
    escapeHTML(value) {
        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    },
};