
const liveSocket = io();

const $ = (id) => document.getElementById(id);

function safeLink(value, type) {
    if (!value) return "#";

    try {
        const url = new URL(value);

        if (type === "email" && url.protocol === "mailto:") return value;
        if (type === "phone" && url.protocol === "tel:") return value;

        if (type === "web" && ["http:", "https:"].includes(url.protocol)) {
            return url.href;
        }

        return "#";
    } catch {
        return "#";
    }
}

function setText(id, value) {
    $(id).textContent = value || "";
}

function renderPortfolio(data) {
    setText("name", data.name);
    setText("visualName", data.name);
    setText("role", data.role);
    setText("visualRole", data.role);
    setText("location", "⌖ " + (data.location || ""));
    setText("aboutPreview", data.about);
    setText("aboutText", data.about);
    setText("educationText", data.education);
    setText("emailText", data.email);
    setText("phoneText", data.phone || "Not provided");

    $("avatar").textContent = (data.name || "Y").trim().charAt(0).toUpperCase();

    const skills = Array.isArray(data.skills) ? data.skills : [];
    const projects = Array.isArray(data.projects) ? data.projects : [];

    setText("skillCount", skills.length + "+");
    setText("projectCount", projects.length + "+");

    $("skillsGrid").replaceChildren();

    skills.forEach((skill, index) => {
        const card = document.createElement("div");
        card.className = "skill-card";

        const icon = document.createElement("span");
        icon.textContent = ["✦", "⌘", "◇", "◎"][index % 4];

        const title = document.createElement("strong");
        title.textContent = skill;

        card.append(icon, title);
        $("skillsGrid").appendChild(card);
    });

    $("projectsGrid").replaceChildren();

    projects.forEach((project, index) => {
        const card = document.createElement("article");
        card.className = "project-card";

        const number = document.createElement("span");
        number.className = "project-number";
        number.textContent = "PROJECT / " + String(index + 1).padStart(2, "0");

        const parts = project.split(" - ");
        const title = document.createElement("h3");
        title.textContent = parts[0] || project;

        const description = document.createElement("p");
        description.textContent = parts.slice(1).join(" - ") || "Project details";

        card.append(number, title, description);
        $("projectsGrid").appendChild(card);
    });

    $("emailLink").href = data.email ? "mailto:" + data.email : "#";
    $("phoneLink").href = data.phone ? "tel:" + data.phone.replace(/[^\d+]/g, "") : "#";
    $("githubLink").href = safeLink(data.github, "web");
    $("linkedinLink").href = safeLink(data.linkedin, "web");
}

async function loadPortfolio() {
    try {
        const response = await fetch("/api/portfolio", { cache: "no-store" });

        if (!response.ok) throw new Error("Unable to load portfolio");

        renderPortfolio(await response.json());
    } catch (error) {
        console.error(error);
    }
}

liveSocket.on("connect", () => {
    loadPortfolio();
});

liveSocket.on("portfolio-data", (data) => {
    renderPortfolio(data);

    const notice = $("liveNotice");
    notice.classList.add("show");

    setTimeout(() => {
        notice.classList.remove("show");
    }, 2500);
});

$("themeBtn").addEventListener("click", () => {
    document.body.classList.toggle("light");

    const light = document.body.classList.contains("light");
    $("themeBtn").textContent = light ? "☾" : "☼";

    try {
        localStorage.setItem("portfolio-theme", light ? "light" : "dark");
    } catch {}
});

try {
    if (localStorage.getItem("portfolio-theme") === "light") {
        document.body.classList.add("light");
        $("themeBtn").textContent = "☾";
    }
} catch {}

$("year").textContent = new Date().getFullYear();

loadPortfolio();
