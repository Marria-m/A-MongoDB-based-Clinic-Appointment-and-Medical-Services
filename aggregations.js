// Pipeline 1 – Patient Visit History
db = db.getSiblingDB("clinic_db");
print("\n--- Pipeline 1: Patient Visit History ---");

db.patients.aggregate([
    // lookup fpr apppointment dara 
  { $lookup: {
      from: "appointments",
      localField: "_id",
      foreignField: "patientId",
      as: "appointment"
  }},
  { $unwind: "$appointment" },

  // lookup for doctor data
  { $lookup: {
      from: "doctors",
      localField: "appointment.doctorId",
      foreignField: "_id",
      as: "doctor"
  }},
  { $unwind: "$doctor" },

  // srting dates
  { $sort: { "appointment.appointmentDate": 1 } },

  // group date for each patient 
  { $group: {
      _id: "$_id",
      patientName: { $first: "$fullName" },
      email: { $first: "$email" },
      phone: { $first: "$phone" },
      totalVisits: { $sum: 1 },
      visits: { $push: {
          appointmentDate: "$appointment.appointmentDate",
          status: "$appointment.status",
          doctorName: "$doctor.fullName",
          services: "$appointment.services"
      }}
  }},

  // sort patints by name
  { $sort: { patientName: 1 } }
]).forEach(printjson);

// Pipeline 2 – Doctor Workload
print("\n--- Pipeline 2: Doctor Workload ---");

db.appointments.aggregate([
  // Group appointments by doctorId and count total appointments per doctor
  {
    $group: {
      _id: "$doctorId",
      totalAppointments: { $sum: 1 }
    }
  },

  // Enrich each doctor group with doctor details from doctors collection
  {
    $lookup: {
      from: "doctors",
      localField: "_id",
      foreignField: "_id",
      as: "doctor"
    }
  },
  { $unwind: "$doctor" },

  // Shape final output fields
  {
    $project: {
      _id: 0,
      doctorId: "$_id",
      doctorName: "$doctor.fullName",
      email: "$doctor.email",
      totalAppointments: 1
    }
  },

  // Sort by highest workload first, then alphabetically by doctor name
  { $sort: { totalAppointments: -1, doctorName: 1 } }
]).forEach(printjson);

// Pipeline 3 – Appointment Status Report
// Author: Rawda (Person 6)
print("\n--- Pipeline 3: Appointment Status Report ---");

db.appointments.aggregate([
  // Group appointments by status and count total appointments per status
  {
    $group: {
      _id: "$status",
      totalAppointments: { $sum: 1 }
    }
  },

  // Shape final output fields
  {
    $project: {
      _id: 0,
      status: "$_id",
      totalAppointments: 1
    }
  },

  // Sort by highest count first, then alphabetically by status for deterministic output
  { $sort: { totalAppointments: -1, status: 1 } }
]).forEach(printjson);

// Pipeline 4 – Service Revenue Report
// Author: Rawda (Person 6)
print("\n--- Pipeline 4: Service Revenue Report ---");

db.appointments.aggregate([
  // Count only completed appointments so cancelled, no-show, and future scheduled
  // visits do not inflate delivered service counts or realized revenue
  {
    $match: {
      status: "Completed"
    }
  },

  // Flatten the embedded services array so each provided service is processed separately
  { $unwind: "$services" },

  // Group by service name to count occurrences and calculate total revenue
  {
    $group: {
      _id: "$services.serviceName",
      timesProvided: { $sum: 1 },
      totalRevenue: { $sum: "$services.price" }
    }
  },

  // Shape final output fields
  {
    $project: {
      _id: 0,
      serviceName: "$_id",
      timesProvided: 1,
      totalRevenue: 1
    }
  },

  // Sort by highest revenue first, then times provided, then service name
  { $sort: { totalRevenue: -1, timesProvided: -1, serviceName: 1 } }
]).forEach(printjson);
