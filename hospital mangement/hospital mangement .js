
// Doctor information
const doctors = [
    {
        id: 1,
        name: "Dr. Rahul Sharma",
        specialization: "Cardiologist",
        time: "9 AM - 1 PM"
    },
    {
        id: 2,
        name: "Dr. Priya Reddy",
        specialization: "Dermatologist",
        time: "10 AM - 2 PM"
    },
    {
        id: 3,
        name: "Dr. Arjun Kumar",
        specialization: "Neurologist",
        time: "9 AM - 4 PM"
    },
    {
        id: 4,
        name: "Dr. Sneha Rao",
        specialization: "Pediatrician",
        time: "10 AM - 4 PM"
    }
];

// Get appointments from browser storage
let appointments = JSON.parse(
    localStorage.getItem("appointments")
) || [];


// Display doctors
function displayDoctors() {

    const doctorList = document.getElementById("doctorList");
    const doctorSelect = document.getElementById("doctor");

    doctors.forEach(doctor => {

        doctorList.innerHTML += `
            <div class="doctor-card">
                <h3>${doctor.name}</h3>
                <p><b>${doctor.specialization}</b></p>
                <p>Available: ${doctor.time}</p>
            </div>
        `;

        doctorSelect.innerHTML += `
            <option value="${doctor.id}">
                ${doctor.name} - ${doctor.specialization}
            </option>
        `;
    });
}


// Save appointments
function saveAppointments() {

    localStorage.setItem(
        "appointments",
        JSON.stringify(appointments)
    );

}


// Set minimum appointment date to today
const dateInput = document.getElementById("date");

const today = new Date();
const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.min = localToday;


// Book appointment
document.getElementById("bookingForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("patientName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const doctorId = document.getElementById("doctor").value;
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;

    const doctor = doctors.find(
        d => d.id === Number(doctorId)
    );

    if (!doctor) {
        alert("Please select a doctor.");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Enter a valid 10-digit phone number.");
        return;
    }

    if (date < localToday) {
        alert("Please select a future date.");
        return;
    }

    // Prevent double booking
    const alreadyBooked = appointments.some(a =>
        a.doctorId === doctor.id &&
        a.date === date &&
        a.time === time &&
        a.status === "Booked"
    );

    if (alreadyBooked) {
        alert("This time slot is already booked. Please choose another time.");
        return;
    }

    // Generate unique appointment ID
    const appointmentID =
        "APT" + Date.now().toString().slice(-8);

    const appointment = {

        id: appointmentID,
        name: name,
        phone: phone,
        doctorId: doctor.id,
        doctor: doctor.name,
        specialization: doctor.specialization,
        date: date,
        time: time,
        status: "Booked"

    };

    appointments.push(appointment);

    saveAppointments();

    // Confirmation message
    document.getElementById("confirmation").innerHTML = `
        <div class="success">
            <h3>Appointment Booked Successfully!</h3>
            <p><b>Appointment ID:</b> ${appointmentID}</p>
            <p><b>Patient:</b> ${name}</p>
            <p><b>Doctor:</b> ${doctor.name}</p>
            <p><b>Date:</b> ${date}</p>
            <p><b>Time:</b> ${time}</p>
        </div>
    `;

    this.reset();

    dateInput.min = localToday;

    displayAppointments();

});


// Search appointment using ID
document.getElementById("searchBtn")
.addEventListener("click", searchAppointment);


function searchAppointment() {

    const id = document.getElementById("searchID")
    .value.trim().toUpperCase();

    const appointment = appointments.find(
        a => a.id.toUpperCase() === id
    );

    const list = document.getElementById("appointmentList");

    if (!id) {
        list.innerHTML = "<p>Please enter appointment ID.</p>";
        return;
    }

    if (!appointment) {
        list.innerHTML = "<p>Appointment not found.</p>";
        return;
    }

    list.innerHTML = "";

    showAppointment(appointment, list);

}


// Display appointment details
function showAppointment(appointment, container) {

    const card = document.createElement("div");

    card.className = "appointment-card";

    const details = document.createElement("div");

    details.innerHTML = `
        <h3>Appointment Details</h3>
        <p><b>ID:</b> ${appointment.id}</p>
        <p><b>Patient:</b> ${appointment.name}</p>
        <p><b>Phone:</b> ${appointment.phone}</p>
        <p><b>Doctor:</b> ${appointment.doctor}</p>
        <p><b>Specialization:</b> ${appointment.specialization}</p>
        <p><b>Date:</b> ${appointment.date}</p>
        <p><b>Time:</b> ${appointment.time}</p>
        <p><b>Status:</b>
            <span class="status">${appointment.status}</span>
        </p>
    `;

    card.appendChild(details);

    if (appointment.status === "Booked") {

        const rescheduleButton = document.createElement("button");
        rescheduleButton.textContent = "Reschedule";

        rescheduleButton.onclick = () => {
            rescheduleAppointment(appointment.id);
        };

        const cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel Appointment";
        cancelButton.className = "cancel";

        cancelButton.onclick = () => {
            cancelAppointment(appointment.id);
        };

        card.appendChild(rescheduleButton);
        card.appendChild(cancelButton);

    }

    container.appendChild(card);

}


// Display all appointments
function displayAppointments() {

    const list = document.getElementById("appointmentList");

    list.innerHTML = "";

    if (appointments.length === 0) {
        list.innerHTML = "<p>No appointments found.</p>";
        return;
    }

    appointments.forEach(appointment => {
        showAppointment(appointment, list);
    });

}


// Cancel appointment
function cancelAppointment(id) {

    const confirmCancel = confirm(
        "Are you sure you want to cancel this appointment?"
    );

    if (!confirmCancel) return;

    const appointment = appointments.find(
        a => a.id === id
    );

    if (appointment) {
        appointment.status = "Cancelled";
    }

    saveAppointments();

    displayAppointments();

    searchAppointmentIfVisible(id);

    alert("Appointment cancelled successfully!");

}


// Reschedule appointment
function rescheduleAppointment(id) {

    const appointment = appointments.find(
        a => a.id === id
    );

    if (!appointment) return;

    const newDate = prompt(
        "Enter new date (YYYY-MM-DD):",
        appointment.date
    );

    if (newDate === null) return;

    const newTime = prompt(
        "Enter new time (example: 10:00 AM):",
        appointment.time
    );

    if (newTime === null) return;

    if (!newDate || newDate < localToday) {
        alert("Please enter a valid future date.");
        return;
    }

    const allowedTimes = [
        "09:00 AM", "10:00 AM", "11:00 AM",
        "12:00 PM", "02:00 PM", "03:00 PM",
        "04:00 PM"
    ];

    if (!allowedTimes.includes(newTime)) {
        alert("Please enter a valid available time.");
        return;
    }

    const alreadyBooked = appointments.some(a =>
        a.id !== id &&
        a.doctorId === appointment.doctorId &&
        a.date === newDate &&
        a.time === newTime &&
        a.status === "Booked"
    );

    if (alreadyBooked) {
        alert("This slot is already booked.");
        return;
    }

    appointment.date = newDate;
    appointment.time = newTime;

    saveAppointments();

    displayAppointments();

    searchAppointmentIfVisible(id);

    alert("Appointment rescheduled successfully!");

}


// Refresh search result after management
function searchAppointmentIfVisible(id) {

    const search = document.getElementById("searchID");

    if (search.value.trim().toUpperCase() === id.toUpperCase()) {
        searchAppointment();
    }

}


// Initial website loading
displayDoctors();
displayAppointments();
