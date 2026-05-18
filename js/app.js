// ページごとの初期化を管理する場所
document.addEventListener("DOMContentLoaded", initApp);

// アプリ全体を起動する役割
function initApp() {
    
    // theme
    window.ThemeModule.init();
    
    const page = document.body.dataset.page;

    if (page === "dashboard") {
        window.DashboardModule.init();
    }

    if (page === "projects") {
        window.ProjectsModule.init();
    }

    if (page === "project-form") {
        window.ProjectFormModule.init();
    }

    if (page === "project-detail") {
        window.ProjectDetailModule.init();
    }
    
    if (page === "study") {
        window.StudyModule.init();
    }

    if (page === "study-form") {
        window.StudyFormModule.init();
    }

    if (page === "study-detail") {
        window.StudyDetailModule.init();
    }

    if (page === "calendar") {
        window.CalendarModule.init();
    }

    if (page === "trouble") {
        window.TroubleModule.init();
    }

    if (page === "trouble-form") {
        window.TroubleFormModule.init();
    }
    if (page === "trouble-detail") {
        window.TroubleDetailModule.init();
    }

    if (page === "settings") {
        window.SettingsModule.init();
    }
}