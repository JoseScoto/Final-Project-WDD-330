export function matchesLocation(location, preference) {
    // No restrictions when choosing All locations
    if (preference === "all") {
        return true;
    }

    // Normalize the location string
    const normalizedLocation = String(location ?? "")
        .toLocaleLowerCase();
    
    // Checking if the employer list worldwide availability
    const worldwideMatch =
        /\b(worldwide|global)\b/.test(normalizedLocation);
    
    if (preference === "worldwide") {
        return worldwideMatch;
    }

    // Checking for possible matches for LATAM
    if (preference === "latam") {
        const regionalMatch =
            /\b(latam|latin america|central america|el salvador|americas)\b/
                .test(normalizedLocation);
        
        return worldwideMatch || regionalMatch;
    }

    // Unknown preference: match not assumed
    return false;
}