export const technologies = [
    {
        name: "JavaScript",
        keywords: ["javascript", "ecmascript"]
    },
    {
        name: "TypeScript",
        keywords: ["typescript"]
    },
    {
        name: "React",
        keywords: ["react"]
    },
    {
        name: "Node.js",
        keywords: ["node.js", "nodejs", "node js"]
    },
    {
        name: "Python",
        keywords: ["python"]
    },
    {
        name: "PostgreSQL",
        keywords: ["postgresql", "postgres"]
    },
    {
        name: "Docker",
        keywords: ["docker"]
    },
    {
        name: "Next.js",
        keywords: ["next.js", "nextjs"]
    }
];

export function findTechnologies(text) {
    // Converting the input text to lowercase
    const normalizedText = String(text ?? "")
        .toLowerCase();

    // Finding the technologies mentioned in the text
    const matches = technologies.filter((technology) => {
        return technology.keywords.some((keyword) =>
            normalizedText.includes(keyword)
        );
    });

    // Return only the technology names
    return matches.map((technology) => technology.name);
}