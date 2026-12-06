/*
 * This module displays GitHub repositories on the webpage.
 */

import { searchLearningRepositories } from "./gitHubApi.js";

const learningSection = document.querySelector("#learning");
const githubStatus = document.querySelector("#github-status");
const githubResults = document.querySelector("#github-results");

export async function showGitHubRecommendations(skill) {

  // Moving the page to the Learning Projects section
  learningSection.scrollIntoView();

  // Clearing old results and show a loading message
  githubResults.replaceChildren();
  githubStatus.textContent = `Searching GitHub for ${skill} projects...`;

  try {
    // Getting repositories from our GitHub API module
    const repositories = await searchLearningRepositories(skill);

    // Handling searches without results
    if (repositories.length === 0) {
      githubStatus.textContent =
        `No learning repositories found for ${skill}.`;
      return;
    }

    // Telling the user what was found
    githubStatus.textContent =
      `${repositories.length} GitHub repositories found for ${skill}. Review each project before using it.`;

    // Creating one card for every repository
    repositories.forEach((repo) => {
      const card = document.createElement("article");
      card.classList.add("repo-card");

      // Repository name
      const name = document.createElement("h3");
      name.textContent = repo.name;

      // Repository description
      const description = document.createElement("p");
      description.textContent = repo.description;

      // Number of GitHub stars
      const stars = document.createElement("p");
      stars.textContent = `GitHub stars: ${repo.stars}`;

      // Adding the repository details to the card
      card.append(name, description, stars);

      // Creating a link to the original GitHub repository
      if (repo.url.startsWith("https://github.com/")) {
        const link = document.createElement("a");

        link.href = repo.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "View repository";
        link.classList.add("repo-link");

        card.append(link);
      }

      // Displaying the completed repository card
      githubResults.append(card);
    });

  } catch (error) {
    // Displaying an error if GitHub couldn't return data
    console.error("GitHub search failed:", error);

    githubStatus.textContent = error.message;
  }
}
