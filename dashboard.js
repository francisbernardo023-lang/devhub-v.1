document.addEventListener("DOMContentLoaded", () => {
    const logoutButton = document.querySelector(".logout-btn");
    const projectCount = document.getElementById("active-projects-count");
    const projectCountNote = document.querySelector(".project-card .card-note");
    const bugCount = document.getElementById("bug-count");
    const bugCountNote = document.getElementById("bug-count-note");

    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("isLoggedIn");
        window.location.href = "log in.html";
    });

    function updateClock() {
        const now = new Date();
        const currentTime = document.getElementById("current-time");
        const currentDate = document.getElementById("current-date");
        const greetingText = document.getElementById("greeting-text");
        const greetingEmoji = document.getElementById("greeting-emoji");
        const hour = now.getHours();

        currentTime.textContent = new Intl.DateTimeFormat(undefined, {
            hour: "numeric",
            minute: "2-digit"
        }).format(now);
        currentDate.textContent = new Intl.DateTimeFormat(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        }).format(now);
        currentTime.dateTime = now.toISOString();
        currentDate.dateTime = now.toISOString();

        if (hour < 12) {
            greetingText.textContent = "Good morning";
            greetingEmoji.textContent = " ☀️";
        } else if (hour < 18) {
            greetingText.textContent = "Good afternoon";
            greetingEmoji.textContent = " 🌤️";
        } else {
            greetingText.textContent = "Good evening";
            greetingEmoji.textContent = " 🌙";
        }

        window.setTimeout(updateClock, (60 - now.getSeconds()) * 1000 - now.getMilliseconds());
    }

    function updateProjectCount(count) {
        projectCount.textContent = String(count);
        projectCountNote.innerHTML = '<span class="mini-dot violet-dot"></span> Count from your project list';
    }

    function loadStoredProjectCount() {
        const storedCount = localStorage.getItem("projectsCount");
        if (storedCount === null) {
            projectCount.textContent = "—";
            projectCountNote.textContent = "Open Projects to sync the count";
            return;
        }

        const count = Number(storedCount);
        if (!Number.isInteger(count) || count < 0) {
            console.error("The saved project count is invalid:", storedCount);
            projectCount.textContent = "—";
            projectCountNote.textContent = "Project count unavailable";
            return;
        }

        updateProjectCount(count);
    }

    async function refreshProjectCountFromPage() {
        if (window.location.protocol === "file:") {
            return;
        }

        try {
            const response = await fetch(new URL("projects.html", window.location.href));
            if (!response.ok) {
                throw new Error(`Could not load projects.html (${response.status}).`);
            }

            const projectsPage = new DOMParser().parseFromString(await response.text(), "text/html");
            const projectList = projectsPage.querySelector("#projects");
            if (!projectList) {
                throw new Error("The project list was not found in projects.html.");
            }

            const count = projectList.querySelectorAll(".project-card").length;
            localStorage.setItem("projectsCount", String(count));
            updateProjectCount(count);
        } catch (error) {
            console.error("Could not refresh the project count from projects.html:", error);
        }
    }

    function updateBugCount() {
        const storedBugs = localStorage.getItem("devhub_bugs");
        let bugs = [];

        if (storedBugs) {
            try {
                bugs = JSON.parse(storedBugs);
                if (!Array.isArray(bugs)) {
                    throw new TypeError("Saved bug data must be an array.");
                }
            } catch (error) {
                console.error("Could not read the saved bug list:", error);
                bugCount.textContent = "—";
                bugCountNote.innerHTML = '<span class="mini-dot amber-dot"></span> Bug data unavailable';
                return;
            }
        }

        const openBugs = bugs.filter((bug) => bug && bug.status === "Open").length;
        bugCount.textContent = String(openBugs);
        bugCountNote.innerHTML = openBugs === 0
            ? '<span class="mini-dot amber-dot"></span> No open bugs reported'
            : '<span class="mini-dot amber-dot"></span> Needs a closer look';
    }

    updateClock();
    loadStoredProjectCount();
    updateBugCount();
    refreshProjectCountFromPage();

    window.addEventListener("focus", loadStoredProjectCount);
    window.addEventListener("storage", (event) => {
        if (event.key === "projectsCount") {
            loadStoredProjectCount();
        } else if (event.key === "devhub_bugs") {
            updateBugCount();
        }
    });
});
