/*
 * This module searches public GitHub repositories.
 * We use it to find projects related to technologies
 * not listed in the user's skills profile.
 */

// Saving the results temporarily to avoid repeating the same API request
const cachedResults = {};

export async function searchLearningRepositories(skill) {

    // Reusing the results if this technology was already searched
    if (cachedResults[skill]) {
        return cachedResults[skill];
    }

    // Searching repositories mentioning the technology and tutorials
    const query = `${skill} tutorial in:name,description`;

    // Encoding the query so spaces and special characters work in a URL
    const encodedQuery = encodeURIComponent(query);

    // Requesting only five repositories, sorted by GitHub stars
    const url =
        `https://api.github.com/search/repositories?q=${encodedQuery}&sort=stars&order=desc&per_page=5`;

    const response = await fetch(url, {
        headers: {
            Accept: "application/vnd.github+json"
        }
    });

    // GitHub may temporarily limit unauthenticated requests
    if (response.status === 403 || response.status === 429) {
        throw new Error("GitHub search is temporarily limited. Try again later.");
    }

    // Stop if the API request was unsuccessful
    if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
    }

    // Converting the response body from JSON into JavaScript data
    const data = await response.json();

    if (!Array.isArray(data.items)) {
        throw new Error("Unexpected GitHub API response.");
    }

    // Keeping only the repository information our app needs
    const repositories = data.items.map((repo) => ({
        name: repo.full_name,
        description: repo.description || "No description provided.",
        url: repo.html_url,
        stars: repo.stargazers_count
    }));

    // Storing the results in memory for repeated searches on this page
    cachedResults[skill] = repositories;

    return repositories;
}
