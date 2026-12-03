const parameters = new URLSearchParams(window.location.search);
const fields = [
    ["name", "summary-name"],
    ["email", "summary-email"],
    ["topic", "summary-topic"],
    ["message", "summary-message"]
];

const hasSubmission = fields.some(([parameter]) => parameters.has(parameter));
const introduction = document.querySelector("#confirmation-intro");
const details = document.querySelector("#confirmation-details");
const note = document.querySelector("#confirmation-note");

if (hasSubmission) {
    fields.forEach(([parameter, outputId]) => {
        const output = document.getElementById(outputId);
        if (output) output.textContent = parameters.get(parameter) || "Not provided";
    });
} else {
    if (introduction) introduction.textContent = "No inquiry details were included in this visit.";
    if (details) details.hidden = true;
    if (note) note.textContent = "Use the contact page to submit an inquiry. This static website does not store or email submissions.";
}
