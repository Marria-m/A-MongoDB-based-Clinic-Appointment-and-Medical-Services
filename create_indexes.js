// Clinic Appointment & Medical Services System (SIS418 - Option 2)
// Author: Mariam Ehab
// Run this script before insert_data.js to set up collection schemas and indexes.

db = db.getSiblingDB("clinic_db");

// 1. Collections & Schema Validation

function setupCollection(name, schema) {
  const exists = db.getCollectionNames().includes(name);

  if (!exists) {
    db.createCollection(name, {
      validator: { $jsonSchema: schema },
      validationLevel: "strict",
      validationAction: "error"
    });
    print(`Created collection: ${name}`);
    return;
  }

  db.runCommand({
    collMod: name,
    validator: { $jsonSchema: schema },
    validationLevel: "strict",
    validationAction: "error"
  });
  print(`Updated schema validator: ${name}`);
}

const schemas = {
  patients: {
    bsonType: "object",
    required: ["fullName", "email", "phone", "dateOfBirth", "gender"],
    properties: {
      fullName: { bsonType: "string" },
      email: {
        bsonType: "string",
        pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$",
        description: "Must be a valid email format"
      },
      phone: { bsonType: "string" },
      dateOfBirth: { bsonType: "date" },
      gender: { bsonType: "string" },
      address: { bsonType: "string" },
      createdAt: { bsonType: "date" }
    }
  },

  specialties: {
    bsonType: "object",
    required: ["name", "description"],
    properties: {
      name: { bsonType: "string" },
      description: { bsonType: "string" }
    }
  },

  doctors: {
    bsonType: "object",
    required: ["fullName", "email", "phone", "specialtyId"],
    properties: {
      fullName: { bsonType: "string" },
      email: {
        bsonType: "string",
        pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$",
        description: "Must be a valid email format"
      },
      phone: { bsonType: "string" },
      specialtyId: {
        bsonType: "objectId",
        description: "References specialties._id"
      },
      yearsOfExperience: { bsonType: "number", minimum: 0 }
    }
  },

  appointments: {
    bsonType: "object",
    required: ["patientId", "doctorId", "appointmentDate", "status", "services"],
    properties: {
      patientId: {
        bsonType: "objectId",
        description: "References patients._id"
      },
      doctorId: {
        bsonType: "objectId",
        description: "References doctors._id"
      },
      appointmentDate: {
        bsonType: "date",
        description: "Combined date and time of the appointment"
      },
      status: {
        bsonType: "string",
        enum: ["Scheduled", "Completed", "Cancelled", "No-show"]
      },
      services: {
        bsonType: "array",
        items: {
          bsonType: "object",
          required: ["serviceName", "price"],
          properties: {
            serviceName: { bsonType: "string" },
            price: { bsonType: "number", minimum: 0 },
            durationMinutes: { bsonType: "number", minimum: 1 }
          }
        }
      },
      notes: { bsonType: "string" }
    }
  }
};

for (const [name, schema] of Object.entries(schemas)) {
  setupCollection(name, schema);
}

// 2. Indexes

// Prevent duplicate patient accounts by email
db.patients.createIndex(
  { email: 1 },
  { unique: true, name: "idx_patients_email_unique" }
);

// Prevent double-booking a doctor at the exact same date and time
db.appointments.createIndex(
  { doctorId: 1, appointmentDate: 1 },
  { unique: true, name: "idx_appointments_doctor_date_unique" }
);

// Speed up patient appointment lookups and chronological sorting
db.appointments.createIndex(
  { patientId: 1, appointmentDate: 1 },
  { name: "idx_appointments_patient_date" }
);

// Support doctor lookup by specialty and enforce unique specialty names
db.doctors.createIndex(
  { specialtyId: 1 },
  { name: "idx_doctors_specialty" }
);

db.specialties.createIndex(
  { name: 1 },
  { unique: true, name: "idx_specialties_name_unique" }
);

print("\nActive indexes:");
["patients", "specialties", "doctors", "appointments"].forEach((col) => {
  const indexNames = db.getCollection(col).getIndexes().map((idx) => idx.name);
  print(`- ${col}: ${indexNames.join(", ")}`);
});
