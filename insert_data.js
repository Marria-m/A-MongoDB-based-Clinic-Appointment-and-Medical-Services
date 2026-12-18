
// Clinic Appointment & Medical Services System (SIS418 - Option 2)
// Author: Bassant Tarek
// Database: clinic_db
// Run AFTER create_indexes.js
// Compatible with MongoDB Compass Mongosh

{
  db = db.getSiblingDB("clinic_db");

  // ============================================================
  // 1. PATIENTS (8)
  // ============================================================

  const patientsData = [
    {
      fullName: "Ahmed Mohamed",
      email: "ahmed.mohamed@example.com",
      phone: "01012345678",
      dateOfBirth: ISODate("1995-04-12T00:00:00Z"),
      gender: "Male",
      address: "Nasr City, Cairo",
      createdAt: new Date()
    },
    {
      fullName: "Sara Ali",
      email: "sara.ali@example.com",
      phone: "01123456789",
      dateOfBirth: ISODate("1998-09-23T00:00:00Z"),
      gender: "Female",
      address: "Heliopolis, Cairo",
      createdAt: new Date()
    },
    {
      fullName: "Omar Hassan",
      email: "omar.hassan@example.com",
      phone: "01234567890",
      dateOfBirth: ISODate("1987-01-05T00:00:00Z"),
      gender: "Male",
      address: "Dokki, Giza",
      createdAt: new Date()
    },
    {
      fullName: "Mariam Samir",
      email: "mariam.samir@example.com",
      phone: "01098765432",
      dateOfBirth: ISODate("2001-06-17T00:00:00Z"),
      gender: "Female",
      address: "Maadi, Cairo",
      createdAt: new Date()
    },
    {
      fullName: "Youssef Khaled",
      email: "youssef.khaled@example.com",
      phone: "01187654321",
      dateOfBirth: ISODate("1992-11-30T00:00:00Z"),
      gender: "Male",
      address: "6th of October, Giza",
      createdAt: new Date()
    },
    {
      fullName: "Nour Adel",
      email: "nour.adel@example.com",
      phone: "01287654321",
      dateOfBirth: ISODate("2000-03-08T00:00:00Z"),
      gender: "Female",
      address: "Shubra, Cairo",
      createdAt: new Date()
    },
    {
      fullName: "Karim Mostafa",
      email: "karim.mostafa@example.com",
      phone: "01056781234",
      dateOfBirth: ISODate("1985-07-19T00:00:00Z"),
      gender: "Male",
      address: "Faisal, Giza",
      createdAt: new Date()
    },
    {
      fullName: "Hana Ibrahim",
      email: "hana.ibrahim@example.com",
      phone: "01156781234",
      dateOfBirth: ISODate("1997-12-02T00:00:00Z"),
      gender: "Female",
      address: "Zamalek, Cairo",
      createdAt: new Date()
    }
  ];

  patientsData.forEach(p => {
    db.patients.updateOne(
      { email: p.email },
      { $set: p },
      { upsert: true }
    );
  });

  print("Patients inserted/updated: " + patientsData.length);

  // ============================================================
  // 2. SPECIALTIES (3)
  // ============================================================

  const specialtiesData = [
    {
      name: "Cardiology",
      description: "Diagnosis and treatment of heart and blood vessel diseases."
    },
    {
      name: "Dermatology",
      description: "Diagnosis and treatment of skin, hair, and nail conditions."
    },
    {
      name: "Pediatrics",
      description: "Medical care for infants, children, and adolescents."
    }
  ];

  specialtiesData.forEach(s => {
    db.specialties.updateOne(
      { name: s.name },
      { $set: s },
      { upsert: true }
    );
  });

  print("Specialties inserted/updated: " + specialtiesData.length);

  // Retrieve actual specialty ObjectIds
  const cardiologyId =
    db.specialties.findOne({ name: "Cardiology" })._id;

  const dermatologyId =
    db.specialties.findOne({ name: "Dermatology" })._id;

  const pediatricsId =
    db.specialties.findOne({ name: "Pediatrics" })._id;

  // ============================================================
  // 3. DOCTORS (5)
  // Required: fullName, email, phone, specialtyId
  // ============================================================

  const doctorsData = [
    {
      fullName: "Dr. Mahmoud Ibrahim",
      email: "mahmoud.ibrahim@clinic.com",
      phone: "01011112222",
      specialtyId: cardiologyId,
      yearsOfExperience: 15
    },
    {
      fullName: "Dr. Salma Hassan",
      email: "salma.hassan@clinic.com",
      phone: "01022223333",
      specialtyId: dermatologyId,
      yearsOfExperience: 10
    },
    {
      fullName: "Dr. Ahmed Fathy",
      email: "ahmed.fathy@clinic.com",
      phone: "01033334444",
      specialtyId: pediatricsId,
      yearsOfExperience: 12
    },
    {
      fullName: "Dr. Mona Khaled",
      email: "mona.khaled@clinic.com",
      phone: "01044445555",
      specialtyId: cardiologyId,
      yearsOfExperience: 8
    },
    {
      fullName: "Dr. Karim Adel",
      email: "karim.adel@clinic.com",
      phone: "01055556666",
      specialtyId: dermatologyId,
      yearsOfExperience: 7
    }
  ];

  doctorsData.forEach(d => {
    db.doctors.updateOne(
      { email: d.email },
      { $set: d },
      { upsert: true }
    );
  });

  print("Doctors inserted/updated: " + doctorsData.length);

  // Retrieve actual doctor ObjectIds
  const doctor1 = db.doctors.findOne({
    email: "mahmoud.ibrahim@clinic.com"
  })._id;

  const doctor2 = db.doctors.findOne({
    email: "salma.hassan@clinic.com"
  })._id;

  const doctor3 = db.doctors.findOne({
    email: "ahmed.fathy@clinic.com"
  })._id;

  const doctor4 = db.doctors.findOne({
    email: "mona.khaled@clinic.com"
  })._id;

  const doctor5 = db.doctors.findOne({
    email: "karim.adel@clinic.com"
  })._id;

  // Retrieve actual patient ObjectIds
  const patientIds = {};
  patientsData.forEach(p => {
    patientIds[p.email] =
      db.patients.findOne({ email: p.email })._id;
  });

  // ============================================================
  // 4. APPOINTMENTS (EXACTLY 20)
  // ============================================================

  // Remove previous appointment test data before inserting.
  // This guarantees exactly 20 appointments from this script.
  db.appointments.deleteMany({});

  const appointmentsData = [
    // Doctor 1 - Cardiology
    {
      patient: "omar.hassan@example.com",
      doctor: doctor1,
      date: "2026-11-18T11:00:00Z",
      status: "Completed",
      services: [
        { serviceName: "Blood Pressure Check", price: 200, durationMinutes: 15 }
      ],
      notes: "Blood pressure follow-up"
    },
    {
      patient: "mariam.samir@example.com",
      doctor: doctor1,
      date: "2026-12-15T12:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Cardiology Consultation", price: 600, durationMinutes: 30 }
      ],
      notes: "Initial cardiology consultation (pending status update)"
    },
    {
      patient: "ahmed.mohamed@example.com",
      doctor: doctor1,
      date: "2026-12-20T09:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Heart Examination", price: 500, durationMinutes: 30 },
        { serviceName: "ECG Test", price: 350, durationMinutes: 20 }
      ],
      notes: "Regular heart checkup with ECG"
    },
    {
      patient: "sara.ali@example.com",
      doctor: doctor1,
      date: "2026-12-20T11:30:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "ECG Test", price: 350, durationMinutes: 20 }
      ],
      notes: "Electrocardiogram examination"
    },

    // Doctor 2 - Dermatology
    {
      patient: "nour.adel@example.com",
      doctor: doctor2,
      date: "2026-11-22T10:00:00Z",
      status: "Completed",
      services: [
        { serviceName: "Acne Consultation", price: 450, durationMinutes: 30 }
      ],
      notes: "Acne treatment follow-up"
    },
    {
      patient: "hana.ibrahim@example.com",
      doctor: doctor2,
      date: "2026-12-05T12:00:00Z",
      status: "Cancelled",
      services: [
        { serviceName: "Dermatology Consultation", price: 400, durationMinutes: 30 }
      ],
      notes: "Appointment cancelled by patient"
    },
    {
      patient: "youssef.khaled@example.com",
      doctor: doctor2,
      date: "2026-12-28T09:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Skin Examination", price: 400, durationMinutes: 30 }
      ],
      notes: "Skin condition assessment"
    },
    {
      patient: "karim.mostafa@example.com",
      doctor: doctor2,
      date: "2027-01-06T11:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Hair Consultation", price: 350, durationMinutes: 25 }
      ],
      notes: "Hair and scalp examination"
    },

    // Doctor 3 - Pediatrics
    {
      patient: "omar.hassan@example.com",
      doctor: doctor3,
      date: "2026-11-25T11:00:00Z",
      status: "Completed",
      services: [
        { serviceName: "Pediatric Consultation", price: 350, durationMinutes: 30 }
      ],
      notes: "General pediatric consultation"
    },
    {
      patient: "ahmed.mohamed@example.com",
      doctor: doctor3,
      date: "2027-01-04T09:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Child Health Checkup", price: 300, durationMinutes: 30 }
      ],
      notes: "Routine pediatric examination"
    },
    {
      patient: "sara.ali@example.com",
      doctor: doctor3,
      date: "2027-01-05T10:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Vaccination Consultation", price: 250, durationMinutes: 20 }
      ],
      notes: "Vaccination schedule review"
    },
    {
      patient: "mariam.samir@example.com",
      doctor: doctor3,
      date: "2027-01-07T12:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Growth Assessment", price: 300, durationMinutes: 25 }
      ],
      notes: "Growth and development assessment"
    },

    // Doctor 4 - Cardiology
    {
      patient: "youssef.khaled@example.com",
      doctor: doctor4,
      date: "2026-12-02T09:00:00Z",
      status: "Completed",
      services: [
        { serviceName: "Cardiology Consultation", price: 600, durationMinutes: 30 },
        { serviceName: "ECG Test", price: 350, durationMinutes: 20 }
      ],
      notes: "Follow-up cardiology visit and ECG test"
    },
    {
      patient: "karim.mostafa@example.com",
      doctor: doctor4,
      date: "2026-12-08T11:00:00Z",
      status: "No-show",
      services: [
        { serviceName: "Cardiology Consultation", price: 600, durationMinutes: 30 }
      ],
      notes: "Patient did not attend"
    },
    {
      patient: "nour.adel@example.com",
      doctor: doctor4,
      date: "2027-01-05T10:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Heart Examination", price: 500, durationMinutes: 30 }
      ],
      notes: "Heart health assessment"
    },
    {
      patient: "hana.ibrahim@example.com",
      doctor: doctor4,
      date: "2027-01-07T12:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Blood Pressure Check", price: 200, durationMinutes: 15 }
      ],
      notes: "Routine blood pressure check"
    },

    // Doctor 5 - Dermatology
    {
      patient: "sara.ali@example.com",
      doctor: doctor5,
      date: "2026-12-10T10:00:00Z",
      status: "Completed",
      services: [
        { serviceName: "Skin Examination", price: 400, durationMinutes: 30 },
        { serviceName: "Acne Consultation", price: 450, durationMinutes: 30 }
      ],
      notes: "Skin checkup and acne treatment review"
    },
    {
      patient: "ahmed.mohamed@example.com",
      doctor: doctor5,
      date: "2027-01-04T14:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Skin Examination", price: 400, durationMinutes: 30 }
      ],
      notes: "General skin examination"
    },
    {
      patient: "omar.hassan@example.com",
      doctor: doctor5,
      date: "2027-01-06T11:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Hair Consultation", price: 350, durationMinutes: 25 }
      ],
      notes: "Scalp examination"
    },
    {
      patient: "mariam.samir@example.com",
      doctor: doctor5,
      date: "2027-01-07T15:00:00Z",
      status: "Scheduled",
      services: [
        { serviceName: "Dermatology Consultation", price: 400, durationMinutes: 30 }
      ],
      notes: "Follow-up dermatology consultation"
    }
  ];

  const appointmentDocuments = appointmentsData.map(a => {
    const patientId = patientIds[a.patient];

    if (!patientId) {
      throw new Error("Patient not found: " + a.patient);
    }

    return {
      patientId: patientId,
      doctorId: a.doctor,
      appointmentDate: new Date(a.date),
      status: a.status,
      services: a.services,
      notes: a.notes
    };
  });

  if (appointmentDocuments.length !== 20) {
    throw new Error("Expected exactly 20 appointments.");
  }

  const result = db.appointments.insertMany(
    appointmentDocuments
  );

  print("Appointments inserted: " + Object.keys(result.insertedIds).length);
  print("Total appointments: " + db.appointments.countDocuments());

  if (db.appointments.countDocuments() !== 20) {
    throw new Error("Appointment count validation failed!");
  }

  print("Appointment count validation: PASS");

  // ============================================================
  // 5. VALIDATION
  // ============================================================

  print("\n========== DATABASE VALIDATION ==========");

  const patientCount = db.patients.countDocuments();
  const specialtyCount = db.specialties.countDocuments();
  const doctorCount = db.doctors.countDocuments();
  const appointmentCount = db.appointments.countDocuments();

  print("Patients: " + patientCount);
  print("Specialties: " + specialtyCount);
  print("Doctors: " + doctorCount);
  print("Appointments: " + appointmentCount);

  print("\nMinimum record requirements:");

  print("At least 8 patients: " +
    (patientCount >= 8 ? "PASS" : "FAIL"));

  print("At least 3 specialties: " +
    (specialtyCount >= 3 ? "PASS" : "FAIL"));

  print("At least 5 doctors: " +
    (doctorCount >= 5 ? "PASS" : "FAIL"));

  print("At least 20 appointments: " +
    (appointmentCount >= 20 ? "PASS" : "FAIL"));

  // Check appointment references
  const invalidAppointments = db.appointments.aggregate([
    {
      $lookup: {
        from: "patients",
        localField: "patientId",
        foreignField: "_id",
        as: "patient"
      }
    },
    {
      $lookup: {
        from: "doctors",
        localField: "doctorId",
        foreignField: "_id",
        as: "doctor"
      }
    },
    {
      $match: {
        $or: [
          { patient: { $size: 0 } },
          { doctor: { $size: 0 } }
        ]
      }
    }
  ]).toArray();

  print("Appointment references: " +
    (invalidAppointments.length === 0 ? "PASS" : "FAIL"));

  if (invalidAppointments.length > 0) {
    printjson(invalidAppointments);
  }

  // Check doctor specialty references
  const invalidDoctors = db.doctors.aggregate([
    {
      $lookup: {
        from: "specialties",
        localField: "specialtyId",
        foreignField: "_id",
        as: "specialty"
      }
    },
    {
      $match: {
        specialty: { $size: 0 }
      }
    }
  ]).toArray();

  print("Doctor specialty references: " +
    (invalidDoctors.length === 0 ? "PASS" : "FAIL"));

  if (invalidDoctors.length > 0) {
    printjson(invalidDoctors);
  }

  // Check appointment status values
  const invalidStatuses = db.appointments.countDocuments({
    status: {
      $nin: ["Scheduled", "Completed", "Cancelled", "No-show"]
    }
  });

  print("Valid appointment statuses: " +
    (invalidStatuses === 0 ? "PASS" : "FAIL"));

  // ============================================================
  // 6. DISPLAY RECORDS
  // ============================================================

  print("\n========== DOCTORS ==========");

  db.doctors.find().forEach(printjson);

  print("\n========== APPOINTMENTS ==========");

  db.appointments.find()
    .sort({ appointmentDate: 1 })
    .forEach(printjson);

  print("\n========== SCRIPT FINISHED ==========");
}
