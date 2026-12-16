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
const targetPatientEmail = "ahmed.mohamed@example.com";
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

// Queries 3-6 (Habeba Hossam):
// - Query 3: Find a doctor's appointments on a specified date
{
  const targetDoctorEmail = "dr.smith@example.com"; // <-- use an email from insert_data.js
  const targetDate = "2026-12-20";                          // <-- use a date that has appointments

  print(`\n--- Query 3: Appointments of '${targetDoctorEmail}' on ${targetDate} ---`);

  const doctor = db.doctors.findOne({ email: targetDoctorEmail });

  if (!doctor) {
    print(`No doctor found with email '${targetDoctorEmail}'.`);
  } else {
    // Whole day range: [00:00:00 , next day 00:00:00)
    const dayStart = new Date(`${targetDate}T00:00:00.000Z`);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const dayAppointments = db.appointments
      .find({
        doctorId: doctor._id,
        appointmentDate: { $gte: dayStart, $lt: dayEnd }
      })
      .sort({ appointmentDate: 1 })
      .toArray();

    print(`Doctor: ${doctor.fullName} | Found: ${dayAppointments.length} appointment(s)`);
    printjson(dayAppointments);
  }
}
// - Query 4: Update an appointment status
{
  print("\n--- Query 4: Update appointment status (Scheduled -> Completed) ---");

  const toUpdate = db.appointments.findOne(
    { status: "Scheduled", appointmentDate: { $lt: new Date() } },
    {},
    { sort: { appointmentDate: 1 } }
  );
  // fallback for shells that don't accept the options form above:
  const target = toUpdate || db.appointments
    .find({ status: "Scheduled", appointmentDate: { $lt: new Date() } })
    .sort({ appointmentDate: 1 })
    .limit(1)
    .toArray()[0];

  if (!target) {
    print("No past 'Scheduled' appointment found to update.");
  } else {
    print(`Before: _id=${target._id}, status=${target.status}`);

    const updateResult = db.appointments.updateOne(
      { _id: target._id, status: "Scheduled" },
      { $set: { status: "Completed" } }
    );
    printjson(updateResult);

    const after = db.appointments.findOne({ _id: target._id }, { status: 1, appointmentDate: 1 });
    print("After:");
    printjson(after);
  }
}
// - Query 5: Cancel an upcoming appointment
{
  const cancelPatientEmail = "ahmed.mohamed@example.com"; // same patient used in Query 2

  print(`\n--- Query 5: Cancel next upcoming appointment of '${cancelPatientEmail}' ---`);

  const cancelPatient = db.patients.findOne({ email: cancelPatientEmail });

  if (!cancelPatient) {
    print(`No patient found with email '${cancelPatientEmail}'.`);
  } else {
    const upcomingFilter = {
      patientId: cancelPatient._id,
      status: "Scheduled",
      appointmentDate: { $gt: new Date() } //future appointments only
    };

    const nextUpcoming = db.appointments
      .find(upcomingFilter)
      .sort({ appointmentDate: 1 })
      .limit(1)
      .toArray()[0];

    if (!nextUpcoming) {
      print("This patient has no upcoming 'Scheduled' appointment to cancel.");
    } else {
      print(`Cancelling: _id=${nextUpcoming._id}, date=${nextUpcoming.appointmentDate.toISOString()}`);

      // Filter on _id + status + future date again so we never cancel
      // an appointment that was changed in the meantime.
      const cancelResult = db.appointments.updateOne(
        { _id: nextUpcoming._id, status: "Scheduled", appointmentDate: { $gt: new Date() } },
        { $set: { status: "Cancelled", notes: "Cancelled by patient request" } }
      );
      printjson(cancelResult);

      printjson(db.appointments.findOne({ _id: nextUpcoming._id }));
    }
  }
}

// - Query 6: Find completed appointments within a date range
{
  const rangeStart = new Date("2026-01-01T00:00:00.000Z");
  const rangeEnd = new Date("2026-12-31T23:59:59.999Z");

  print(`\n--- Query 6: Completed appointments between ${rangeStart.toISOString()} and ${rangeEnd.toISOString()} ---`);

  const completed = db.appointments
    .find(
      {
        status: "Completed",
        appointmentDate: { $gte: rangeStart, $lte: rangeEnd }
      },
      { patientId: 1, doctorId: 1, appointmentDate: 1, status: 1, services: 1 } //display in the results only
    )
    .sort({ appointmentDate: 1 })
    .toArray();

  print(`Found: ${completed.length} completed appointment(s)`);
  printjson(completed);
}