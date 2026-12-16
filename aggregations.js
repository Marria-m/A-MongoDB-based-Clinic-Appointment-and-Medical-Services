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