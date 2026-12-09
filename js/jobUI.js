// This section converts the JavaScript job objects into HTML elements
import { showGitHubRecommendations } from "./gitHubUI.js";
import { saveJob } from "./savedJobs.js"

const resultsConstainer = document.querySelector("#job-results");

export function renderJobs(jobs, userSkills) {
    const savedSkillNames = userSkills.map((skill) =>
        skill.toLowerCase()
    );
    // Removing cards from previous searches
    resultsConstainer.replaceChildren();

    // Display a message when there are no results
    if (jobs.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No matching jobs found.";
        resultsConstainer.append(message);
        return;
    }

    // Creating one card for each job in the array
    // We will use textContent for security reasons since the info is coming from an external source
    jobs.forEach((job) => {
        const card = document.createElement("article");
        card.classList.add("job-card");

        // Job Title
        const title = document.createElement("h3");
        title.textContent = job.title || "Untitled position";

        // Company name
        const company = document.createElement("p");
        company.classList.add("job-company");
        company.textContent = job.company || "Company not provided";

        // Candidate location
        const location = document.createElement("p");
        location.textContent =
            `Location: ${job.location || "Not specified"}`;

        // Salary 
        const salary = document.createElement("p");
        salary.textContent =
            `Salary: ${job.salary || "Not listed"}`;

        // Technologies detected in the job description
        const detected = job.detectedTechnologies ?? [];

        // Creating element to display detected technologies
        const technologies = document.createElement("p");
        technologies.classList.add("job-technologies");

        technologies.textContent = detected.length > 0
            ? `Technologies mentioned: ${detected.join(", ")}`
            : "Technologies mentioned: None detected";

        // Creating a section for the skill comparison
        const comparison = document.createElement("div");
        comparison.classList.add("skill-comparison");

        if (detected.length === 0) {
            // Nothing to compare when no technologies are detected
            comparison.textContent =
                "No detected technologies to compare.";
        } else if (userSkills.length === 0) {
            // Ask the user to create a skills profile
            comparison.textContent =
                "Add skills to your profile to see a comparison.";
        } else {
            // Keep technologies found in the user's profile
            const matched = detected.filter((technology) =>
                savedSkillNames.includes(technology.toLowerCase())
            );

            // Keep technologies not listed in the user's profile
            const notListed = detected.filter((technology) =>
                !savedSkillNames.includes(technology.toLowerCase())
            );

            // Displaying the number of technologies matched
            const summary = document.createElement("p");
            summary.textContent =
                `${matched.length} of ${detected.length} mentioned technologies are listed in your profile.`;

            // DIsplaying technologies that appear inboth arrays
            const matches = document.createElement("p");
            matches.textContent =
                `In your profile: ${matched.join(", ") || "None"}`;

            // Display technologies absent from the saved profile
            const gaps = document.createElement("p");
            gaps.textContent =
                `Not listed in your profile: ${notListed.join(", ") || "None"}`;

            comparison.append(summary, matches, gaps);

            // Offer learning projects for up to two technologies
            // that are not listed in the user's profile
            notListed.slice(0, 2).forEach((skill) => {

                // Creating a button for this technology
                const learnButton = document.createElement("button");

                learnButton.type = "button";
                learnButton.textContent = `Find GitHub projects for ${skill}`;
                learnButton.classList.add("learn-button");

                // Searching GitHub when the user clicks the button
                learnButton.addEventListener("click", () => {
                    showGitHubRecommendations(skill);
                });

                // Displaying the button inside the skills comparison
                comparison.append(learnButton);
            });


        }

        // Adding the job information and card comparison to the card
        card.append(
            title,
            company,
            location,
            salary,
            technologies,
            comparison
        );

        // Creating external link when a valid HTTP URL exists
        if (job.url) {
            try {
                const url = new URL(job.url);

                if (url.protocol === "https:") {
                    const link = document.createElement("a");

                    link.href = url.href;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.textContent = "View original listing";
                    link.classList.add("job-link");

                    link.setAttribute(
                        "aria-label",
                        `View original listing for ${job.title}`
                    );

                    // Adding the link to the card
                    card.append(link);
                }
            } catch {
                // Skip missing or invalid URLs
            }
        }

        // Creting the button to save the job listing
        const saveButton = document.createElement("button");

        saveButton.type = "button";
        saveButton.textContent = "Save job";
        saveButton.classList.add("save-job-button");

        // Storing the selected job
        saveButton.addEventListener("click", () => {
            saveJob(job);

            // Showing the saved jobs section to user
            document.querySelector("#saved-jobs").scrollIntoView();
        });

        // Adding the button to the job card
        card.append(saveButton);

        // Display the completed card
        resultsConstainer.append(card);
    });
}