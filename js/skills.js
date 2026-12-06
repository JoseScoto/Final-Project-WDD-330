const STORAGE_KEY = "coi_skills";

const skillsForm = document.querySelector("#skills-form");
const skillInput = document.querySelector("#skill-input");
const skillsList = document.querySelector("#skills-list");
const skillsStatus = document.querySelector("#skills-status");

let skills = [];

// Saving skills in localStorage
function saveSkills() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
}

// Displaying the skills
function renderSkills() {
    skillsList.replaceChildren();

    if (skills.length === 0) {
        const message = document.createElement("li");
        message.textContent = "No skills added yet.";
        skillsList.append(message);
        return;
    }

    skills.forEach((skill) => {
        const item = document.createElement("li");
        item.classList.add("skill-item");

        const name = document.createElement("span");
        name.textContent = skill;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", `Remove ${skill}`);

        removeButton.addEventListener("click", () => {
            skills = skills.filter((savedSkill) => savedSkill !== skill);

            saveSkills();
            renderSkills();

            skillsStatus.textContent = `${skill} removed.`;
        });

        item.append(name, removeButton);
        skillsList.append(item);
    });
}

// Initializing the skills form when the application loads
export function initSkillsForm() {
    // Retrieving previosly saved skills
    try {
        const savedSkills = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (Array.isArray(savedSkills)) {
            skills = savedSkills;
        }
    } catch {
        skills = [];
    }

    renderSkills();

    // Handling new skill submissions
    skillsForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const newSkill = skillInput.value.trim();

        if (newSkill === "") {
            return;
        }

        // Check for duplicates
        const alreadyExists = skills.some((skill) =>
            skill.toLowerCase() === newSkill.toLowerCase()
        );

        if (alreadyExists) {
            skillsStatus.textContent = "This skill is already in your list.";
            return;
        }

        skills.push(newSkill);

        saveSkills();
        renderSkills();

        skillInput.value = "";
        skillInput.focus();

        skillsStatus.textContent = `${newSkill} added.`;
        
    });

}

export function getUserSkills() {
    return skills;
}