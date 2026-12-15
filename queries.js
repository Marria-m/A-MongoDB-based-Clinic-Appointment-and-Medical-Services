// Clinic Appointment & Medical Services System (SIS418 - Option 2)
// Queries 1 & 2 Author: Mariam Ehab
// Run after create_indexes.js and insert_data.js.

db = db.getSiblingDB("clinic_db");

// Query 1: Find all doctors in a selected specialty
const targetSpecialtyName = "Cardiology";
const specialty = db.specialties.findOne({ name: targetSpecialtyName });

print(`\n--- Query 1: Doctors in '${targetSpecialtyName}' ---`);
if (!specialty) {
  print(`No specialty found with name '${targetSpecialtyName}'.`);
} else {
  const doctors = db.doctors
    .find(
      { specialtyId: specialty._id },
      { fullName: 1, email: 1, phone: 1, yearsOfExperience: 1, specialtyId: 1 }
    )
    .sort({ fullName: 1 })
    .toArray();

  printjson(doctors);
}

// Query 2: Find appointments for a specific patient
const targetPatientEmail = "ahmed.hassan@example.com";
const patient = db.patients.findOne({ email: targetPatientEmail });

print(`\n--- Query 2: Appointments for '${targetPatientEmail}' ---`);
if (!patient) {
  print(`No patient found with email '${targetPatientEmail}'.`);
} else {
  const appointments = db.appointments
    .find({ patientId: patient._id })
    .sort({ appointmentDate: 1 })
    .toArray();

  printjson(appointments);
}

// Queries 3-6 (Person 2):
// - Query 3: Find a doctor's appointments on a specified date
// - Query 4: Update an appointment status
// - Query 5: Cancel an upcoming appointment
// - Query 6: Find completed appointments within a date range
