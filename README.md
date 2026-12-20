# Clinic Appointment & Medical Services System (MongoDB)

**Course:** SIS418 – MongoDB Project (Option 2)  
**Database:** `clinic_db`  
**Tech Stack:** MongoDB, `mongosh`, MongoDB Compass

---

## 1. Project Overview

This project implements a MongoDB-based backend data layer for a **Clinic Appointment & Medical Services System**. It manages **patients**, **doctors**, **medical specialties**, and **appointments** (including medical services/procedures provided during each visit), demonstrating NoSQL schema design, embedded vs. referenced modeling, indexing for uniqueness and query performance, CRUD operations, and analytical aggregation pipelines.

---

## 2. Project Structure

```text
A-MongoDB-based-Clinic-Appointment-and-Medical-Services/
├── create_indexes.js          # Creates collections/indexes BEFORE data insertion
├── insert_data.js             # Inserts sample specialties, patients, doctors, and appointments
├── queries.js                 # CRUD & Find queries (6 required queries)
├── aggregations.js            # Analytical aggregation pipelines (4 required pipelines)
├── README.md                  # Schema design, modeling decisions, and run instructions
└── screenshots/
    └── compass_view.png       # MongoDB Compass view of collections/indexes
```

---

## 3. Unified Database Schema & Field Conventions

> **Team Contract (Phase 1):** All scripts (`create_indexes.js`, `insert_data.js`, `queries.js`, `aggregations.js`) target the exact same database (`clinic_db`) and must strictly use the collection names, field names, and BSON data types below.

### 3.1 `patients` Collection
Stores registered patient profiles. Minimum sample size: **8 patients**.

| Field | BSON Type | Required | Constraints / Notes |
| :--- | :--- | :---: | :--- |
| `_id` | `ObjectId` | Yes | Auto-generated primary key |
| `fullName` | `String` | Yes | Patient's full name |
| `email` | `String` | Yes | **Unique** (enforced via unique index; store lowercase) |
| `phone` | `String` | Yes | Contact phone number |
| `dateOfBirth` | `Date` | Yes | Stored as `ISODate` / `new Date("YYYY-MM-DD")` |
| `gender` | `String` | Yes | e.g., `"Male"`, `"Female"` |
| `address` | `String` | No | Optional patient address |
| `createdAt` | `Date` | No | Account creation timestamp |

**Example Document:**
```javascript
{
  _id: ObjectId("..."),
  fullName: "Ahmed Hassan",
  email: "ahmed.hassan@example.com",
  phone: "+201001112233",
  dateOfBirth: ISODate("1995-04-12T00:00:00Z"),
  gender: "Male",
  address: "Nasr City, Cairo",
  createdAt: ISODate("2026-12-01T09:00:00Z")
}
```

---

### 3.2 `specialties` Collection
Stores medical specialties offered by the clinic. Minimum sample size: **3 specialties**.

| Field | BSON Type | Required | Constraints / Notes |
| :--- | :--- | :---: | :--- |
| `_id` | `ObjectId` | Yes | Auto-generated primary key |
| `name` | `String` | Yes | **Unique** specialty name (e.g., `"Cardiology"`, `"Dermatology"`, `"Pediatrics"`) |
| `description` | `String` | Yes | Brief description of the medical specialty |

**Example Document:**
```javascript
{
  _id: ObjectId("..."),
  name: "Cardiology",
  description: "Diagnosis and treatment of heart and cardiovascular disorders."
}
```

---

### 3.3 `doctors` Collection
Stores clinic doctors and links each doctor to one specialty. Minimum sample size: **5 doctors**.

| Field | BSON Type | Required | Constraints / Notes |
| :--- | :--- | :---: | :--- |
| `_id` | `ObjectId` | Yes | Auto-generated primary key |
| `fullName` | `String` | Yes | Doctor's full name (e.g., `"Dr. Mona El-Sayed"`) |
| `email` | `String` | Yes | Doctor's email address |
| `phone` | `String` | Yes | Contact phone number |
| `specialtyId` | `ObjectId` | Yes | **Reference** to `specialties._id` |
| `yearsOfExperience` | `Number` | No | Years of clinical practice |

**Example Document:**
```javascript
{
  _id: ObjectId("..."),
  fullName: "Dr. Mona El-Sayed",
  email: "mona.elsayed@clinic.com",
  phone: "+201009998877",
  specialtyId: ObjectId("..."), // References specialties._id
  yearsOfExperience: 12
}
```

---

### 3.4 `appointments` Collection
Stores patient bookings with doctors and the embedded services provided during each visit. Minimum sample size: **20 appointments**.

| Field | BSON Type | Required | Constraints / Notes |
| :--- | :--- | :---: | :--- |
| `_id` | `ObjectId` | Yes | Auto-generated primary key |
| `patientId` | `ObjectId` | Yes | **Reference** to exactly one `patients._id` |
| `doctorId` | `ObjectId` | Yes | **Reference** to exactly one `doctors._id` |
| `appointmentDate` | `Date` | Yes | **Combined Date + Time** (`ISODate`, e.g. `2026-12-20T10:30:00Z`). Compound unique with `doctorId`. |
| `status` | `String` | Yes | Allowed values: `"Scheduled"`, `"Completed"`, `"Cancelled"`, `"No-show"` |
| `services` | `Array<Object>` | Yes | **Embedded documents** of services/procedures provided during the visit |
| `notes` | `String` | No | Optional clinical or booking notes |

**Embedded `services` Subdocument Structure:**

| Field | BSON Type | Required | Notes |
| :--- | :--- | :---: | :--- |
| `serviceName` | `String` | Yes | Name of the service/procedure (e.g., `"Consultation"`, `"ECG"`) |
| `price` | `Number` | Yes | Fee charged for the service at visit time |
| `durationMinutes` | `Number` | No | Approximate procedure duration |

**Example Document:**
```javascript
{
  _id: ObjectId("..."),
  patientId: ObjectId("..."), // References patients._id
  doctorId: ObjectId("..."),  // References doctors._id
  appointmentDate: ISODate("2026-12-20T10:30:00Z"),
  status: "Completed",
  services: [
    { serviceName: "Cardiology Consultation", price: 500, durationMinutes: 30 },
    { serviceName: "ECG", price: 300, durationMinutes: 15 }
  ],
  notes: "Routine cardiac checkup"
}
```

---

## 4. Schema & Design Decisions

### 4.1 Where Embedding Was Used and Why
- **`services` inside `appointments`:**
  - Services performed during a visit belong exclusively to that appointment's context (visit-specific pricing and procedures) and are always retrieved together with the appointment.
  - Embedding avoids extra `$lookup` joins when viewing appointment details or calculating visit/service revenue, and preserves the exact service price charged at the time of the appointment.

### 4.2 Where Referencing Was Used and Why
- **`doctors.specialtyId` -> `specialties._id`:**
  - Multiple doctors share the same specialty. Referencing avoids duplicating specialty descriptions across doctor documents and keeps specialty metadata centralized and easy to update.
- **`appointments.patientId` -> `patients._id` and `appointments.doctorId` -> `doctors._id`:**
  - Patients and doctors are independent entities with unbounded appointment history over time. Storing appointments in their own collection with single `ObjectId` references (`patientId`, `doctorId`) prevents unbounded array growth inside `patients` or `doctors` documents, supports efficient bidirectional queries (patient history vs. doctor schedule), and guarantees each appointment links to exactly one patient and one doctor.

### 4.3 Data Consistency & Modeling Rules Enforcement

| Requirement | How It Is Enforced |
| :--- | :--- |
| Patient email must be unique | Unique index `{ email: 1 }` on `patients` |
| Each appointment references 1 patient & 1 doctor | Single scalar `ObjectId` fields `patientId` and `doctorId` on `appointments` |
| No double-booking for a doctor at the same date & time | Compound unique index `{ doctorId: 1, appointmentDate: 1 }` on `appointments` |
| Services stored as embedded documents | `services` array of subdocuments inside `appointments` |
| Status restricted to 4 allowed states | Standardized enum: `"Scheduled"`, `"Completed"`, `"Cancelled"`, `"No-show"` |

### 4.4 Assumptions & Design Notes
1. **Combined Date & Time (`appointmentDate`):** Storing both date and time in a single `Date` (`ISODate`) field allows the compound unique index `(doctorId, appointmentDate)` to prevent scheduling conflicts at the exact same slot while also enabling range queries for a full day (`$gte` start of day, `$lt` next day) or date window.
2. **Schedule Slot Uniqueness:** Under the strict compound unique index `{ doctorId: 1, appointmentDate: 1 }`, no two appointment documents can share the same doctor and timestamp. Sample data must ensure every `(doctorId, appointmentDate)` pair is distinct.
3. **Script Isolation:** All scripts select `clinic_db` via `db = db.getSiblingDB("clinic_db");` so they execute cleanly via `mongosh --file <script.js>` without shell-only `use` syntax issues.
4. **No Additional Collections:** The four required collections (`patients`, `doctors`, `specialties`, `appointments`) cleanly satisfy all requirements without introducing redundant collections.

---

## 5. Indexes (`create_indexes.js`)

Indexes are created **before** data insertion to guarantee constraint enforcement from the first insert:

| Collection | Index Key(s) | Options | Purpose |
| :--- | :--- | :--- | :--- |
| `patients` | `{ email: 1 }` | `unique: true` | Enforce unique patient email & fast patient lookup |
| `appointments` | `{ doctorId: 1, appointmentDate: 1 }` | `unique: true` | Prevent doctor double-booking & speed up doctor daily schedules |
| `appointments` | `{ patientId: 1, appointmentDate: 1 }` | — | Speed up patient appointment lookups & chronological sorting |
| `doctors` | `{ specialtyId: 1 }` | — | Support fast filtering of doctors by specialty |
| `specialties` | `{ name: 1 }` | `unique: true` | Enforce unique specialty names & fast lookup by name |

---

## 6. CRUD Operations (`queries.js`)

1. **Find all doctors in a selected specialty:** Resolves the target specialty in `specialties` and queries `doctors` by `specialtyId`.
2. **Find appointments for a specific patient:** Resolves the patient in `patients` (by unique `email`) and retrieves their appointments sorted chronologically by `appointmentDate`.
3. **Find a doctor's appointments on a specified date:** Filters `appointments` by `doctorId` and a full-day `ISODate` range (`$gte` start of day, `$lt` end of day).
4. **Update an appointment status:** Updates `status` (e.g., `"Scheduled"` -> `"Completed"` or `"No-show"`) using `updateOne`.
5. **Cancel an upcoming appointment:** Targets a `"Scheduled"` future appointment (`appointmentDate > new Date()`) and updates its `status` to `"Cancelled"`.
6. **Find completed appointments within a date range:** Filters `appointments` where `status: "Completed"` and `appointmentDate` falls within `$gte` / `$lte` bounds.

---

## 7. Aggregation Pipelines (`aggregations.js`)

1. **Patient Visit History:**
   - **Purpose:** Produce each patient's complete visit history with appointment dates, doctor names, and services received.
   - **Stages:** `$lookup` (join `patients` -> `appointments` and `doctors`), `$unwind`, `$sort` (visit dates ascending), `$group` (by patient with `visits` array and `totalVisits`), `$sort` (by `patientName`).
2. **Doctor Workload:**
   - **Purpose:** Count the total number of appointments assigned to each doctor.
   - **Stages:** `$group` (by `doctorId`, count via `$sum: 1` as `totalAppointments`), `$lookup` (enrich with `doctors` details), `$unwind` (`$doctor`), `$project` (suppress `_id`, expose `doctorId`, `doctorName`, `email`, `totalAppointments`), `$sort` (descending by `totalAppointments`, then ascending by `doctorName`).
3. **Appointment Status Report:**
   - **Purpose:** Summarize clinic appointment counts grouped by status (`Scheduled`, `Completed`, `Cancelled`, `No-show`).
   - **Stages:** `$group` (by `status`, count via `$sum: 1` as `totalAppointments`), `$project` (rename `_id` to `status` and suppress `_id`), `$sort` (descending by `totalAppointments`, then ascending by `status`).
4. **Service Revenue Report:**
   - **Purpose:** Calculate how many times each medical service was actually provided and its total realized revenue.
   - **Stages:** `$match` (`status: "Completed"` to exclude `Cancelled`, `No-show`, and future `Scheduled` visits), `$unwind` (`$services`), `$group` (by `services.serviceName`, count via `$sum: 1` as `timesProvided`, revenue via `$sum: "$services.price"` as `totalRevenue`), `$project` (rename `_id` to `serviceName` and suppress `_id`), `$sort` (descending by `totalRevenue`, then `timesProvided`, then ascending by `serviceName`).

---

## 8. How to Run the Project

Ensure MongoDB is running locally, then execute the scripts in strict order using `mongosh`:

```powershell
# 1. Create indexes first (before inserting data)
mongosh --file create_indexes.js

# 2. Insert sample data
mongosh --file insert_data.js

# 3. Run CRUD & Find queries
mongosh --file queries.js

# 4. Run analytical aggregation pipelines
mongosh --file aggregations.js
```

---

## 9. Team Responsibilities

| Member | Scope | Deliverables |
| :--- | :--- | :--- |
| **Mariam Ehab** | Schema docs, Indexes, CRUD Queries 1 & 2 | `README.md` (schema/docs), `create_indexes.js`, `queries.js` (Q1–Q2) |
| **Habeba Hossam** | CRUD Queries 3, 4, 5 & 6 | `queries.js` (Q3–Q6) |
| **Bassant Tarek** | Patients, Specialties, Doctors & Appointments sample data| `insert_data.js` |
| **Doha Yasser (Person 4)** | Aggregation Pipeline 1 – Patient Visit History | `aggregations.js` (P1) |
| **Rahma Bahgat (Person 5)** | Aggregation Pipeline 2 – Doctor Workload; sample data date alignment, Query 3 doctor filter fix & README docs | `aggregations.js` (P2), `insert_data.js`, `queries.js` (Q3), `README.md` |
| **Rawda (Person 6)** | Aggregation Pipelines 3 & 4 | `aggregations.js` (P3–P4) |
