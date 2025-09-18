const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10gb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// File to store complaints
const DATA_FILE = 'complaints.json';
const ADMIN_FILE = 'admins.json';

// Create files if not exist
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify([]));
if (!fs.existsSync(ADMIN_FILE)) {
  const admins = [
    { username: "official1", password: "pass123" },
    { username: "official2", password: "pass456" }
  ];
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admins, null, 2));
}

// Status workflow
const STATUS_FLOW = ['Pending', 'Processing', 'Final Review', 'Completed'];

// ===== Routes =====

// Admin login
app.post('/admin-login', (req, res) => {
  const { username, password } = req.body;
  const admins = JSON.parse(fs.readFileSync(ADMIN_FILE));
  const admin = admins.find(a => a.username === username && a.password === password);
  if (admin) res.json({ success: true });
  else res.json({ success: false, message: 'Invalid credentials' });
});

// Submit complaint
app.post('/submit', (req, res) => {
  const complaints = JSON.parse(fs.readFileSync(DATA_FILE));
  const newComplaint = {
    id: Date.now(),
    subject: req.body.subject,
    category: req.body.category,
    description: req.body.description,
    latitude: req.body.latitude,
    longitude: req.body.longitude,
    locationName: req.body.locationName || '',
    reporter: req.body.reporter || 'Anonymous',
    photoURL: req.body.photoURL || '',
    status: 'Pending'
  };
  complaints.push(newComplaint);
  fs.writeFileSync(DATA_FILE, JSON.stringify(complaints, null, 2));
  res.json({ success: true, complaint: newComplaint });
});

// Get all complaints
app.get('/complaints', (req, res) => {
  const complaints = JSON.parse(fs.readFileSync(DATA_FILE));
  res.json(complaints);
});

// Update complaint status (move to next stage)
app.put('/update-status/:id', (req, res) => {
  const complaints = JSON.parse(fs.readFileSync(DATA_FILE));
  const id = parseInt(req.params.id);
  const complaint = complaints.find(c => c.id === id);

  if (complaint) {
    const currentIndex = STATUS_FLOW.indexOf(complaint.status);
    if (currentIndex < STATUS_FLOW.length - 1) {
      complaint.status = STATUS_FLOW[currentIndex + 1];
      fs.writeFileSync(DATA_FILE, JSON.stringify(complaints, null, 2));
      res.json({ success: true, newStatus: complaint.status });
    } else {
      res.json({ success: false, message: 'Complaint already completed' });
    }
  } else {
    res.json({ success: false, message: 'Complaint not found' });
  }
});

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

