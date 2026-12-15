// Verification script for Person 1 (Schemas, Indexes, Queries 1 & 2)
// Author: Mariam Ehab
// Run from project root: mongosh --file tests/verify_person1.js

load("create_indexes.js");

db = db.getSiblingDB("clinic_db");

let passed = 0;
let failed = 0;

function check(label, condition, details) {
  if (condition) {
    passed++;
    print(`[PASS] ${label}`);
  } else {
    failed++;
    print(`[FAIL] ${label}${details ? ` -> ${details}` : ""}`);
  }
}

function expectErrorCode(label, fn, expectedCode) {
  try {
    fn();
    failed++;
    print(`[FAIL] ${label} -> expected error code ${expectedCode}, but operation succeeded`);
  } catch (err) {
    const code = err.code ?? err?.writeErrors?.[0]?.code;
    if (code === expectedCode) {
      passed++;
      print(`[PASS] ${label} (code ${code})`);
    } else {
      failed++;
      print(`[FAIL] ${label} -> expected code ${expectedCode}, got ${code}: ${err.message}`);
    }
  }
}

function planHasStage(stage, targetStage, indexName) {
  if (!stage) return false;
  if (stage.stage === targetStage && (!indexName || stage.indexName === indexName)) {
    return true;
  }
  if (planHasStage(stage.inputStage, targetStage, indexName)) {
    return true;
  }
  return Array.isArray(stage.inputStages)
    ? stage.inputStages.some((child) => planHasStage(child, targetStage, indexName))
    : false;
}

// Track temporary IDs so cleanup leaves clinic_db untouched
const testIds = {
  patientIds: [],
  specialtyIds: [],
  doctorIds: [],
  appointmentIds: []
};

try {
  print("\nRunning Person 1 verification...\n");

  // 1. Check required indexes exist
  const patientIndexes = db.patients.getIndexes().map((i) => i.name);
  const appointmentIndexes = db.appointments.getIndexes().map((i) => i.name);
  const doctorIndexes = db.doctors.getIndexes().map((i) => i.name);

  check("Unique index on patients.email exists", patientIndexes.includes("idx_patients_email_unique"));
  check(
    "Compound unique index on appointments(doctorId, appointmentDate) exists",
    appointmentIndexes.includes("idx_appointments_doctor_date_unique")
  );
  check(
    "Compound index on appointments(patientId, appointmentDate) exists",
    appointmentIndexes.includes("idx_appointments_patient_date")
  );
  check("Index on doctors.specialtyId exists", doctorIndexes.includes("idx_doctors_specialty"));

  // 2. Insert temporary test records
  const specRes = db.specialties.insertOne({
    name: "__verify_Cardiology__",
    description: "Temporary specialty for Person 1 verification"
  });
  testIds.specialtyIds.push(specRes.insertedId);

  const p1Res = db.patients.insertOne({
    fullName: "Verify Patient One",
    email: "verify.patient1@clinic-test.local",
    phone: "+201000000001",
    dateOfBirth: new Date("1995-01-15T00:00:00Z"),
    gender: "Female"
  });
  const p2Res = db.patients.insertOne({
    fullName: "Verify Patient Two",
    email: "verify.patient2@clinic-test.local",
    phone: "+201000000002",
    dateOfBirth: new Date("1992-06-20T00:00:00Z"),
    gender: "Male"
  });
  testIds.patientIds.push(p1Res.insertedId, p2Res.insertedId);

  const d1Res = db.doctors.insertOne({
    fullName: "Dr. Verify One",
    email: "verify.doctor1@clinic-test.local",
    phone: "+201000000011",
    specialtyId: specRes.insertedId,
    yearsOfExperience: 10
  });
  const d2Res = db.doctors.insertOne({
    fullName: "Dr. Verify Two",
    email: "verify.doctor2@clinic-test.local",
    phone: "+201000000012",
    specialtyId: specRes.insertedId,
    yearsOfExperience: 6
  });
  testIds.doctorIds.push(d1Res.insertedId, d2Res.insertedId);

  const slotA = new Date("2026-12-22T10:00:00Z");
  const slotB = new Date("2026-12-22T11:00:00Z");

  const a1Res = db.appointments.insertOne({
    patientId: p1Res.insertedId,
    doctorId: d1Res.insertedId,
    appointmentDate: slotA,
    status: "Scheduled",
    services: [{ serviceName: "Consultation", price: 400, durationMinutes: 30 }]
  });
  const a2Res = db.appointments.insertOne({
    patientId: p1Res.insertedId,
    doctorId: d1Res.insertedId,
    appointmentDate: slotB,
    status: "Completed",
    services: [{ serviceName: "ECG", price: 300, durationMinutes: 15 }]
  });
  const a3Res = db.appointments.insertOne({
    patientId: p2Res.insertedId,
    doctorId: d2Res.insertedId,
    appointmentDate: slotA,
    status: "Scheduled",
    services: [{ serviceName: "Consultation", price: 400 }]
  });
  testIds.appointmentIds.push(a1Res.insertedId, a2Res.insertedId, a3Res.insertedId);

  // 3. Negative tests for uniqueness and schema validation
  expectErrorCode(
    "Reject duplicate patient email",
    () => {
      db.patients.insertOne({
        fullName: "Duplicate Email Patient",
        email: "verify.patient1@clinic-test.local",
        phone: "+201000000099",
        dateOfBirth: new Date("1998-03-10T00:00:00Z"),
        gender: "Male"
      });
    },
    11000
  );

  expectErrorCode(
    "Reject double-booking same doctor at same date/time",
    () => {
      db.appointments.insertOne({
        patientId: p2Res.insertedId,
        doctorId: d1Res.insertedId,
        appointmentDate: slotA,
        status: "Scheduled",
        services: [{ serviceName: "Consultation", price: 400 }]
      });
    },
    11000
  );

  expectErrorCode(
    "Reject invalid appointment status outside enum",
    () => {
      db.appointments.insertOne({
        patientId: p2Res.insertedId,
        doctorId: d1Res.insertedId,
        appointmentDate: new Date("2026-12-22T12:00:00Z"),
        status: "Pending",
        services: [{ serviceName: "Consultation", price: 400 }]
      });
    },
    121
  );

  // 4. Verify Query 1 & Query 2 results and IXSCAN usage
  const doctorsCursor = db.doctors.find({ specialtyId: specRes.insertedId }).sort({ fullName: 1 });
  const doctorsFound = doctorsCursor.toArray();
  check("Query 1 returns doctors for selected specialty", doctorsFound.length === 2, `got ${doctorsFound.length}`);

  const q1Explain = db.doctors.find({ specialtyId: specRes.insertedId }).explain("executionStats");
  check(
    "Query 1 uses IXSCAN (idx_doctors_specialty)",
    planHasStage(q1Explain.queryPlanner.winningPlan, "IXSCAN", "idx_doctors_specialty")
  );

  const patientAppts = db.appointments.find({ patientId: p1Res.insertedId }).sort({ appointmentDate: 1 }).toArray();
  check(
    "Query 2 returns patient appointments in chronological order",
    patientAppts.length === 2 && patientAppts[0].appointmentDate <= patientAppts[1].appointmentDate
  );

  const q2Explain = db.appointments
    .find({ patientId: p1Res.insertedId })
    .sort({ appointmentDate: 1 })
    .explain("executionStats");
  const q2Plan = q2Explain.queryPlanner.winningPlan;
  check(
    "Query 2 uses IXSCAN (idx_appointments_patient_date) without in-memory SORT",
    planHasStage(q2Plan, "IXSCAN", "idx_appointments_patient_date") && !planHasStage(q2Plan, "SORT")
  );
} finally {
  if (testIds.appointmentIds.length) {
    db.appointments.deleteMany({ _id: { $in: testIds.appointmentIds } });
  }
  if (testIds.doctorIds.length) {
    db.doctors.deleteMany({ _id: { $in: testIds.doctorIds } });
  }
  if (testIds.patientIds.length) {
    db.patients.deleteMany({ _id: { $in: testIds.patientIds } });
  }
  if (testIds.specialtyIds.length) {
    db.specialties.deleteMany({ _id: { $in: testIds.specialtyIds } });
  }
  print(`\nSummary: ${passed} passed, ${failed} failed.`);
}

if (failed > 0) {
  throw new Error(`Verification failed with ${failed} failing check(s).`);
}
