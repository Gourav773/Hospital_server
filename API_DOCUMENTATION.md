# Hospital Management System - API Documentation

## Overview
Complete RESTful API for Singh Multi Specialist Hospital Management System

### Base URL
```
http://localhost:3000/api
```

### Authentication
All protected endpoints require JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Table of Contents
- [Authentication](#authentication)
- [Users](#users)
- [Doctors](#doctors)
- [Patients](#patients)
- [Treatments](#treatments)
- [Lab Tests & Reports](#lab-tests--reports)
- [Inventory](#inventory)
- [Ambulances](#ambulances)
- [Emergencies](#emergencies)
- [Response Format](#response-format)
- [Error Handling](#error-handling)

---

## Authentication

### Register User
**POST** `/auth/register`
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "SecurePassword123",
  "phone": "+91-9999999999"
}
```
**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "Patient"
  }
}
```

### Login
**POST** `/auth/login`
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "Patient",
    "permissions": [...]
  }
}
```

### Get Current User Profile
**GET** `/auth/profile` (Protected)
**Response:**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+91-9999999999",
    "role": "Patient",
    "permissions": [...]
  }
}
```

### Logout
**POST** `/auth/logout` (Protected)

---

## Users

### Get All Users
**GET** `/users?page=1&limit=10&roleId=1&isActive=true` (Admin only)
**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "pages": 10
  }
}
```

### Get User by ID
**GET** `/users/:id` (Protected)

### Update User
**PUT** `/users/:id` (Protected)
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+91-9999999999",
  "profileImage": "url",
  "isActive": true
}
```

### Delete User
**DELETE** `/users/:id` (Admin only)

### Change Password
**POST** `/users/change-password` (Protected)
```json
{
  "oldPassword": "OldPassword123",
  "newPassword": "NewPassword123"
}
```

---

## Doctors

### Get All Doctors
**GET** `/doctors?page=1&limit=10&specialization=Cardiology&isAvailable=true`

### Get Doctor by ID
**GET** `/doctors/:id`

### Get Doctors by Specialization
**GET** `/doctors/specialization/:specialization`

### Create Doctor
**POST** `/doctors` (Admin/Staff only)
```json
{
  "userId": 5,
  "specialization": "Cardiology",
  "licenseNumber": "LIC123456",
  "yearsOfExperience": 10,
  "consultationFee": 500.00,
  "qualifications": "MD, DM Cardiology"
}
```

### Update Doctor
**PUT** `/doctors/:id` (Admin/Staff/Doctor)
```json
{
  "specialization": "Cardiology",
  "yearsOfExperience": 11,
  "consultationFee": 600.00,
  "isAvailable": true
}
```

---

## Patients

### Get All Patients
**GET** `/patients?page=1&limit=10` (Admin/Doctor/Staff)

### Get Patient by ID
**GET** `/patients/:id`

### Create Patient
**POST** `/patients` (Admin/Staff)
```json
{
  "userId": 10,
  "dateOfBirth": "1990-01-01",
  "gender": "Male",
  "bloodGroup": "O+",
  "address": "123 Main Street",
  "emergencyContact": "+91-9999999999",
  "emergencyContactName": "Jane Doe",
  "medicalHistory": "Hypertension",
  "allergies": "Penicillin",
  "weight": 75.5,
  "height": 180
}
```

### Update Patient
**PUT** `/patients/:id`

### Get Patient History
**GET** `/patients/:id/history`
Returns treatments and reports for a patient.

---

## Treatments

### Get All Treatments
**GET** `/treatments?page=1&limit=10&patientId=1&doctorId=1&status=Completed` (Protected)

### Get Treatment by ID
**GET** `/treatments/:id`

### Create Treatment
**POST** `/treatments` (Admin/Doctor/Staff)
```json
{
  "patientId": 10,
  "doctorId": 5,
  "treatmentDate": "2026-04-06",
  "description": "Cardiac checkup",
  "diagnosis": "High blood pressure",
  "prescription": "Amlodipine 5mg",
  "notes": "Follow up after 1 week",
  "cost": 500.00
}
```

### Update Treatment
**PUT** `/treatments/:id` (Admin/Doctor/Staff)

### Delete Treatment
**DELETE** `/treatments/:id` (Admin only)

---

## Lab Tests & Reports

### Get All Lab Tests
**GET** `/lab-tests?page=1&limit=10&category=Blood&isActive=true`

### Create Lab Test
**POST** `/lab-tests` (Admin/LabStaff)
```json
{
  "testName": "Complete Blood Count",
  "testCode": "CBC",
  "description": "Complete blood count test",
  "cost": 200.00,
  "normalRange": "4.5-11.0",
  "unit": "10^9/L",
  "category": "Blood",
  "turnaroundTime": "24 hours"
}
```

### Get All Reports
**GET** `/reports?page=1&limit=10&patientId=1&status=Completed` (Protected)

### Create Report
**POST** `/reports` (Admin/LabStaff/Doctor)
```json
{
  "patientId": 10,
  "labTestId": 1,
  "value": "7.5",
  "result": "Normal",
  "status": "Pending",
  "notes": "Results are normal",
  "attachment": "url"
}
```

### Get Patient Reports
**GET** `/reports/patient/:patientId`

---

## Inventory

### Get All Inventory
**GET** `/inventory?page=1&limit=10&category=Medicine&status=InStock` (Protected)

### Get Low Stock Items
**GET** `/inventory/low-stock/all`

### Create Inventory Item
**POST** `/inventory` (Admin/Pharmacist)
```json
{
  "itemName": "Aspirin",
  "itemCode": "ASP001",
  "category": "Medicine",
  "quantity": 100,
  "unit": "tablets",
  "purchasePrice": 2.50,
  "sellingPrice": 5.00,
  "supplier": "PharmaCorp",
  "expiryDate": "2026-12-31",
  "location": "Pharmacy A1",
  "minThreshold": 20,
  "maxThreshold": 500
}
```

### Update Inventory
**PUT** `/inventory/:id` (Admin/Pharmacist/Staff)

---

## Ambulances

### Get Available Ambulances
**GET** `/ambulances/available/all` (Public)

### Get All Ambulances
**GET** `/ambulances?page=1&limit=10&status=Available` (Protected)

### Create Ambulance
**POST** `/ambulances` (Admin/EmergencyManager)
```json
{
  "vehicleNumber": "AMB001",
  "model": "Toyota Hiace",
  "driverName": "Rajesh Kumar",
  "driverPhone": "+91-9876543210",
  "driverLicense": "DL123456",
  "capacity": 2,
  "equipmentList": ["oxygen", "stretcher", "defibril..."]
}
```

### Update Ambulance
**PUT** `/ambulances/:id` (Admin/EmergencyManager/Staff)
```json
{
  "status": "Available",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "equipmentList": [...]
}
```

---

## Emergencies

### Report Emergency
**POST** `/emergencies` (Public)
```json
{
  "patientName": "Accident Victim",
  "patientPhone": "+91-9999999999",
  "emergencyType": "Accident",
  "severity": "Critical",
  "description": "Multi-vehicle crash",
  "location": "NH-8, KM 25"
}
```

### Get All Emergencies
**GET** `/emergencies?page=1&limit=10&status=Reported&severity=Critical` (Protected)

### Get Active Emergencies
**GET** `/emergencies/active/all` (Protected)

### Update Emergency
**PUT** `/emergencies/:id` (Protected)
```json
{
  "status": "Dispatched",
  "ambulanceId": 1,
  "doctorId": 5,
  "notes": "First aid applied"
}
```

### Assign Ambulance
**POST** `/emergencies/assign/ambulance` (Admin/EmergencyManager)
```json
{
  "emergencyId": 1,
  "ambulanceId": 1
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "status": 400,
  "error": "Additional error details"
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "total": 100,
    "page": 1,
    "pages": 10
  }
}
```

---

## Error Handling

### HTTP Status Codes
- **200 OK** - Successful request
- **201 Created** - Resource created successfully
- **400 Bad Request** - Invalid request parameters
- **401 Unauthorized** - Missing or invalid authentication
- **403 Forbidden** - Insufficient permissions
- **404 Not Found** - Resource not found
- **500 Internal Server Error** - Server error

### Common Error Responses

**Authentication Error:**
```json
{
  "success": false,
  "message": "Invalid token",
  "status": 401
}
```

**Validation Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "status": 400,
  "errors": [
    { "field": "email", "message": "Valid email is required" }
  ]
}
```

**Permission Error:**
```json
{
  "success": false,
  "message": "Access forbidden",
  "status": 403
}
```

---

## Environment Variables

Create `.env` file in backend directory:
```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=hospital_management
DB_USER=root
DB_PASSWORD=your_password

PORT=3000
NODE_ENV=production

JWT_SECRET=your_very_secure_secret_key_32_chars_minimum
JWT_EXPIRE=7d

CORS_ORIGIN=http://localhost:3001,http://localhost:3002
```

---

## Usage Examples

### Using curl

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "SecurePassword123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123"
  }'
```

**Protected Request:**
```bash
curl -X GET http://localhost:3000/api/users/1 \
  -H "Authorization: Bearer <token>"
```

---

## Support & Contact
For issues or questions, contact: support@hospital.com
