const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const db = require('../models');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    await db.sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    await db.sequelize.sync({ force: true });
    await db.sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✓ Database synced (tables recreated)');

    // ── 1. ROLES ──
    const rolesData = [
      { name: 'Admin', description: 'System Administrator', permissions: ['*'] },
      { name: 'Doctor', description: 'Doctor', permissions: ['view:patient', 'manage:treatment', 'view:report', 'manage:prescription'] },
      { name: 'Patient', description: 'Patient', permissions: ['view:own_profile', 'view:own_treatment', 'view:own_report', 'book:appointment'] },
      { name: 'Staff', description: 'Hospital Staff', permissions: ['manage:patients', 'manage:appointments', 'view:treatment', 'manage:inventory'] },
      { name: 'LabStaff', description: 'Laboratory Staff', permissions: ['manage:lab_tests', 'manage:reports', 'view:patient'] },
      { name: 'Pharmacist', description: 'Pharmacist', permissions: ['manage:inventory', 'view:prescription'] },
      { name: 'EmergencyManager', description: 'Emergency Manager', permissions: ['manage:emergency', 'manage:ambulance', 'assign:ambulance', 'view:patient'] },
    ];
    const roles = {};
    for (const r of rolesData) {
      const created = await db.Role.create(r);
      roles[r.name] = created;
    }
    console.log('✓ Seeded 7 roles');

    // ── 2. USERS (1 admin + 5 doctors + 5 patients + 2 staff) ──
    const adminUser = await db.User.create({ firstName: 'Admin', lastName: 'Singh', email: 'admin1@hospital.local', password: 'Admin@123', phone: '+91-9800000001', roleId: roles.Admin.id, isActive: true });

    const doctorUsers = [];
    const doctorData = [
      { firstName: 'Rajesh', lastName: 'Sharma', email: 'rajesh.sharma@hospital.local', phone: '+91-9800100001' },
      { firstName: 'Priya', lastName: 'Gupta', email: 'priya.gupta@hospital.local', phone: '+91-9800100002' },
      { firstName: 'Anil', lastName: 'Verma', email: 'anil.verma@hospital.local', phone: '+91-9800100003' },
      { firstName: 'Sunita', lastName: 'Kaur', email: 'sunita.kaur@hospital.local', phone: '+91-9800100004' },
      { firstName: 'Vikram', lastName: 'Patel', email: 'vikram.patel@hospital.local', phone: '+91-9800100005' },
    ];
    for (const d of doctorData) {
      const u = await db.User.create({ ...d, password: 'Doctor@123', roleId: roles.Doctor.id, isActive: true });
      doctorUsers.push(u);
    }

    const patientUsers = [];
    const patientData = [
      { firstName: 'Amit', lastName: 'Kumar', email: 'amit.kumar@mail.com', phone: '+91-9800200001' },
      { firstName: 'Neha', lastName: 'Singh', email: 'neha.singh@mail.com', phone: '+91-9800200002' },
      { firstName: 'Rohit', lastName: 'Mehra', email: 'rohit.mehra@mail.com', phone: '+91-9800200003' },
      { firstName: 'Pooja', lastName: 'Rani', email: 'pooja.rani@mail.com', phone: '+91-9800200004' },
      { firstName: 'Deepak', lastName: 'Tiwari', email: 'deepak.tiwari@mail.com', phone: '+91-9800200005' },
    ];
    for (const p of patientData) {
      const u = await db.User.create({ ...p, password: 'Patient@123', roleId: roles.Patient.id, isActive: true });
      patientUsers.push(u);
    }

    await db.User.create({ firstName: 'Raman', lastName: 'Lal', email: 'raman.lal@hospital.local', password: 'Staff@123', phone: '+91-9800300001', roleId: roles.Staff.id, isActive: true });
    await db.User.create({ firstName: 'Kavita', lastName: 'Devi', email: 'kavita.devi@hospital.local', password: 'Staff@123', phone: '+91-9800300002', roleId: roles.LabStaff.id, isActive: true });
    console.log('✓ Seeded 13 users');

    // ── 3. DOCTORS ──
    const doctorsInfo = [
      { specialization: 'Cardiology', licenseNumber: 'DL-CARD-1001', yearsOfExperience: 15, consultationFee: 800, qualifications: 'MBBS, MD (Cardiology), DM' },
      { specialization: 'Orthopedics', licenseNumber: 'DL-ORTH-1002', yearsOfExperience: 12, consultationFee: 700, qualifications: 'MBBS, MS (Orthopedics)' },
      { specialization: 'Neurology', licenseNumber: 'DL-NEUR-1003', yearsOfExperience: 10, consultationFee: 900, qualifications: 'MBBS, MD (Neurology), DM' },
      { specialization: 'Gynecology', licenseNumber: 'DL-GYNE-1004', yearsOfExperience: 8, consultationFee: 600, qualifications: 'MBBS, MS (Obs & Gynae)' },
      { specialization: 'General Medicine', licenseNumber: 'DL-GENM-1005', yearsOfExperience: 20, consultationFee: 500, qualifications: 'MBBS, MD (General Medicine)' },
    ];
    const doctors = [];
    for (let i = 0; i < 5; i++) {
      const doc = await db.Doctor.create({ userId: doctorUsers[i].id, ...doctorsInfo[i], isAvailable: i < 4 });
      doctors.push(doc);
    }
    console.log('✓ Seeded 5 doctors');

    // ── 4. PATIENTS ──
    const patientsInfo = [
      { patientNumber: 'PT-00001', dateOfBirth: '1990-03-15', gender: 'Male', bloodGroup: 'O+', address: '45 MG Road, Amritsar, Punjab', emergencyContact: '+91-9800500001', emergencyContactName: 'Suresh Kumar', medicalHistory: 'Hypertension since 2018', allergies: 'Penicillin', weight: 72.5, height: 175 },
      { patientNumber: 'PT-00002', dateOfBirth: '1985-07-22', gender: 'Female', bloodGroup: 'A+', address: '12 Mall Road, Ludhiana, Punjab', emergencyContact: '+91-9800500002', emergencyContactName: 'Rakesh Singh', medicalHistory: 'Type 2 Diabetes', allergies: 'None', weight: 60.0, height: 162 },
      { patientNumber: 'PT-00003', dateOfBirth: '1978-11-08', gender: 'Male', bloodGroup: 'B+', address: '78 GT Road, Jalandhar, Punjab', emergencyContact: '+91-9800500003', emergencyContactName: 'Meena Mehra', medicalHistory: 'Asthma', allergies: 'Aspirin, Dust', weight: 85.0, height: 180 },
      { patientNumber: 'PT-00004', dateOfBirth: '1995-01-30', gender: 'Female', bloodGroup: 'AB+', address: '23 Civil Lines, Patiala, Punjab', emergencyContact: '+91-9800500004', emergencyContactName: 'Mohan Rani', medicalHistory: 'No significant history', allergies: 'Sulfa drugs', weight: 55.0, height: 158 },
      { patientNumber: 'PT-00005', dateOfBirth: '1982-09-12', gender: 'Male', bloodGroup: 'O-', address: '56 Rajpura Road, Bathinda, Punjab', emergencyContact: '+91-9800500005', emergencyContactName: 'Anita Tiwari', medicalHistory: 'Previous knee surgery (2020)', allergies: 'None', weight: 78.0, height: 172 },
    ];
    const patients = [];
    for (let i = 0; i < 5; i++) {
      const pat = await db.Patient.create({ userId: patientUsers[i].id, ...patientsInfo[i] });
      patients.push(pat);
    }
    console.log('✓ Seeded 5 patients');

    // ── 5. LAB TESTS ──
    const labTestsData = [
      { testName: 'Complete Blood Count', testCode: 'CBC-001', description: 'Measures different components of blood including RBC, WBC, hemoglobin, platelets', cost: 450, normalRange: '4.5-11.0', unit: '10^3/µL', category: 'Hematology', turnaroundTime: '4 hours', isActive: true },
      { testName: 'Lipid Profile', testCode: 'LPD-002', description: 'Measures cholesterol, triglycerides, HDL, LDL levels', cost: 800, normalRange: '<200', unit: 'mg/dL', category: 'Biochemistry', turnaroundTime: '6 hours', isActive: true },
      { testName: 'Blood Sugar Fasting', testCode: 'BSF-003', description: 'Measures fasting blood glucose level', cost: 150, normalRange: '70-100', unit: 'mg/dL', category: 'Biochemistry', turnaroundTime: '2 hours', isActive: true },
      { testName: 'Thyroid Profile (T3, T4, TSH)', testCode: 'THY-004', description: 'Measures thyroid hormone levels for thyroid function assessment', cost: 1200, normalRange: '0.4-4.0', unit: 'mIU/L', category: 'Biochemistry', turnaroundTime: '24 hours', isActive: true },
      { testName: 'Urine Culture & Sensitivity', testCode: 'UCS-005', description: 'Identifies bacterial infection in urine and antibiotic sensitivity', cost: 650, normalRange: 'No growth', unit: 'CFU/mL', category: 'Microbiology', turnaroundTime: '48 hours', isActive: true },
    ];
    const labTests = [];
    for (const lt of labTestsData) {
      const created = await db.LabTest.create(lt);
      labTests.push(created);
    }
    console.log('✓ Seeded 5 lab tests');

    // ── 6. REPORTS ──
    const reportsData = [
      { patientId: patients[0].id, labTestId: labTests[0].id, reportDate: '2026-04-01', value: '8.2', result: 'Normal', status: 'Completed', notes: 'All blood parameters within normal limits' },
      { patientId: patients[1].id, labTestId: labTests[2].id, reportDate: '2026-04-02', value: '142', result: 'Abnormal', status: 'Reviewed', notes: 'Blood sugar slightly elevated, recommend follow-up' },
      { patientId: patients[2].id, labTestId: labTests[1].id, reportDate: '2026-04-03', value: '245', result: 'Abnormal', status: 'Completed', notes: 'Total cholesterol high, lifestyle changes recommended' },
      { patientId: patients[3].id, labTestId: labTests[3].id, reportDate: '2026-04-04', value: '2.1', result: 'Normal', status: 'Pending', notes: 'Thyroid levels normal' },
      { patientId: patients[4].id, labTestId: labTests[4].id, reportDate: '2026-04-05', value: 'E. coli >100000', result: 'Critical', status: 'Reviewed', notes: 'Urinary tract infection confirmed, sensitive to Nitrofurantoin' },
    ];
    for (const r of reportsData) {
      await db.Report.create(r);
    }
    console.log('✓ Seeded 5 reports');

    // ── 7. TREATMENTS ──
    const treatmentsData = [
      { patientId: patients[0].id, doctorId: doctors[0].id, treatmentDate: '2026-04-01', description: 'Blood pressure management and medication adjustment', diagnosis: 'Hypertension Stage II', prescription: 'Amlodipine 5mg OD, Losartan 50mg OD', notes: 'Follow-up in 2 weeks', status: 'Completed', cost: 1500 },
      { patientId: patients[1].id, doctorId: doctors[4].id, treatmentDate: '2026-04-02', description: 'Diabetes management with dietary counseling', diagnosis: 'Type 2 Diabetes Mellitus', prescription: 'Metformin 500mg BD, Glimepiride 1mg OD', notes: 'Strict diet control advised', status: 'Completed', cost: 1200 },
      { patientId: patients[2].id, doctorId: doctors[1].id, treatmentDate: '2026-04-03', description: 'Knee pain assessment and physiotherapy plan', diagnosis: 'Osteoarthritis - Left Knee', prescription: 'Diclofenac 50mg BD, Calcium + Vitamin D3', notes: 'Physiotherapy 3 times/week', status: 'In-Progress', cost: 2000 },
      { patientId: patients[3].id, doctorId: doctors[3].id, treatmentDate: '2026-04-05', description: 'Routine prenatal checkup', diagnosis: 'Normal Pregnancy (28 weeks)', prescription: 'Folic Acid, Iron supplements', notes: 'Next ultrasound scheduled in 4 weeks', status: 'Scheduled', cost: 800 },
      { patientId: patients[4].id, doctorId: doctors[2].id, treatmentDate: '2026-04-06', description: 'Headache evaluation and neurological examination', diagnosis: 'Migraine with aura', prescription: 'Sumatriptan 50mg SOS, Propranolol 20mg BD', notes: 'MRI brain recommended if frequency increases', status: 'Completed', cost: 1800 },
    ];
    for (const t of treatmentsData) {
      await db.Treatment.create(t);
    }
    console.log('✓ Seeded 5 treatments');

    // ── 8. INVENTORY ──
    const inventoryData = [
      { itemName: 'Paracetamol 500mg', itemCode: 'MED-PCM-001', category: 'Medicine', quantity: 500, minThreshold: 100, maxThreshold: 1000, unit: 'Tablets', purchasePrice: 1.50, sellingPrice: 3.00, supplier: 'Cipla Pharmaceuticals', expiryDate: '2027-06-15', location: 'Pharmacy - Shelf A1', status: 'InStock' },
      { itemName: 'Surgical Gloves (Medium)', itemCode: 'SUP-GLV-002', category: 'Supplies', quantity: 45, minThreshold: 50, maxThreshold: 500, unit: 'Boxes', purchasePrice: 180, sellingPrice: 250, supplier: 'MedSupply India', expiryDate: '2027-12-30', location: 'Store Room - Rack 3', status: 'LowStock' },
      { itemName: 'Digital Thermometer', itemCode: 'EQP-THR-003', category: 'Equipment', quantity: 20, minThreshold: 5, maxThreshold: 50, unit: 'Pieces', purchasePrice: 350, sellingPrice: 500, supplier: 'Omron Healthcare', expiryDate: null, location: 'Equipment Room - Cabinet B', status: 'InStock' },
      { itemName: 'Amoxicillin 250mg', itemCode: 'MED-AMX-004', category: 'Medicine', quantity: 0, minThreshold: 50, maxThreshold: 500, unit: 'Capsules', purchasePrice: 3.00, sellingPrice: 6.00, supplier: 'Sun Pharma', expiryDate: '2026-08-20', location: 'Pharmacy - Shelf B2', status: 'OutOfStock' },
      { itemName: 'IV Fluid NS 500ml', itemCode: 'SUP-IVF-005', category: 'Supplies', quantity: 150, minThreshold: 30, maxThreshold: 300, unit: 'Bottles', purchasePrice: 45, sellingPrice: 80, supplier: 'Baxter India', expiryDate: '2027-03-10', location: 'Pharmacy - Cold Storage', status: 'InStock' },
    ];
    for (const inv of inventoryData) {
      await db.Inventory.create(inv);
    }
    console.log('✓ Seeded 5 inventory items');

    // ── 9. AMBULANCES ──
    const ambulancesData = [
      { vehicleNumber: 'PB-10-AX-1234', model: 'Tata Winger (ALS)', driverName: 'Harpreet Singh', driverPhone: '+91-9800400001', driverLicense: 'PB-DL-2020-11234', capacity: 2, status: 'Available', latitude: 31.6340, longitude: 74.8723, equipmentList: ['Defibrillator', 'Oxygen Cylinder', 'Stretcher', 'First Aid Kit'], lastServiceDate: '2026-03-01', insuranceExpiry: '2027-01-15' },
      { vehicleNumber: 'PB-10-BX-5678', model: 'Force Traveller (BLS)', driverName: 'Gurdeep Lal', driverPhone: '+91-9800400002', driverLicense: 'PB-DL-2019-25678', capacity: 3, status: 'InUse', latitude: 31.6200, longitude: 74.8500, equipmentList: ['Oxygen Cylinder', 'Stretcher', 'First Aid Kit'], lastServiceDate: '2026-02-15', insuranceExpiry: '2026-12-30' },
      { vehicleNumber: 'PB-10-CX-9012', model: 'Tata Winger (ALS)', driverName: 'Raju Prasad', driverPhone: '+91-9800400003', driverLicense: 'PB-DL-2021-39012', capacity: 2, status: 'Available', latitude: 31.6450, longitude: 74.8900, equipmentList: ['Defibrillator', 'Ventilator', 'Oxygen Cylinder', 'Stretcher', 'Cardiac Monitor'], lastServiceDate: '2026-03-20', insuranceExpiry: '2027-03-20' },
      { vehicleNumber: 'PB-10-DX-3456', model: 'Mahindra Supro Ambulance', driverName: 'Sunil Yadav', driverPhone: '+91-9800400004', driverLicense: 'PB-DL-2018-43456', capacity: 1, status: 'Maintenance', latitude: null, longitude: null, equipmentList: ['Oxygen Cylinder', 'Stretcher'], lastServiceDate: '2026-01-10', insuranceExpiry: '2026-07-10' },
      { vehicleNumber: 'PB-10-EX-7890', model: 'Force Traveller (ALS)', driverName: 'Baldev Raj', driverPhone: '+91-9800400005', driverLicense: 'PB-DL-2022-57890', capacity: 2, status: 'Available', latitude: 31.6380, longitude: 74.8650, equipmentList: ['Defibrillator', 'Oxygen Cylinder', 'Stretcher', 'First Aid Kit', 'Suction Unit'], lastServiceDate: '2026-03-28', insuranceExpiry: '2027-05-01' },
    ];
    const ambulances = [];
    for (const a of ambulancesData) {
      const created = await db.Ambulance.create(a);
      ambulances.push(created);
    }
    console.log('✓ Seeded 5 ambulances');

    // ── 10. EMERGENCIES ──
    const emergenciesData = [
      { patientId: patients[0].id, patientName: 'Amit Kumar', patientPhone: '+91-9800200001', emergencyType: 'Medical', severity: 'High', description: 'Severe chest pain and shortness of breath, suspected cardiac event', location: 'Near Guru Nanak Hospital, GT Road, Amritsar', ambulanceId: ambulances[1].id, doctorId: doctors[0].id, status: 'InTransit', reportedAt: '2026-04-06T08:30:00', notes: 'Patient conscious, BP 170/100' },
      { patientId: patients[2].id, patientName: 'Rohit Mehra', patientPhone: '+91-9800200003', emergencyType: 'Accident', severity: 'Critical', description: 'Road traffic accident, multiple injuries, bleeding from head', location: 'NH-1, Near Phagwara Bypass, Jalandhar', ambulanceId: ambulances[0].id, doctorId: doctors[1].id, status: 'Dispatched', reportedAt: '2026-04-06T09:15:00', notes: 'Trauma team alerted' },
      { patientId: null, patientName: 'Ramesh Chand', patientPhone: '+91-9800600001', emergencyType: 'Medical', severity: 'Medium', description: 'Elderly patient with high fever and difficulty breathing', location: '15 Civil Lines, Patiala', ambulanceId: ambulances[2].id, doctorId: doctors[4].id, status: 'Completed', reportedAt: '2026-04-05T14:00:00', resolvedAt: '2026-04-05T16:30:00', notes: 'Patient stabilized and admitted to ward' },
      { patientId: patients[4].id, patientName: 'Deepak Tiwari', patientPhone: '+91-9800200005', emergencyType: 'Trauma', severity: 'High', description: 'Fall from height at construction site, suspected spinal injury', location: 'Industrial Area Phase 2, Bathinda', ambulanceId: ambulances[4].id, doctorId: doctors[2].id, status: 'Arrived', reportedAt: '2026-04-06T07:45:00', notes: 'Spinal board used, patient immobilized' },
      { patientId: null, patientName: 'Sita Devi', patientPhone: '+91-9800600002', emergencyType: 'Other', severity: 'Low', description: 'Pregnant woman in labor, needs transport to hospital', location: 'Village Majitha, Amritsar District', ambulanceId: null, doctorId: doctors[3].id, status: 'Reported', reportedAt: '2026-04-06T10:00:00', notes: 'Ambulance being dispatched' },
    ];
    for (const e of emergenciesData) {
      await db.Emergency.create(e);
    }
    console.log('✓ Seeded 5 emergencies');

    console.log('\n═══════════════════════════════════════════');
    console.log('  ✅ Database seeding completed successfully!');
    console.log('═══════════════════════════════════════════');
    console.log('\n  Login credentials:');
    console.log('  Admin  → admin1@hospital.local / Admin@123');
    console.log('  Doctor → rajesh.sharma@hospital.local / Doctor@123');
    console.log('  Patient→ amit.kumar@mail.com / Patient@123');
    console.log('');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
