// LW11 — Portfolio feedback
const form = document.getElementById("feedback");
const fields = Array.from(form.querySelectorAll("input"));
const submitButton = form.querySelector('button[type="submit"]');
const result = document.getElementById("result");

// Accept local digits or a pasted international number.
function formatPhone(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("370")) digits = digits.slice(3);
  digits = digits.slice(0, 8);
  if (!digits) return "";

  let number = "+370 " + digits.slice(0, 3);
  if (digits.length > 3) number += " " + digits.slice(3);
  return number;
}

function validationError(field) {
  const value = field.value.trim();
  if (field.type === "number") {
    if (!/^([1-9]|10)$/.test(value) || !field.validity.valid) return "Enter a whole number from 1 to 10.";
  }
  if (!value) return "This field is required.";
  if (field.id === "firstName" || field.id === "lastName") {
    if (!/^\p{L}+$/u.test(field.value)) return "Use letters only.";
  }
  if (field.id === "email" && (field.validity.typeMismatch || value.startsWith(".") ||
      value.includes("..") || value.includes(".@") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    return "Enter a valid email address.";
  }
  if (field.id === "phone" && !/^\+370 6\d{2} \d{5}$/.test(value)) {
    return "Use 8 digits starting with 6, for example +370 612 34567.";
  }
  return "";
}

function checkField(field) {
  const error = validationError(field);
  document.getElementById(field.id + "-error").textContent = error;
  field.setAttribute("aria-invalid", error ? "true" : "false");
  submitButton.disabled = fields.some(input => validationError(input) !== "");
}

for (const field of fields) {
  field.addEventListener("input", () => {
    if (field.id === "phone") {
      // Keep the cursor near the edited digit when a space is inserted.
      const before = formatPhone(field.value.slice(0, field.selectionStart));
      field.value = formatPhone(field.value);
      const position = Math.max(5, before.length);
      field.setSelectionRange(position, position);
    }
    checkField(field);
    result.textContent = "";
  });
  field.addEventListener("blur", () => checkField(field));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (fields.some(field => validationError(field))) return;

  const answers = {};
  const titles = { email: "Email", design: "Design", navigation: "Navigation", clarity: "Content clarity" };
  result.textContent = "";
  for (const field of fields) {
    const value = field.type === "number" ? Number(field.value) : field.value.trim();
    answers[field.name] = value;
    const line = document.createElement("p");
    line.textContent = (titles[field.name] || field.labels[0].textContent) + ": " + value;
    result.appendChild(line);
  }
  console.log(answers);

  const average = (answers.design + answers.navigation + answers.clarity) / 3;
  const summary = document.createElement("strong");
  summary.textContent = answers.firstName + " " + answers.lastName + ": " + average.toFixed(2);
  result.appendChild(summary);
});

form.addEventListener("reset", () => {
  for (const field of fields) {
    field.removeAttribute("aria-invalid");
    document.getElementById(field.id + "-error").textContent = "";
  }
  submitButton.disabled = true;
  result.textContent = "";
});
