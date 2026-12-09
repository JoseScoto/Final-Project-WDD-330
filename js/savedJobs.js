// This module handles the saving, diplaying and removal of jobs

const STORAGE_KEY = "coi_saved_jobs";
let savedJobs = [];

// Loading the previously saved jobs when the application starts
export function initSavedJobs() {

    try {
        const storedJobs = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (Array.isArray(storedJobs)) {
            savedJobs = storedJobs;
        }

    } catch {
        // Starting with an empty array if stored data is not valid
        savedJobs = [];
    }

    // Displaying saved jobs without requiring a new search
    renderSavedJobs();
}

function renderSavedJobs() {
    const container = document.querySelector("#saved-jobs-list");
    container.replaceChildren();

    if (savedJobs.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No saved jobs yet.";
        container.append(message);
        return;
    }

    savedJobs.forEach((job, index) => {
        const card = document.createElement("article");
        card.classList.add("job-card");

        const title = document.createElement("h3");
        title.textContent = job.title || "Untitled position";

        const company = document.createElement("p");
        company.classList.add("job-company");
        company.textContent = job.company || "Company not provided";

        const location = document.createElement("p");
        location.textContent = `Location: ${job.location || "Not specified"}`;

        const salary = document.createElement("p");
        salary.textContent = `Salary: ${job.salary || "Not listed"}`;

        const technologies = document.createElement("p");
        technologies.textContent = `Tecnologies: ${job.detectedTechnologies?.join(", ") || "Not listed"}`;

        card.append(title, company, location, salary, technologies);

        // Adding the link when the URL is valid
        let listingUrl;

        try {
            const url = new URL(job.url);

            if (url.protocol === "https:") {
                listingUrl = url.href;
            }
        } catch {
            // Missing or invalid URL
        }

        if (listingUrl) {
            const link = document.createElement("a");
            link.href = listingUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "View original listing";
            link.classList.add("job-link");

            card.append(link);
        } else {
            const message = document.createElement("p");
            message.textContent = "Original listing link unavailable.";
            card.append(message);
        }

        // Option to remove the saved job
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove job";
        removeButton.classList.add("remove-saved-job");
        removeButton.setAttribute(
            "aria-label",
            `Remove ${job.title || "saved job"}`
        );

        removeButton.addEventListener("click", () => {
            savedJobs.splice(index, 1);

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(savedJobs)
            );

            renderSavedJobs();
        });

        card.append(removeButton);

        container.append(card);
    });
}

export function saveJob(job) {
    const alreadySaved = savedJobs.some(
        (saveJob) => saveJob.id === job.id
    );

    const status = document.querySelector("#saved-jobs-status");

    if (alreadySaved) {
        status.textContent = "This job is already saved.";
        return;
    }

    savedJobs.push(job);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedJobs));
    renderSavedJobs();

    status.textContent = "Job saved.";
}