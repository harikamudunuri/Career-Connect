
"use strict";

/* =====================================================
   CAREER CONNECT - COMPLETE DJANGO FRONTEND JAVASCRIPT
===================================================== */

console.log("Career Connect JavaScript loaded");

/* ---------- API ENDPOINTS ---------- */

const API = {
    jobs: "/jobs/api/",
    csrf: "/api/csrf/",
    register: "/api/auth/register/",
    login: "/api/auth/login/",
    logout: "/api/auth/logout/",
    me: "/api/auth/me/",
    applications: "/api/applications/mine/",
    myJobs: "/api/jobs/mine/",
    createJob: "/api/jobs/create/"
};

/* ---------- APPLICATION STATE ---------- */

let jobs = [];
let currentUser = null;
let applications = [];
let selectedJobId = null;

/* ---------- BASIC HELPERS ---------- */

function getElement(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showMessage(elementId, message, success = false) {
    const element = getElement(elementId);

    if (!element) return;

    element.textContent = message;
    element.style.color = success ? "#16a34a" : "#dc2626";
}

function getCookie(name) {
    const cookies = document.cookie.split(";");

    for (let cookie of cookies) {
        cookie = cookie.trim();

        if (cookie.startsWith(name + "=")) {
            return decodeURIComponent(
                cookie.substring(name.length + 1)
            );
        }
    }

    return null;
}

function getJobType(job) {
    const type = job.job_type || job.type || "";

    const labels = {
        full_time: "Full Time",
        part_time: "Part Time",
        internship: "Internship",
        remote: "Remote"
    };

    return labels[type] || type;
}

/* ---------- CSRF TOKEN ---------- */

async function getCSRFToken() {
    const response = await fetch(API.csrf, {
        method: "GET",
        credentials: "same-origin"
    });

    if (!response.ok) {
        throw new Error("Unable to get the Django security token.");
    }

    const token = getCookie("csrftoken");

    if (!token) {
        throw new Error("CSRF token not found. Please refresh the page.");
    }

    return token;
}

/* ---------- API REQUEST HANDLER ---------- */

async function apiRequest(url, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const headers = { ...(options.headers || {}) };

    if (method !== "GET" && method !== "HEAD") {
        headers["X-CSRFToken"] = await getCSRFToken();
    }

    if (
        options.body &&
        !(options.body instanceof FormData)
    ) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, {
        ...options,
        method,
        headers,
        credentials: "same-origin"
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error(
            `The server returned an unexpected response (${response.status}).`
        );
    }

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            data.detail ||
            `Request failed with status ${response.status}.`
        );
    }

    return data;
}

/* ---------- THEME MANAGEMENT ---------- */

function setupTheme() {
    const themeToggle = getElement("themeToggle");

    function applyTheme(theme) {
        document.body.classList.toggle(
            "dark-mode",
            theme === "dark"
        );

        if (themeToggle) {
            themeToggle.textContent =
                theme === "dark"
                    ? "☀️ Light Mode"
                    : "🌙 Dark Mode";
        }
    }

    let savedTheme = "light";

    try {
        savedTheme =
            localStorage.getItem("careerConnectTheme") || "light";
    } catch (error) {
        console.warn("Unable to read saved theme:", error);
    }

    applyTheme(savedTheme);

    if (!themeToggle) return;

    themeToggle.addEventListener("click", () => {
        const nextTheme =
            document.body.classList.contains("dark-mode")
                ? "light"
                : "dark";

        try {
            localStorage.setItem("careerConnectTheme", nextTheme);
        } catch (error) {
            console.warn("Unable to save theme:", error);
        }

        applyTheme(nextTheme);
    });
}

/* ---------- PAGE NAVIGATION ---------- */

function showPage(pageId) {
    const actualPage =
        pageId === "about" ? "home" : pageId;

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const page = getElement(actualPage);

    if (page) {
        page.classList.add("active");
    }

    document.querySelectorAll("#navLinks a").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + pageId
        );
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (actualPage === "jobs") {
        renderJobs();
    }

    if (actualPage === "dashboard") {
        loadDashboard();
    }

    if (pageId === "about") {
        setTimeout(() => {
            getElement("about")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 100);
    }
}

function handleNavigation() {
    const pageId =
        window.location.hash.substring(1) || "home";

    const validPages = [
        "home",
        "jobs",
        "about",
        "login",
        "register",
        "jobDetails",
        "dashboard"
    ];

    showPage(
        validPages.includes(pageId) ? pageId : "home"
    );
}

function navigateTo(pageId) {
    if (window.location.hash === "#" + pageId) {
        showPage(pageId);
    } else {
        window.location.hash = pageId;
    }
}

/* ---------- LOAD JOBS ---------- */

async function loadJobs() {
    const container = getElement("allJobs");

    if (container) {
        container.innerHTML = "<p>Loading jobs...</p>";
    }

    try {
        const data = await apiRequest(API.jobs);

        jobs = Array.isArray(data)
            ? data
            : (data.jobs || []);

        renderFeaturedJobs();
        renderJobs();

        if (selectedJobId !== null) {
            const selectedJob = getJobById(selectedJobId);

            if (selectedJob) {
                renderJobDetails(selectedJob);
            }
        }

    } catch (error) {
        console.error("Jobs loading error:", error);

        if (container) {
            container.innerHTML =
                `<p>${escapeHTML(error.message)}</p>`;
        }

        const featured = getElement("featuredJobs");

        if (featured) {
            featured.innerHTML =
                "<p>Unable to load featured jobs.</p>";
        }
    }
}

function getJobById(id) {
    return jobs.find(
        job => String(job.id) === String(id)
    );
}

/* ---------- JOB CARDS ---------- */

function createJobCard(job) {
    const jobId = Number(job.id);

    return `
        <article class="job-card">
            <div class="job-card-header">
                <div>
                    <h3>${escapeHTML(job.title)}</h3>
                    <p>${escapeHTML(job.company)}</p>
                </div>
            </div>

            <div class="job-info">
                <span>${escapeHTML(job.location)}</span>
                <span>${escapeHTML(getJobType(job))}</span>
                <span>${escapeHTML(job.salary)}</span>
            </div>

            <button
                type="button"
                class="btn btn-primary"
                onclick="viewJob(${jobId})">
                View Details
            </button>
        </article>
    `;
}

function renderFeaturedJobs() {
    const container = getElement("featuredJobs");

    if (!container) return;

    const featured = jobs.slice(0, 3);

    if (featured.length === 0) {
        container.innerHTML =
            "<p>No jobs available yet.</p>";
        return;
    }

    container.innerHTML =
        featured.map(createJobCard).join("");
}

function renderJobs(filteredJobs = jobs) {
    const container = getElement("allJobs");
    const count = getElement("jobCount");
    const noJobs = getElement("noJobs");

    if (!container) return;

    if (count) {
        count.textContent = filteredJobs.length;
    }

    if (filteredJobs.length === 0) {
        container.innerHTML = "";

        if (noJobs) {
            noJobs.hidden = false;
        }

        return;
    }

    if (noJobs) {
        noJobs.hidden = true;
    }

    container.innerHTML =
        filteredJobs.map(createJobCard).join("");
}

/* ---------- SEARCH AND FILTER ---------- */

function filterJobs() {
    const keyword =
        getElement("jobSearch")?.value.trim().toLowerCase() || "";

    const location =
        getElement("locationSearch")?.value.trim().toLowerCase() || "";

    const type =
        getElement("jobType")?.value || "";

    let filtered = jobs.filter(job => {
        const title =
            String(job.title || "").toLowerCase();

        const company =
            String(job.company || "").toLowerCase();

        const jobLocation =
            String(job.location || "").toLowerCase();

        const jobType =
            getJobType(job).toLowerCase();

        const matchesKeyword =
            title.includes(keyword) ||
            company.includes(keyword);

        const matchesLocation =
            jobLocation.includes(location);

        const matchesType =
            !type || jobType === type.toLowerCase();

        return (
            matchesKeyword &&
            matchesLocation &&
            matchesType
        );
    });

    const sort =
        getElement("sortJobs")?.value || "newest";

    filtered.sort((a, b) => {
        const dateA =
            new Date(a.created_at || 0).getTime();

        const dateB =
            new Date(b.created_at || 0).getTime();

        return sort === "oldest"
            ? dateA - dateB
            : dateB - dateA;
    });

    renderJobs(filtered);
}

function clearFilters() {
    const ids = [
        "jobSearch",
        "locationSearch",
        "jobType"
    ];

    ids.forEach(id => {
        const element = getElement(id);

        if (element) {
            element.value = "";
        }
    });

    if (getElement("sortJobs")) {
        getElement("sortJobs").value = "newest";
    }

    renderJobs();
}

/* ---------- JOB DETAILS ---------- */

function viewJob(jobId) {
    const job = getJobById(jobId);

    if (!job) return;

    selectedJobId = job.id;

    renderJobDetails(job);
    navigateTo("jobDetails");
}

function renderJobDetails(job) {
    const container = getElement("jobDetailsContent");

    if (!container) return;

    let actionButton = "";

    if (!currentUser) {
        actionButton = `
            <button
                type="button"
                class="btn btn-primary"
                onclick="navigateTo('login')">
                Login to Apply
            </button>
        `;
    } else if (currentUser.role === "job_seeker") {
        actionButton = `
            <button
                type="button"
                class="btn btn-primary"
                onclick="applyForJob(${Number(job.id)})">
                Apply Now
            </button>
        `;
    }

    const description =
        escapeHTML(job.description).replace(/\n/g, "<br>");

    container.innerHTML = `
        <div class="job-detail-card">
            <h2>${escapeHTML(job.title)}</h2>

            <h3>${escapeHTML(job.company)}</h3>

            <p>
                <strong>Location:</strong>
                ${escapeHTML(job.location)}
            </p>

            <p>
                <strong>Job Type:</strong>
                ${escapeHTML(getJobType(job))}
            </p>

            <p>
                <strong>Salary:</strong>
                ${escapeHTML(job.salary)}
            </p>

            <h3>Job Description</h3>

            <p>${description}</p>

            ${actionButton}
        </div>
    `;
}

/* ---------- APPLY FOR JOB ---------- */

async function applyForJob(jobId) {
    if (!currentUser) {
        alert("Please log in before applying.");
        navigateTo("login");
        return;
    }

    if (currentUser.role !== "job_seeker") {
        alert("Only job seekers can apply for jobs.");
        return;
    }

    try {
        const data = await apiRequest(
            `/api/jobs/${jobId}/apply/`,
            {
                method: "POST",
                body: JSON.stringify({})
            }
        );

        alert(
            data.message ||
            "Application submitted successfully!"
        );

        await loadApplications();

    } catch (error) {
        alert(error.message);
    }
}

/* ---------- REGISTRATION ---------- */

async function registerUser(event) {
    event.preventDefault();

    const name =
        getElement("regName")?.value.trim();

    const email =
        getElement("regEmail")?.value.trim();

    const password =
        getElement("regPassword")?.value;

    const role =
        getElement("regRole")?.value;

    if (!name || !email || !password || !role) {
        showMessage(
            "registerMessage",
            "Please fill in all fields."
        );
        return;
    }

    try {
        const data = await apiRequest(
            API.register,
            {
                method: "POST",
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    role
                })
            }
        );

        currentUser = data.user;

        showMessage(
            "registerMessage",
            data.message || "Registration successful!",
            true
        );

        updateNavigation();

        setTimeout(() => {
            navigateTo("dashboard");
        }, 500);

    } catch (error) {
        showMessage(
            "registerMessage",
            error.message
        );
    }
}

/* ---------- LOGIN ---------- */

async function loginUser(event) {
    event.preventDefault();

    const email =
        getElement("loginEmail")?.value.trim();

    const password =
        getElement("loginPassword")?.value;

    const role =
        getElement("loginRole")?.value;

    if (!email || !password || !role) {
        showMessage(
            "loginMessage",
            "Please fill in all fields."
        );
        return;
    }

    const submitButton = getElement("loginForm")
        ?.querySelector('button[type="submit"]');

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Logging in...";
    }

    try {
        const data = await apiRequest(
            API.login,
            {
                method: "POST",
                body: JSON.stringify({
                    email,
                    password,
                    role
                })
            }
        );

        currentUser = data.user;

        showMessage(
            "loginMessage",
            data.message || "Login successful!",
            true
        );

        updateNavigation();

        setTimeout(() => {
            navigateTo("dashboard");
        }, 500);

    } catch (error) {
        showMessage(
            "loginMessage",
            error.message
        );

    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Login";
        }
    }
}

/* ---------- CHECK LOGIN SESSION ---------- */

async function checkUserSession() {
    try {
        const data = await apiRequest(API.me);

        currentUser = data.authenticated
            ? data.user
            : null;

        updateNavigation();

    } catch (error) {
        console.error("Session check failed:", error);

        currentUser = null;
        updateNavigation();
    }
}

/* ---------- UPDATE NAVIGATION ---------- */

function updateNavigation() {
    const navButtons = getElement("navButtons");

    if (!navButtons) return;

    if (currentUser) {
        navButtons.innerHTML = `
            <a href="#dashboard" class="btn btn-primary">
                Dashboard
            </a>
        `;
    } else {
        navButtons.innerHTML = `
            <a href="#login" class="btn btn-outline">
                Login
            </a>

            <a href="#register" class="btn btn-primary">
                Register
            </a>
        `;
    }

    const welcome = getElement("welcomeMessage");

    if (welcome && currentUser) {
        welcome.textContent =
            `Welcome, ${currentUser.name || currentUser.username}!`;
    }
}

/* ---------- DASHBOARD ---------- */

async function loadDashboard() {
    if (!currentUser) {
        navigateTo("login");
        return;
    }

    const dashboardRole = getElement("dashboardRole");
    const seekerDashboard = getElement("seekerDashboard");
    const recruiterDashboard = getElement("recruiterDashboard");

    if (dashboardRole) {
        dashboardRole.textContent =
            currentUser.role === "job_seeker"
                ? "Job Seeker"
                : "Recruiter";
    }

    updateNavigation();

    if (currentUser.role === "job_seeker") {
        if (seekerDashboard) {
            seekerDashboard.style.display = "block";
        }

        if (recruiterDashboard) {
            recruiterDashboard.style.display = "none";
        }

        await loadApplications();

    } else {
        if (seekerDashboard) {
            seekerDashboard.style.display = "none";
        }

        if (recruiterDashboard) {
            recruiterDashboard.style.display = "block";
        }

        await loadRecruiterJobs();
    }
}

/* ---------- JOB SEEKER APPLICATIONS ---------- */

async function loadApplications() {
    const container = getElement("applicationList");
    const noApplications = getElement("noApplications");

    if (!container || !currentUser) return;

    try {
        const data = await apiRequest(API.applications);

        applications = data.applications || [];

        if (applications.length === 0) {
            container.innerHTML = "";

            if (noApplications) {
                noApplications.style.display = "block";
            }

            return;
        }

        if (noApplications) {
            noApplications.style.display = "none";
        }

        container.innerHTML = applications.map(application => `
            <div class="application-card">
                <h3>${escapeHTML(application.title)}</h3>

                <p>${escapeHTML(application.company)}</p>

                <p>
                    Status:
                    <strong>${escapeHTML(application.status)}</strong>
                </p>

                <p>
                    Applied:
                    ${escapeHTML(application.applied_at)}
                </p>
            </div>
        `).join("");

    } catch (error) {
        console.error("Applications loading error:", error);

        container.innerHTML =
            `<p>${escapeHTML(error.message)}</p>`;
    }
}

/* ---------- RECRUITER JOB MANAGEMENT ---------- */

async function loadRecruiterJobs() {
    const container = getElement("recruiterJobs");

    if (!container) return;

    try {
        const data = await apiRequest(API.myJobs);

        const recruiterJobs = data.jobs || [];

        if (recruiterJobs.length === 0) {
            container.innerHTML =
                "<p>You have not posted any jobs yet.</p>";
            return;
        }

        container.innerHTML = recruiterJobs.map(job => `
            <div class="job-card">
                <h3>${escapeHTML(job.title)}</h3>

                <p>${escapeHTML(job.company)}</p>

                <p>${escapeHTML(job.location)}</p>

                <p>
                    Status:
                    ${job.is_active ? "Active" : "Inactive"}
                </p>

                ${job.is_active ? `
                    <button
                        type="button"
                        class="btn btn-outline"
                        onclick="deactivateJob(${Number(job.id)})">
                        Deactivate
                    </button>
                ` : `
                    <button
                        type="button"
                        class="btn btn-primary"
                        onclick="reactivateJob(${Number(job.id)})">
                        Reactivate
                    </button>
                `}
            </div>
        `).join("");

    } catch (error) {
        console.error("Recruiter jobs error:", error);

        container.innerHTML =
            `<p>${escapeHTML(error.message)}</p>`;
    }
}

/* ---------- DEACTIVATE JOB ---------- */

async function deactivateJob(jobId) {
    const confirmed = confirm(
        "Are you sure you want to deactivate this job?"
    );

    if (!confirmed) return;

    try {
        const data = await apiRequest(
            `/api/jobs/${jobId}/deactivate/`,
            {
                method: "POST",
                body: JSON.stringify({})
            }
        );

        alert(data.message || "Job deactivated successfully.");

        await loadRecruiterJobs();
        await loadJobs();

    } catch (error) {
        alert(error.message);
    }
}

/* ---------- REACTIVATE JOB ---------- */

async function reactivateJob(jobId) {
    try {
        const data = await apiRequest(
            `/api/jobs/${jobId}/reactivate/`,
            {
                method: "POST",
                body: JSON.stringify({})
            }
        );

        alert(data.message || "Job reactivated successfully.");

        await loadRecruiterJobs();
        await loadJobs();

    } catch (error) {
        alert(error.message);
    }
}

/* ---------- POST A NEW JOB ---------- */

async function postJob(event) {
    event.preventDefault();

    const job = {
        title: getElement("newJobTitle")?.value.trim(),
        company: getElement("newCompany")?.value.trim(),
        location: getElement("newLocation")?.value.trim(),
        salary: getElement("newSalary")?.value.trim(),
        job_type: getElement("newType")?.value,
        description: getElement("newDescription")?.value.trim()
    };

    if (Object.values(job).some(value => !value)) {
        showMessage(
            "postMessage",
            "Please fill in all job fields."
        );
        return;
    }

    try {
        const data = await apiRequest(
            API.createJob,
            {
                method: "POST",
                body: JSON.stringify(job)
            }
        );

        showMessage(
            "postMessage",
            data.message || "Job posted successfully!",
            true
        );

        getElement("postJobForm")?.reset();

        await loadRecruiterJobs();
        await loadJobs();

    } catch (error) {
        showMessage(
            "postMessage",
            error.message
        );
    }
}

/* ---------- LOGOUT ---------- */

async function logoutUser() {
    try {
        await apiRequest(
            API.logout,
            {
                method: "POST",
                body: JSON.stringify({})
            }
        );

        currentUser = null;
        applications = [];
        selectedJobId = null;

        updateNavigation();

        navigateTo("home");

        alert("You have logged out successfully.");

    } catch (error) {
        alert(error.message);
    }
}

/* ---------- HERO SEARCH ---------- */

function handleHeroSearch(event) {
    event.preventDefault();

    const keyword =
        getElement("heroKeyword")?.value || "";

    const location =
        getElement("heroLocation")?.value || "";

    navigateTo("jobs");

    if (getElement("jobSearch")) {
        getElement("jobSearch").value = keyword;
    }

    if (getElement("locationSearch")) {
        getElement("locationSearch").value = location;
    }

    filterJobs();
}

/* ---------- MOBILE NAVIGATION ---------- */

function setupMobileNavigation() {
    const toggle = getElement("menuToggle");
    const navLinks = getElement("navLinks");

    if (!toggle || !navLinks) return;

    toggle.setAttribute("aria-expanded", "false");

    toggle.addEventListener("click", () => {
        const isOpen =
            navLinks.classList.toggle("active");

        toggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");

            toggle.setAttribute(
                "aria-expanded",
                "false"
            );
        });
    });
}

/* ---------- EVENT LISTENERS ---------- */

function setupEventListeners() {
    getElement("loginForm")
        ?.addEventListener("submit", loginUser);

    getElement("registerForm")
        ?.addEventListener("submit", registerUser);

    getElement("postJobForm")
        ?.addEventListener("submit", postJob);

    getElement("heroSearch")
        ?.addEventListener("submit", handleHeroSearch);

    getElement("jobSearch")
        ?.addEventListener("input", filterJobs);

    getElement("locationSearch")
        ?.addEventListener("input", filterJobs);

    getElement("jobType")
        ?.addEventListener("change", filterJobs);

    getElement("sortJobs")
        ?.addEventListener("change", filterJobs);

    getElement("filterButton")
        ?.addEventListener("click", filterJobs);

    getElement("clearFilters")
        ?.addEventListener("click", clearFilters);

    getElement("logoutButton")
        ?.addEventListener("click", logoutUser);

    getElement("backToJobs")
        ?.addEventListener("click", () => {
            navigateTo("jobs");
        });

    window.addEventListener(
        "hashchange",
        handleNavigation
    );
}

/* ---------- INITIALIZE APPLICATION ---------- */

async function initializeApp() {
    setupTheme();
    setupEventListeners();
    setupMobileNavigation();

    try {
        await getCSRFToken();
    } catch (error) {
        console.error("CSRF initialization failed:", error);
    }

    await checkUserSession();

    await loadJobs();

    handleNavigation();

    console.log("Career Connect initialized successfully.");
}

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);
