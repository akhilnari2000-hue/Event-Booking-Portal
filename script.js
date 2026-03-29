 class Event {
  constructor(id, name, category, date, totalSeats, price) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.date = new Date(date);
    this.totalSeats = totalSeats;
    this.availableSeats = totalSeats;
    this.price = price;
  }

  checkAvailability(seats) {
    return this.availableSeats >= seats;
  }

  bookSeats(seats) {
    if (this.checkAvailability(seats)) {
      this.availableSeats -= seats;
      return true;
    }
    return false;
  }

  cancelSeats(seats) {
    this.availableSeats += seats;
  }
}

Event.prototype.formatDate = function () {
  return this.date.toISOString().split("T")[0];
};

function Booking(id, userName, eventName, seats) {
  this.id = id;
  this.userName = userName;
  this.eventName = eventName;
  this.seats = seats;
}


const eventData = [
  new Event(1, "Music Night", "Music", "2026-03-30", 50, 499),
  new Event(2, "Tech Conference", "Technology", "2026-04-10", 100, 999),
  new Event(3, "Food Festival", "Food", "2026-05-05", 80, 299),
  new Event(4, "Startup Meetup", "Business", "2026-04-15", 60, 199)
];

function fetchEvents() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(eventData), 1000);
  });
}
let events = [];
let bookings = [];
let bookingCounter = 1;

document.addEventListener("DOMContentLoaded", async () => {
  events = await fetchEvents();
  renderEvents(events);
  populateEventDropdown();
  updateDashboard();
});

function renderEvents(eventList) {
  const container = document.getElementById("eventList");
  container.innerHTML = "";

  eventList.forEach(ev => {
    const card = document.createElement("div");
    card.className = "event-card";
    if (ev.availableSeats === 0) card.classList.add("sold-out");

    card.innerHTML = `
      <h3>${ev.name}</h3>
      <p>Category: ${ev.category}</p>
      <p>Date: ${ev.formatDate()}</p>
      <p>Price: ₹${ev.price}</p>
      <p>Available Seats: ${ev.availableSeats}</p>
      <button onclick="quickBook(${ev.id})" ${ev.availableSeats === 0 ? "disabled" : ""}>
        Book
      </button>
    `;

    container.appendChild(card);
  });
}

function populateEventDropdown() {
  const select = document.getElementById("eventSelect");
  select.innerHTML = events
    .map(e => `<option value="${e.id}">${e.name}</option>`)
    .join("");
}

document.getElementById("bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    const user = document.getElementById("userName").value.trim();
    const eventId = document.getElementById("eventSelect").value;
    const seats = parseInt(document.getElementById("seatCount").value);

    const eventObj = events.find(ev => ev.id == eventId);

    if (!user || !seats) throw "Please fill all fields";
    if (seats <= 0) throw "Seat count must be positive";
    if (!eventObj) throw "Selected event does not exist";

    if (!eventObj.bookSeats(seats)) throw "Not enough seats available";

    const booking = new Booking(bookingCounter++, user, eventObj.name, seats);
    bookings.push(booking);

    renderEvents(events);
    renderBookings();
    updateDashboard();

    document.getElementById("formError").textContent = "";
  } catch (err) {
    document.getElementById("formError").textContent = err;
  }
});

function quickBook(id) {
  document.getElementById("eventSelect").value = id;
  window.scrollTo(0, document.body.scrollHeight);
}

function renderBookings() {
  const ul = document.getElementById("bookingList");
  ul.innerHTML = "";

  bookings.forEach(b => {
    const li = document.createElement("li");
    li.textContent = `#${b.id} - ${b.userName} booked ${b.seats} seat(s) for ${b.eventName}`;
    ul.appendChild(li);
  });
}

document.getElementById("searchInput").addEventListener("input", applyFilters);
document.getElementById("categoryFilter").addEventListener("change", applyFilters);
document.getElementById("availableOnly").addEventListener("change", applyFilters);
document.getElementById("sortEvents").addEventListener("change", applyFilters);

function applyFilters() {
  let filtered = [...events];

  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const availableOnly = document.getElementById("availableOnly").checked;
  const sort = document.getElementById("sortEvents").value;

  if (search) filtered = filtered.filter(e => e.name.toLowerCase().includes(search));
  if (category) filtered = filtered.filter(e => e.category === category);
  if (availableOnly) filtered = filtered.filter(e => e.availableSeats > 0);

  if (sort === "price") filtered.sort((a, b) => a.price - b.price);
  if (sort === "date") filtered.sort((a, b) => a.date - b.date);

  renderEvents(filtered);
}

function updateDashboard() {
  document.getElementById("statEvents").textContent = events.length;
  document.getElementById("statBookings").textContent = bookings.length;
  document.getElementById("statSeats").textContent =
    bookings.reduce((sum, b) => sum + b.seats, 0);

  const countByEvent = {};
  bookings.forEach(b => {
    countByEvent[b.eventName] = (countByEvent[b.eventName] || 0) + b.seats;
  });

  const top = Object.entries(countByEvent).sort((a, b) => b[1] - a[1])[0];
  document.getElementById("statTopEvent").textContent = top ? top[0] : "N/A";

  const revenue = bookings.reduce((sum, b) => {
    const eventObj = events.find(e => e.name === b.eventName);
    return sum + b.seats * eventObj.price;
  }, 0);

  document.getElementById("statRevenue").textContent = revenue;
}