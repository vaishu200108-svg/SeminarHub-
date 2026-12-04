// Seminar data is stored in a JavaScript array as required by the use case.
const seminars = [
  { id: 1, title: "AI Beyond the Hype", category: "Technical", date: "2026-12-12", time: "10:00 AM", venue: "Innovation Hall", description: "Explore how artificial intelligence is changing the way we learn, build and solve real-world problems." },
  { id: 2, title: "Build Your First Web App", category: "Workshop", date: "2026-12-15", time: "02:00 PM", venue: "Computer Lab 2", description: "A beginner-friendly, hands-on session covering the foundations of modern web development." },
  { id: 3, title: "Design Thinking in Action", category: "Non-Technical", date: "2026-12-18", time: "11:00 AM", venue: "Seminar Hall A", description: "Turn everyday problems into meaningful ideas through empathy, creativity and collaboration." },
  { id: 4, title: "Cybersecurity Essentials", category: "Technical", date: "2026-12-20", time: "09:30 AM", venue: "Innovation Hall", description: "Understand digital safety, common online threats and practical ways to protect your data." },
  { id: 5, title: "Prompt to Prototype", category: "Workshop", date: "2026-12-22", time: "01:30 PM", venue: "Project Studio", description: "Work in teams to turn a simple idea into a clickable prototype and present your solution." },
  { id: 6, title: "Speak with Confidence", category: "Non-Technical", date: "2026-12-26", time: "10:30 AM", venue: "Auditorium", description: "Build presentation skills, structure your message and communicate ideas with confidence." }
];

const seminarGrid = document.getElementById("seminarGrid");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter");
const seminarSelect = document.getElementById("seminarSelect");
const registrationForm = document.getElementById("registrationForm");
const formMessage = document.getElementById("formMessage");
const registrationList = document.getElementById("registrationList");
const registrationCount = document.getElementById("registrationCount");
const today = new Date();
today.setHours(0, 0, 0, 0);
let selectedCategory = "All";

// Format a date in a friendly way for the cards and table.
function formatDate(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

// Render seminar cards using DOM manipulation.
function displaySeminars() {
  const keyword = searchInput.value.trim().toLowerCase();
  const filtered = seminars.filter(function (seminar) {
    const matchesCategory = selectedCategory === "All" || seminar.category === selectedCategory;
    const matchesSearch = seminar.title.toLowerCase().includes(keyword) ||
      seminar.description.toLowerCase().includes(keyword);
    return matchesCategory && matchesSearch;
  });

  seminarGrid.innerHTML = "";
  document.getElementById("emptyState").classList.toggle("hidden", filtered.length !== 0);

  filtered.forEach(function (seminar, index) {
    const card = document.createElement("article");
    card.className = "seminar-card";
    card.innerHTML = `
      <div class="card-top"><span class="tag">${seminar.category}</span><span class="card-number">0${index + 1}</span></div>
      <h3>${seminar.title}</h3>
      <p>${seminar.description}</p>
      <div class="card-meta"><span>▦ ${formatDate(seminar.date)}</span><span>◷ ${seminar.time}</span></div>
      <div class="card-meta"><span>⌖ ${seminar.venue}</span></div>
      <button class="card-register" type="button" data-seminar-id="${seminar.id}">REGISTER FOR THIS ↗</button>`;
    seminarGrid.appendChild(card);
  });
}

// Add only upcoming seminars to the registration dropdown.
function populateSeminarOptions() {
  const upcoming = seminars.filter(function (seminar) {
    return new Date(seminar.date + "T00:00:00") >= today;
  });
  upcoming.forEach(function (seminar) {
    const option = document.createElement("option");
    option.value = seminar.id;
    option.textContent = seminar.title + " — " + formatDate(seminar.date);
    seminarSelect.appendChild(option);
  });
}

// Store registrations in localStorage so they remain after refreshing this browser.
function getRegistrations() {
  return JSON.parse(localStorage.getItem("seminarHubRegistrations") || "[]");
}

function saveRegistrations(registrations) {
  localStorage.setItem("seminarHubRegistrations", JSON.stringify(registrations));
}

function displayRegistrations() {
  const registrations = getRegistrations();
  registrationList.innerHTML = "";
  registrationCount.textContent = registrations.length + (registrations.length === 1 ? " registration" : " registrations");

  if (registrations.length === 0) {
    registrationList.innerHTML = '<tr class="empty-row"><td colspan="4">No registrations yet. Be the first to join!</td></tr>';
    return;
  }

  registrations.forEach(function (registration) {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${registration.name}</td><td>${registration.department}</td><td>${registration.seminar}</td><td>${registration.date}</td>`;
    registrationList.appendChild(row);
  });
}

// Event listeners for category filters and search.
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    selectedCategory = button.dataset.category;
    displaySeminars();
  });
});
searchInput.addEventListener("input", displaySeminars);

// Event delegation: clicking any seminar card's register button selects that seminar.
seminarGrid.addEventListener("click", function (event) {
  const button = event.target.closest("[data-seminar-id]");
  if (!button) return;
  seminarSelect.value = button.dataset.seminarId;
  document.getElementById("register").scrollIntoView({ behavior: "smooth" });
});

// Validate and process the registration form.
registrationForm.addEventListener("submit", function (event) {
  event.preventDefault();
  formMessage.className = "form-message";
  formMessage.textContent = "";

  const name = document.getElementById("studentName").value.trim();
  const email = document.getElementById("studentEmail").value.trim();
  const department = document.getElementById("department").value;
  const year = document.getElementById("year").value;
  const seminarId = Number(seminarSelect.value);

  if (name.length < 2 || !email || !department || !year || !seminarId) {
    formMessage.textContent = "Please complete all fields correctly.";
    formMessage.classList.add("error");
    return;
  }

  const chosenSeminar = seminars.find(seminar => seminar.id === seminarId);
  if (!chosenSeminar || new Date(chosenSeminar.date + "T00:00:00") < today) {
    formMessage.textContent = "Please select a seminar with a future date.";
    formMessage.classList.add("error");
    return;
  }

  const registrations = getRegistrations();
  const alreadyRegistered = registrations.some(registration =>
    registration.email.toLowerCase() === email.toLowerCase() &&
    registration.seminar === chosenSeminar.title
  );

  if (alreadyRegistered) {
    formMessage.textContent = "This email is already registered for this seminar.";
    formMessage.classList.add("error");
    return;
  }

  registrations.push({
    name: name,
    email: email,
    department: department,
    year: year,
    seminar: chosenSeminar.title,
    date: formatDate(chosenSeminar.date)
  });
  saveRegistrations(registrations);
  displayRegistrations();

  formMessage.textContent = "Registration successful! Your seat has been added.";
  formMessage.classList.add("success");
  registrationForm.reset();
});

// Clear only the demo data stored in this browser.
document.getElementById("clearRegistrations").addEventListener("click", function () {
  if (confirm("Clear all demo registrations from this browser?")) {
    localStorage.removeItem("seminarHubRegistrations");
    displayRegistrations();
    formMessage.textContent = "Demo registrations cleared.";
    formMessage.className = "form-message success";
  }
});

// Initial page setup.
populateSeminarOptions();
displaySeminars();
displayRegistrations();
