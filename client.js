const search = document.querySelector("#search");
const subject = document.querySelector("#subject");
const difficulty = document.querySelector("#difficulty");
if (search && subject && difficulty) {
  const articles = [...document.querySelectorAll("#articles article")];
  function filterArticles() {
    const query = search.value.trim().toLowerCase();
    for (const article of articles) {
      const matchesSubject = !subject.value || subject.value === article.dataset.subject;
      const matchesLevel = !difficulty.value || difficulty.value === article.dataset.difficulty;
      article.hidden = !(matchesSubject && matchesLevel && article.dataset.search.toLowerCase().includes(query));
    }
    document.querySelector("#empty").hidden = articles.some(article => !article.hidden);
  }
  search.addEventListener("input", filterArticles);
  subject.addEventListener("change", filterArticles);
  difficulty.addEventListener("change", filterArticles);
}
const paper = document.querySelector("[data-paper]");
if (paper) {
  const timer = paper.querySelector("[data-timer]");
  const clock = paper.querySelector("[data-clock]");
  timer.addEventListener("click", () => {
    timer.disabled = true;
    const end = Date.now() + 300_000;
    clock.setAttribute("role", "timer");
    function tick() {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      clock.textContent = seconds ? Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") : "Time is up. You can still check your answers.";
      if (seconds === 0) clock.setAttribute("role", "status");
      if (seconds) setTimeout(tick, 250);
    }
    tick();
  });
  paper.querySelector("[data-check]").addEventListener("click", () => {
    const choice = paper.querySelector("[data-choice]").value;
    const entry = paper.querySelector("[data-number]").value.trim().replaceAll(",", "");
    const objective = Number(choice === "0");
    const numerical = Number(/^\d+(?:\.\d+)?$/.test(entry) && Number(entry) === Number(paper.dataset.answer));
    paper.querySelector("[data-result]").textContent = "Objective " + objective + "/1 · Numerical " + numerical + "/1 · Total " + (objective + numerical) + "/2";
  });
}
for (const form of document.querySelectorAll("[data-async]")) {
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const status = form.querySelector(".status");
    const button = form.querySelector("button");
    button.disabled = true;
    status.textContent = "Submitting…";
    try {
      const response = await fetch(form.action, {method:"POST", body:new URLSearchParams(new FormData(form))});
      const result = await response.json();
      status.textContent = result.message;
      if (response.status === 201) form.reset();
    } catch {
      status.textContent = "The request could not be completed. Please try again.";
    } finally {
      button.disabled = false;
    }
  });
}
const lesson = document.querySelector("#lesson");
if (lesson) {
  const lines = ["A proprietor starts a business with ₹10,000 in cash.", "Cash is an asset. Debit Cash ₹10,000.", "Credit Capital ₹10,000. Both sides of the entry balance."];
  const play = document.querySelector("#play");
  let index = 0;
  let timer;
  function show() {
    lesson.querySelector("#lesson-text").textContent = lines[index];
    lesson.querySelector("progress").value = index + 1;
  }
  function pause() {
    clearInterval(timer);
    timer = undefined;
    lesson.removeAttribute("data-playing");
    play.textContent = "Play lesson";
  }
  play.addEventListener("click", () => {
    if (timer) return pause();
    index = 0;
    show();
    lesson.setAttribute("data-playing", "");
    play.textContent = "Pause lesson";
    timer = setInterval(() => {
      if (index === lines.length - 1) return pause();
      index++;
      show();
    }, 3800);
  });
  document.querySelector("#next").addEventListener("click", () => {
    pause();
    index = (index + 1) % lines.length;
    show();
  });
}

const courseFilters = document.querySelector("#course-filters");
if (courseFilters) {
  const courses = [...document.querySelectorAll("[data-course]")].map(node => ({node, fields: JSON.parse(node.dataset.course)}));
  const filters = [...courseFilters.querySelectorAll("[data-field]")];
  courseFilters.addEventListener("change", () => {
    for (const course of courses) {
      course.node.hidden = filters.some(filter => filter.value && filter.value !== course.fields[filter.dataset.field]);
    }
    document.querySelector("#no-courses").hidden = courses.some(course => !course.node.hidden);
  });
}
