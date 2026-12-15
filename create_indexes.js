// SIS418 - MongoDB Project (Option 2: Clinic Appointment & Medical Services System)
// Author: Person 1
// Purpose: Create collections with $jsonSchema validation and required indexes
//          BEFORE inserting any sample data.

db = db.getSiblingDB("clinic_db");

// ============================================================================
// PART 1: COLLECTION CREATION & SCHEMA VALIDATION ($jsonSchema)
// ============================================================================

/**
 * Creates a collection with $jsonSchema validation if it does not exist,
 * or updates the validator if the collection already exists.
 */
function ensureCollectionWithSchema(collectionName, schema) {
  const exists = db.getCollectionNames().includes(collectionName);

  if (!exists) {
    db.createCollection(collectionName, {
      validator: { $jsonSchema: schema },
      validationLevel: "strict",
      validationAction: "error"
    });
    print(`[Schema] Created collection '${collectionName}' with validation.`);
    return;
  }

  db.runCommand({
    collMod: collectionName,
    validator: { $jsonSchema: schema },
    validationLevel: "strict",
    validationAction: "error"
  });
  print(`[Schema] Updated validation on existing collection '${collectionName}'.`);
}

const collectionSchemas = {
  patients: {
    bsonType: "object",
    required: ["fullName", "email", "phone", "dateOfBirth", "gender"],
    properties: {
      fullName: {
        bsonType: "string",
        description: "Patient full name (required string)."
      },
      email: {
        bsonType: "string",
        pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$",
        description: "Unique patient email address (required string)."
      },
      phone: {
        bsonType: "string",
        description: "Patient phone number (required string)."
      },
      dateOfBirth: {
        bsonType: "date",
        description: "Patient date of birth (required Date)."
      },
      gender: {
        bsonType: "string",
        description: "Patient gender (required string)."
      },
      address: {
        bsonType: "string",
        description: "Optional patient address."
      },
      createdAt: {
        bsonType: "date",
        description: "Optional account creation timestamp."
      }
    }
  },

  specialties: {
    bsonType: "object",
    required: ["name", "description"],
    properties: {
      name: {
        bsonType: "string",
        description: "Unique medical specialty name (required string)."
      },
      description: {
        bsonType: "string",
        description: "Specialty description (required string)."
      }
    }
  },

  doctors: {
    bsonType: "object",
    required: ["fullName", "email", "phone", "specialtyId"],
    properties: {
      fullName: {
        bsonType: "string",
        description: "Doctor full name (required string)."
      },
      email: {
        bsonType: "string",
        pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$",
        description: "Doctor email address (required string)."
      },
      phone: {
        bsonType: "string",
        description: "Doctor phone number (required string)."
      },
      specialtyId: {
        bsonType: "objectId",
        description: "Reference to specialties._id (required ObjectId)."
      },
      yearsOfExperience: {
        bsonType: "number",
        minimum: 0,
        description: "Optional years of clinical experience."
      }
    }
  },

  appointments: {
    bsonType: "object",
    required: ["patientId", "doctorId", "appointmentDate", "status", "services"],
    properties: {
      patientId: {
        bsonType: "objectId",
        description: "Reference to exactly one patients._id (required ObjectId)."
      },
      doctorId: {
        bsonType: "objectId",
        description: "Reference to exactly one doctors._id (required ObjectId)."
      },
      appointmentDate: {
        bsonType: "date",
        description: "Appointment date and time (required Date)."
      },
      status: {
        bsonType: "string",
        enum: ["Scheduled", "Completed", "Cancelled", "No-show"],
        description: "Appointment status (Scheduled, Completed, Cancelled, or No-show)."
      },
      services: {
        bsonType: "array",
        description: "Embedded medical services provided during the visit.",
        items: {
          bsonType: "object",
          required: ["serviceName", "price"],
          properties: {
            serviceName: {
              bsonType: "string",
              description: "Name of the medical service or procedure."
            },
            price: {
              bsonType: "number",
              minimum: 0,
              description: "Service price charged for the visit."
            },
            durationMinutes: {
              bsonType: "number",
              minimum: 1,
              description: "Optional duration in minutes."
            }
          }
        }
      },
      notes: {
        bsonType: "string",
        description: "Optional clinical or booking notes."
      }
    }
  }
};

for (const [collectionName, schema] of Object.entries(collectionSchemas)) {
  ensureCollectionWithSchema(collectionName, schema);
}

// ============================================================================
// PART 2: INDEXES (To be added in the next stage)
// ============================================================================
