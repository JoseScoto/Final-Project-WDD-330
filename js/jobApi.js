// This section retrieves and prepares job data

import { findTechnologies } from "./technologyDictionary.js";

const API_URL = "https://remotive.com/api/remote-jobs?category=software-dev&limit=100";

const CACHE_KEY = "coi_jobs_v2";
const CACHE_DURATION = 12 * 60 * 60 * 1000;

// Converting an HTML job description into plain text
function htmlTotext(html) {
    // Using the built-in of the browser to read the HTML
    const parser = new DOMParser();

    // Creating a separate document from the description
    const document = parser.parseFromString(
        String(html ?? ""),
        "text/html"
    );

    // Removing script and style elements from the parsed document
    document.querySelectorAll("script", "style").forEach((element) => {
        element.remove();
    });

    // Returning only the readable text
    return document.body.textContent ?? "";
}

export async function getJobs() {
    // Step 1: Check if we have recent data
    const savedData = localStorage.getItem(CACHE_KEY);

    if (savedData) {
        try {
            const cache = JSON.parse(savedData);

            if (
                Date.now() - cache.savedAt < CACHE_DURATION &&
                Array.isArray(cache.jobs)
            ) {
                return cache.jobs;
            }
        } catch {
            localStorage.removeItem(CACHE_KEY);
        }
    }

    // Step 2: Request new data if the cache is missing
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error(`Remotive API error: ${response.status}`);
    }

    // Step 3: Convert the JSON response to a JavaScript object
    const data = await response.json();

    if (!Array.isArray(data.jobs)) {
        throw new Error("Unexpected API response format");
    }

    // Step 4: Keep the properties the app needs
    const jobs = data.jobs.map((job) => {

        // HTML into readable text
        const descriptionText = htmlTotext(job.description);

        // Using our dictionary to find technologies in the description
        const detectedTechnologies = findTechnologies(descriptionText);

        // Returning a simplied job object with the new information
        return {
            id: job.id,
            title: job.title ?? "",
            company: job.company_name ?? "",
            location: job.candidate_required_location ?? "",
            salary: job.salary ?? "",
            url: job.url ?? "",
            tags: Array.isArray(job.tags) ? job.tags : [],
            description: descriptionText,
            detectedTechnologies: detectedTechnologies
        };        
    });

    // Step 5: Save the result for later searches
    // The reason for this is that we avoid calling the API for every search
    // We're downloading up to 100 listings valid for 12 hours
    try {
        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
                savedAt: Date.now(),
                jobs
            })
        );
    } catch {
        // if storage is not available, use the results without caching
    }

    return jobs;    
}
