// Pipeline 1 – Patient Visit History
db = db.getSiblingDB("clinic_db");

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