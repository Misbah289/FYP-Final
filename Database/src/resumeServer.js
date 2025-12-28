const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(helmet());
app.use(cors({
  origin: (origin, cb) => cb(null, true),
  credentials: true
}));

const uploadDir = path.join(__dirname, 'uploads', 'resumes');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const id = Math.floor(Math.random()*1000000);
    const ext = path.extname(file.originalname) || '.txt';
    cb(null, `resume-${id}-${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'resume-parser-node' });
});

app.post('/api/resume/parse', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file' });
    const filePath = req.file.path;
    const ext = path.extname(filePath).toLowerCase();
    let text = '';
    if (ext === '.txt') {
      text = fs.readFileSync(filePath, 'utf8');
    }
    const keywords = ['python','javascript','java','react','node','sql','mongodb','postgresql','aws','docker'];
    const found = []; const lower = (text||'').toLowerCase();
    keywords.forEach(k => { if (lower.includes(k)) found.push(k.toUpperCase()); });
    res.json({ success: true, message: 'Parsed', data: {
      raw_text: text || null,
      extracted_skills: found,
      extracted_education: [],
      extracted_experience: [],
      extracted_certifications: [],
      confidence_score: text ? 60 : 20
    }});
  } catch (e) {
    console.error('Parse error', e);
    res.status(500).json({ success: false, message: 'Failed to parse' });
  }
});

const port = 8001;
app.listen(port, () => {
  console.log(`Resume parser node server running at http://localhost:${port}`);
});
app.get('/', (req, res) => {
  res.send('Resume Parser Node API running. Use /health or POST /api/resume/parse');
});
