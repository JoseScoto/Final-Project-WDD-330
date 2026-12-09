// This section coordinates the search, filtering and UI updates
import { getJobs } from "./jobApi.js";
import { renderJobs } from "./jobUI.js";
import { matchesLocation } from "./locationFilter.js";
import { initSkillsForm, getUserSkills } from "./skills.js";
import { initSavedJobs } from "./savedJobs.js";

const searchForm = document.querySelector("#job-search-form");
const jobStatus = document.querySelector("#job-status");
const jobResults = document.querySelector("#job-results");

initSkillsForm();
initSavedJobs();

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // To prevent HTML form reloading the page

  const formData = new FormData(searchForm);

  const query = String(formData.get("query") ?? "")
    .trim()
    .toLowerCase();

  const technology = String(
    formData.get("technology") ?? "all" // Selects the value from the form field
  ).toLowerCase();

  const locationPreference = String(
    formData.get("location") ?? "all"
  ).toLocaleLowerCase();

  jobStatus.textContent = "Loading jobs...";
  jobResults.replaceChildren(); // Removes old cards every new search

  try {
    const jobs = await getJobs();

    // Filtering only the jobs that satisfy our condition
    const matchingJobs = jobs.filter((job) => {
      // Converting job title to lowercase
      const title = job.title.toLowerCase();

      // Converting all technology tags to lowercase
      const tags = job.tags.map((tag) =>
        tag.toLowerCase()
      );

      // Checking if the job matches the keyword
      const keywordMatches =
        query === "" ||
        title.includes(query) ||
        tags.some((tag) => tag.includes(query));

      // Checking if the job matches the technology
      const technologyMatches =
        technology === "all" ||
        title.includes(technology) ||
        tags.some((tag) => tag.includes(technology));

      // Checking the job's location against the preference
      const locationMatches = matchesLocation(
        job.location,
        locationPreference
      );

      // We keep the job only if both conditions are true
      return keywordMatches && technologyMatches && locationMatches;
    });

    // Getting the skills currently saved in the user's profile
    const userSkills = getUserSkills();

    // Sending the matching jobs and user skills to the UI
    renderJobs(matchingJobs, userSkills);

    const resultLabel =
      locationPreference === "all"
        ? "matching jobs found."
        : "potential location matches found. Verify eligibility in each listing."

    jobStatus.textContent =
      `${matchingJobs.length} ${resultLabel}`;

  } catch (error) {
    console.error("Job search failed:", error);

    jobStatus.textContent =
      "Unable to load jobs. Please try again later.";
  }

});
