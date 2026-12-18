document.addEventListener("DOMContentLoaded", () => {
    const projectList = document.getElementById("projects");
    const projectTotal = document.getElementById("project-total");
    if (!projectList) {
        return;
    }

    function syncProjectCount() {
        const projectCount = projectList.querySelectorAll(".project-card").length;
        const storedCount = localStorage.getItem("projectsCount");
        if (storedCount !== String(projectCount)) {
            localStorage.setItem("projectsCount", String(projectCount));
        }
        if (projectTotal) {
            projectTotal.textContent = `${projectCount} ${projectCount === 1 ? "project" : "projects"}`;
        }
    }

    syncProjectCount();
    new MutationObserver(syncProjectCount).observe(projectList, {
        childList: true,
        subtree: true
    });

    document.querySelectorAll("[data-case-toggle]").forEach((toggle) => {
        const card = toggle.closest(".project-card");
        const label = toggle.querySelector("span");
        const icon = toggle.querySelector("i");

        if (!card || !label || !icon) {
            return;
        }

        toggle.addEventListener("click", () => {
            card.classList.add("case-interacted");
            const isOpen = card.classList.toggle("is-open");
            toggle.setAttribute("aria-pressed", String(isOpen));
            label.textContent = isOpen ? "Close case" : "Open case";
            icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-arrow-up-right-from-square";
        });
    });
});
