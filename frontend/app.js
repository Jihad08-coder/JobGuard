const t = JSON.parse(document.getElementById("copy").textContent);
const form = document.getElementById("checker");
const content = document.getElementById("content");
const report = document.getElementById("report");
const submit = document.getElementById("analyze");
const details = document.getElementById("details");
const clearButton = document.getElementById("clear");
const symbol = report.querySelector("use");
const iconFile = symbol.getAttribute("href").split("#")[0];
const guide = document.getElementById("guide");
const numbers = new Intl.NumberFormat(document.documentElement.lang);
const drafts = { job: "", message: "" };
let mode = form.elements.mode.value;
let pending;

function showReport(state, icon, status, title, description, fields) {
  report.dataset.state = state;
  symbol.setAttribute("href", iconFile + "#" + icon);
  document.getElementById("status").textContent = status;
  document.getElementById("result-heading").textContent = title;
  document.getElementById("result-note").textContent = description;
  details.replaceChildren();
  details.hidden = !fields || !Object.keys(fields).length;
  if (!details.hidden) {
    for (const key of ["salary", "deadline"]) {
      const term = document.createElement("dt");
      term.textContent = t[key];
      const value = document.createElement("dd");
      value.textContent = fields[key] || t.missing;
      details.append(term, value);
    }
  }
}

function updateText() {
  pending?.abort();
  pending = undefined;
  submit.disabled = false;
  drafts[mode] = content.value;
  document.getElementById("count").textContent = numbers.format(content.value.length) + " / " + numbers.format(content.maxLength);
  clearButton.disabled = !content.value;
  content.setCustomValidity("");
  showReport("idle", "doc", t.waiting, t.ready, t.empty);
}

form.addEventListener("change", (event) => {
  if (event.target.name !== "mode") return;
  mode = form.elements.mode.value;
  content.value = drafts[mode];
  content.placeholder = t["placeholder_" + mode];
  document.getElementById("input-label").textContent = t["input_" + mode];
  updateText();
});

content.addEventListener("input", updateText);
document.getElementById("sample").addEventListener("click", () => {
  content.value = t["sample_" + mode];
  updateText();
  content.focus();
});
clearButton.addEventListener("click", () => {
  content.value = "";
  updateText();
  content.focus();
});
document.querySelector("[data-guide]").addEventListener("click", () => guide.showModal());
guide.addEventListener("click", (event) => {
  if (event.target === guide && !guide.matches(":hover")) guide.close();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = content.value.trim();
  if (!text) {
    content.setCustomValidity(t.invalid);
    content.reportValidity();
    return;
  }

  pending?.abort();
  const request = new AbortController();
  pending = request;
  submit.disabled = true;
  showReport("loading", "scan", t.busy, t.loading, "");
  if (window.matchMedia("(max-width: 710px)").matches) {
    document.querySelector(".output").scrollIntoView({block: "start"});
  }
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": form.elements.csrfmiddlewaretoken.value,
      },
      body: JSON.stringify({mode, text}),
      signal: request.signal,
    });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    if (pending !== request) return;
    if (data.flagged) {
      showReport("flagged", "warn", t.done, t.flag, t.flag_note, data.fields);
    } else {
      showReport("clear", "check", t.done, t.clean, t.clean_note, data.fields);
    }
  } catch (error) {
    if (pending === request) {
      showReport("error", "info", t.error, t.error, error.message === "400" ? t.invalid : t.retry);
    }
  } finally {
    if (pending === request) {
      pending = undefined;
      submit.disabled = false;
    }
  }
});

updateText();
