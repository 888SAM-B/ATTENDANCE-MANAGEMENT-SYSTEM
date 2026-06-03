// ======================= SEED SCRIPT (MongoDB / Mongoose) =======================
const mongoose = require('mongoose');
require('dotenv').config();

// We'll use the MONGODB_URL or MONGODB_LOCAL_URL from .env, or fallback to localhost
const dbUri = process.env.MONGODB_LOCAL_URL || process.env.MONGODB_URL || 'mongodb://localhost:27017/institutions';

console.log('Connecting to central database using URI:', dbUri);

// Define Central Institution Schema
const InstitutionSchema = new mongoose.Schema({
    dbName: String,
    institutionName: String,
    userId: String,
    password: String,
    Teachers: Array,
});
const Institution = mongoose.model('Institution', InstitutionSchema);

// Schemas for Tenant Databases
const TeacherSchema = new mongoose.Schema({ name: String, staffId: String, password: String, subject: String });
const StudentSchema = new mongoose.Schema({
    name: String,
    class: String,
    rollNumber: String,
    present: { type: [String], default: [] },
    halfDay: { type: [String], default: [] },
    absent: { type: [String], default: [] }
});
const ClassSchema = new mongoose.Schema({ className: String, Students: [{ rollNumber: String, name: String }] });
const AttendanceSchema = new mongoose.Schema({
    className: String,
    date: { type: Date, default: Date.now },
    records: [
        {
            studentId: mongoose.Schema.Types.ObjectId,
            name: String,
            rollNumber: String,
            attendance: [Boolean]
        }
    ],
    present: [{ type: String }],
    halfDay: [{ type: String }],
    absent: [{ type: String }],
    staffId: String,
    timeModified: String,
    finalized: { type: Boolean, default: false }
});

// Helper to construct tenant connection URIs
const getTenantUri = (baseUri, dbName) => {
    try {
        const parsed = new URL(baseUri);
        // Remove trailing slashes and replace the pathname with the tenant database name
        parsed.pathname = `/${dbName}`;
        return parsed.toString();
    } catch (e) {
        // Fallback for URIs that might fail URL parsing (e.g. custom localhost uris)
        if (baseUri.includes('/institutions')) {
            return baseUri.replace('/institutions', `/${dbName}`);
        }
        if (baseUri.includes('/institution')) {
            return baseUri.replace('/institution', `/${dbName}`);
        }
        // Remove trailing query params if present, append dbName, then append params
        const qIndex = baseUri.indexOf('?');
        if (qIndex !== -1) {
            const base = baseUri.substring(0, qIndex);
            const query = baseUri.substring(qIndex);
            const lastSlash = base.lastIndexOf('/');
            if (lastSlash !== -1 && lastSlash > 8) { // check after mongodb://
                return base.substring(0, lastSlash) + `/${dbName}` + query;
            }
            return `${base}/${dbName}${query}`;
        }
        const lastSlash = baseUri.lastIndexOf('/');
        if (lastSlash !== -1 && lastSlash > 8) {
            return baseUri.substring(0, lastSlash) + `/${dbName}`;
        }
        return `${baseUri}/${dbName}`;
    }
};

const classesList = ["BCA", "BBA", "MCA", "MBA", "MSC.CS", "B.SC CS"];

// Seed Data for Institution 1: Albert Einstein Institute
const einsteinStaff = [
    { name: "Dr. Albert Stark", staffId: "ST01", password: "pass", subject: "Computer Networks" },
    { name: "Prof. Bruce Banner", staffId: "ST02", password: "pass", subject: "DBMS" },
    { name: "Dr. Stephen Strange", staffId: "ST03", password: "pass", subject: "Mathematics" },
];

const einsteinStudents = {
    "BCA": [
        { name: "Aarav Patel", rollNumber: "AE-BCA-01" },
        { name: "Aditi Sharma", rollNumber: "AE-BCA-02" },
        { name: "Arjun Verma", rollNumber: "AE-BCA-03" },
        { name: "Diya Iyer", rollNumber: "AE-BCA-04" },
        { name: "Kabir Kapoor", rollNumber: "AE-BCA-05" },
        { name: "Meera Nair", rollNumber: "AE-BCA-06" }
    ],
    "BBA": [
        { name: "Rohan Sen", rollNumber: "AE-BBA-01" },
        { name: "Riya Gupta", rollNumber: "AE-BBA-02" },
        { name: "Ishan Bose", rollNumber: "AE-BBA-03" },
        { name: "Ananya Roy", rollNumber: "AE-BBA-04" },
        { name: "Dev Mehta", rollNumber: "AE-BBA-05" },
        { name: "Tara Joshi", rollNumber: "AE-BBA-06" }
    ],
    "MCA": [
        { name: "Vihaan Bhat", rollNumber: "AE-MCA-01" },
        { name: "Anika Reddy", rollNumber: "AE-MCA-02" },
        { name: "Reyansh Rao", rollNumber: "AE-MCA-03" },
        { name: "Sai Lakshmi", rollNumber: "AE-MCA-04" },
        { name: "Siddharth Hegde", rollNumber: "AE-MCA-05" },
        { name: "Kavya Suresh", rollNumber: "AE-MCA-06" }
    ],
    "MBA": [
        { name: "Aditya Deshmukh", rollNumber: "AE-MBA-01" },
        { name: "Shruti Kulkarni", rollNumber: "AE-MBA-02" },
        { name: "Parth Patil", rollNumber: "AE-MBA-03" },
        { name: "Sneha Joshi", rollNumber: "AE-MBA-04" },
        { name: "Yash Shinde", rollNumber: "AE-MBA-05" },
        { name: "Tanvi More", rollNumber: "AE-MBA-06" }
    ],
    "MSC.CS": [
        { name: "Nehal Jain", rollNumber: "AE-MSC-01" },
        { name: "Pranav Shah", rollNumber: "AE-MSC-02" },
        { name: "Shraddha Agarwal", rollNumber: "AE-MSC-03" },
        { name: "Kunal Singhal", rollNumber: "AE-MSC-04" },
        { name: "Mansi Bansal", rollNumber: "AE-MSC-05" },
        { name: "Raghav Mittal", rollNumber: "AE-MSC-06" }
    ],
    "B.SC CS": [
        { name: "Vivek Mishra", rollNumber: "AE-BSC-01" },
        { name: "Pooja Pandey", rollNumber: "AE-BSC-02" },
        { name: "Amit Tripathi", rollNumber: "AE-BSC-03" },
        { name: "Neha Tiwari", rollNumber: "AE-BSC-04" },
        { name: "Harsh Shukla", rollNumber: "AE-BSC-05" },
        { name: "Shweta Dwivedi", rollNumber: "AE-BSC-06" }
    ]
};

// Seed Data for Institution 2: Newton College
const newtonStaff = [
    { name: "Prof. Charles Xavier", staffId: "ST11", password: "pass", subject: "Software Engineering" },
    { name: "Dr. Jean Grey", staffId: "ST12", password: "pass", subject: "Machine Learning" },
    { name: "Prof. Erik Lehnsherr", staffId: "ST13", password: "pass", subject: "Python Programming" }
];

const newtonStudents = {
    "BCA": [
        { name: "Daniel Craig", rollNumber: "NW-BCA-01" },
        { name: "Emma Watson", rollNumber: "NW-BCA-02" },
        { name: "Rupert Grint", rollNumber: "NW-BCA-03" },
        { name: "Tom Felton", rollNumber: "NW-BCA-04" },
        { name: "Bonnie Wright", rollNumber: "NW-BCA-05" },
        { name: "Matthew Lewis", rollNumber: "NW-BCA-06" }
    ],
    "BBA": [
        { name: "Liam Neeson", rollNumber: "NW-BBA-01" },
        { name: "Keira Knightley", rollNumber: "NW-BBA-02" },
        { name: "Christian Bale", rollNumber: "NW-BBA-03" },
        { name: "Anne Hathaway", rollNumber: "NW-BBA-04" },
        { name: "Gary Oldman", rollNumber: "NW-BBA-05" },
        { name: "Michael Caine", rollNumber: "NW-BBA-06" }
    ],
    "MCA": [
        { name: "Alan Turing", rollNumber: "NW-MCA-01" },
        { name: "Ada Lovelace", rollNumber: "NW-MCA-02" },
        { name: "Grace Hopper", rollNumber: "NW-MCA-03" },
        { name: "Tim Berners-Lee", rollNumber: "NW-MCA-04" },
        { name: "Dennis Ritchie", rollNumber: "NW-MCA-05" },
        { name: "Linus Torvalds", rollNumber: "NW-MCA-06" }
    ],
    "MBA": [
        { name: "Steve Jobs", rollNumber: "NW-MBA-01" },
        { name: "Bill Gates", rollNumber: "NW-MBA-02" },
        { name: "Elon Musk", rollNumber: "NW-MBA-03" },
        { name: "Jeff Bezos", rollNumber: "NW-MBA-04" },
        { name: "Warren Buffett", rollNumber: "NW-MBA-05" },
        { name: "Sheryl Sandberg", rollNumber: "NW-MBA-06" }
    ],
    "MSC.CS": [
        { name: "Donald Knuth", rollNumber: "NW-MSC-01" },
        { name: "Barbara Liskov", rollNumber: "NW-MSC-02" },
        { name: "Ken Thompson", rollNumber: "NW-MSC-03" },
        { name: "Guido van Rossum", rollNumber: "NW-MSC-04" },
        { name: "Yukihiro Matsumoto", rollNumber: "NW-MSC-05" },
        { name: "James Gosling", rollNumber: "NW-MSC-06" }
    ],
    "B.SC CS": [
        { name: "Isaac Newton", rollNumber: "NW-BSC-01" },
        { name: "Marie Curie", rollNumber: "NW-BSC-02" },
        { name: "Galileo Galilei", rollNumber: "NW-BSC-03" },
        { name: "Nikola Tesla", rollNumber: "NW-BSC-04" },
        { name: "Thomas Edison", rollNumber: "NW-BSC-05" },
        { name: "Albert Einstein", rollNumber: "NW-BSC-06" }
    ]
};

async function seedInstitution(instConfig, staffData, studentData) {
    const tenantDbName = instConfig.dbName;
    const tenantUri = getTenantUri(dbUri, tenantDbName);
    console.log(`\n--- Seeding Tenant DB: ${tenantDbName} ---`);
    console.log(`Connecting to tenant URI: ${tenantUri}`);
    
    const tenantConn = await mongoose.createConnection(tenantUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });
    
    // Bind Schemas to Tenant connection
    const TenantTeacher = tenantConn.model('Teacher', TeacherSchema);
    const TenantStudent = tenantConn.model('Student', StudentSchema);
    const TenantClass = tenantConn.model('Class', ClassSchema);
    const TenantAttendance = tenantConn.model('Attendance', AttendanceSchema);

    // Clean Tenant Collections
    await TenantTeacher.deleteMany({});
    await TenantStudent.deleteMany({});
    await TenantClass.deleteMany({});
    await TenantAttendance.deleteMany({});
    console.log(`Cleaned existing collections in ${tenantDbName}.`);

    // 1. Seed Teachers
    const createdTeachers = await TenantTeacher.insertMany(staffData);
    console.log(`Seeded ${createdTeachers.length} staff members.`);

    // 2. Seed Classes & Students
    for (const className of classesList) {
        const studentsForClass = studentData[className] || [];
        
        // Save student records to the Student collection
        const studentDocs = [];
        for (const student of studentsForClass) {
            const doc = new TenantStudent({
                name: student.name,
                class: className,
                rollNumber: student.rollNumber,
                present: [],
                halfDay: [],
                absent: []
            });
            studentDocs.push(doc);
        }
        
        const createdStudents = await TenantStudent.insertMany(studentDocs);
        
        // Build the Class document mapping roll numbers and names
        const classStudentsMapping = createdStudents.map(s => ({
            rollNumber: s.rollNumber,
            name: s.name
        }));

        const newClass = new TenantClass({
            className: className,
            Students: classStudentsMapping
        });
        await newClass.save();
        console.log(`Seeded Class: "${className}" with ${createdStudents.length} students.`);
    }

    // 3. Seed some sample historical attendance (optional, for demo value)
    // We will seed attendance for the first class (BCA) for yesterday and today
    const bcaClass = await TenantClass.findOne({ className: 'BCA' });
    if (bcaClass && bcaClass.Students.length > 0) {
        const todayStr = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        // Seed Yesterday's Attendance
        const recordsYesterday = bcaClass.Students.map((s, idx) => {
            // Mix present / absent
            // attendance array represents periods, say [true, true]
            const att = idx % 3 === 0 ? [false, false] : idx % 3 === 1 ? [true, false] : [true, true];
            return {
                name: s.name,
                rollNumber: s.rollNumber,
                attendance: att
            };
        });

        // Calculate counts
        const presentYes = [];
        const halfYes = [];
        const absentYes = [];

        for (const r of recordsYesterday) {
            const presentCount = r.attendance.filter(v => v).length;
            const studentDoc = await TenantStudent.findOne({ rollNumber: r.rollNumber });
            if (presentCount === 0) {
                absentYes.push(r.rollNumber);
                studentDoc.absent.push(yesterdayStr);
            } else if (presentCount === 2) {
                presentYes.push(r.rollNumber);
                studentDoc.present.push(yesterdayStr);
            } else {
                halfYes.push(r.rollNumber);
                studentDoc.halfDay.push(yesterdayStr);
            }
            await studentDoc.save();
        }

        const yesterdayAttendance = new TenantAttendance({
            className: 'BCA',
            date: yesterday,
            records: recordsYesterday,
            present: presentYes,
            halfDay: halfYes,
            absent: absentYes,
            staffId: staffData[0].staffId,
            timeModified: `${yesterdayStr} (Yesterday) 16:30`,
            finalized: true
        });
        await yesterdayAttendance.save();
        console.log(`Seeded demo finalized attendance for class "BCA" on ${yesterdayStr}`);
    }

    await tenantConn.close();
    console.log(`Connection closed for tenant DB: ${tenantDbName}.`);
}

async function runSeed() {
    try {
        // Connect to central DB
        await mongoose.connect(dbUri, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('Connected to Central Database.');

        // Clean central Institution collection
        await Institution.deleteMany({});
        console.log('Cleaned Central Institution records.');

        // Seeding Institution 1: Albert Einstein Institute
        const inst1 = {
            dbName: "alberteinstein",
            institutionName: "Albert Einstein Institute of Science",
            userId: "einstein_admin",
            password: "pass",
            Teachers: einsteinStaff.map(({ name, staffId, password, subject }) => ({ name, staffId, password, subject }))
        };
        await seedInstitution(inst1, einsteinStaff, einsteinStudents);
        await new Institution(inst1).save();
        console.log(`Successfully added Central record for "${inst1.institutionName}"`);

        // Seeding Institution 2: Newton College
        const inst2 = {
            dbName: "newtoncollege",
            institutionName: "Newton College of Arts and Science",
            userId: "newton_admin",
            password: "pass",
            Teachers: newtonStaff.map(({ name, staffId, password, subject }) => ({ name, staffId, password, subject }))
        };
        await seedInstitution(inst2, newtonStaff, newtonStudents);
        await new Institution(inst2).save();
        console.log(`Successfully added Central record for "${inst2.institutionName}"`);

        console.log('\n=========================================');
        console.log('SEEDING COMPLETED SUCCESSFULLY! 🎉');
        console.log('Central institutions, staff, classes, and students seeded.');
        console.log('=========================================');

    } catch (err) {
        console.error('Seeding process failed:', err);
    } finally {
        await mongoose.connection.close();
        console.log('Central Database connection closed.');
    }
}

runSeed();
