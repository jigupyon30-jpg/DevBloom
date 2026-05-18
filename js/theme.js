// ダークモード切り替え
window.ThemeModule = {
    init() {
        this.button = document.querySelector("#js-theme-toggle");

        this.applySavedTheme();

        if (!this.button) return;

        this.bindEvents();
        this.updateButtonText();
    },

    bindEvents() {
        this.button.addEventListener("click", () => {
            this.toggleTheme();
        });
    },

    // テーマ切り替え
    toggleTheme() {
        const currentTheme =
            document.documentElement.dataset.theme;

        const nextTheme =
            currentTheme === "dark"
                ? "light"
                : "dark";
        document.documentElement.dataset.theme = nextTheme;

        localStorage.setItem(
            "dev_bloom_theme",
            nextTheme
        );

        this.updateButtonText();
    },

    //保存済みテーマ適用
    applySavedTheme() {
        const savedTheme =
            localStorage.getItem("dev_bloom_theme");

        if (!savedTheme) return;

        document.documentElement.dataset.theme =
            savedTheme;
    },

    // ボタン表示更新
    updateButtonText() {
        if (!this.button) return;

        const isDark =
            document.documentElement.dataset.theme === "dark";

        this.button.innerHTML = isDark
            ? `
                <i class="fa-solid fa-sun"></i>
                <span>Light Mode</span>
            `
            : `
                <i class="fa-solid fa-moon"></i>
                <span>Dark Mode</span>
            `;
    },
};