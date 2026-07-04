const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const { GoogleGenAI, GoogleGenAIClient, GoogleGenAIDeveloperKey, GoogleGenerativeAI } = require('@google/generative-ai');

// Tech dictionary for local regex skills extraction (fallback)
const TECH_DICTIONARY = [
  'javascript', 'typescript', 'react', 'redux', 'angular', 'vue', 'node', 'express', 'nextjs', 
  'python', 'django', 'flask', 'fastapi', 'java', 'spring', 'c++', 'c#', 'dotnet', 'ruby', 'rails', 
  'php', 'laravel', 'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'firebase', 'sqlite', 'oracle',
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'github', 'gitlab', 'ci/cd',
  'machine learning', 'deep learning', 'nlp', 'data science', 'pandas', 'numpy', 'scikit-learn', 
  'pytorch', 'tensorflow', 'keras', 'statistics', 'tableau', 'powerbi', 'excel', 'html', 'css', 
  'tailwind', 'bootstrap', 'sass', 'figma', 'ui/ux', 'agile', 'scrum', 'jira', 'rest api', 'graphql'
];

/**
 * Parse a PDF resume and return structured metadata
 * @param {Buffer} fileBuffer - The uploaded file buffer
 * @returns {Promise<Object>} Structured parsed resume object
 */
exports.parseResume = async (fileBuffer) => {
  try {
    let text = '';
    
    // Check magic numbers to see if it is a PDF or zip (docx)
    if (fileBuffer[0] === 0x25 && fileBuffer[1] === 0x50 && fileBuffer[2] === 0x44 && fileBuffer[3] === 0x46) {
      // PDF File (%PDF)
      const pdfData = await pdf(fileBuffer);
      text = pdfData.text || '';
    } else if (fileBuffer[0] === 0x50 && fileBuffer[1] === 0x4b && fileBuffer[2] === 0x03 && fileBuffer[3] === 0x04) {
      // DOCX File (PK zip)
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      text = result.value || '';
    } else {
      // Fallback text parsing
      try {
        const pdfData = await pdf(fileBuffer);
        text = pdfData.text || '';
      } catch (err) {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        text = result.value || '';
      }
    }

    // Check if Gemini API key is configured
    if (process.env.GEMINI_API_KEY) {
      try {
        return await parseWithGemini(text);
      } catch (geminiError) {
        console.warn('Gemini parser failed, falling back to regex parser:', geminiError.message);
        return parseLocalFallback(text);
      }
    } else {
      console.log('No GEMINI_API_KEY found, using local regex resume parser.');
      return parseLocalFallback(text);
    }
  } catch (error) {
    console.error('Failed to parse resume:', error);
    throw new Error(`Resume parsing failed: ${error.message}`);
  }
};

/**
 * Advanced resume parsing using Google Gemini API
 */
async function parseWithGemini(text) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // We use gemini-1.5-flash as it is fast and efficient for text tasks
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
You are an expert AI Resume Parser and ATS (Applicant Tracking System) Score Checker.
Analyze the following raw resume text and extract its core components.
You MUST respond with a valid, clean JSON object ONLY. Do NOT wrap the JSON in markdown code blocks (\`\`\`json ... \`\`\`), do NOT output any introductory or summary text.

Here is the exact JSON structure you must follow:
{
  "skills": ["Skill1", "Skill2", ...],
  "education": [
    {
      "institution": "University/College Name",
      "degree": "B.Tech / B.Sc / etc.",
      "fieldOfStudy": "Computer Science / Electrical / etc.",
      "gradYear": "2025"
    }
  ],
  "experience": [
    {
      "title": "Intern / Developer / etc.",
      "company": "Company Name",
      "duration": "June 2024 - August 2024",
      "description": "Short summary of work done"
    }
  ],
  "cgpa": 8.5, // Numeric float out of 10. If out of 4, scale to 10 (e.g. 3.4/4 -> 8.5). If not found, set to 0.
  "atsScore": 78, // Integer from 0 to 100 representing resume strength, structure, and keyword density.
  "suggestions": ["Add a summary section", "Include more quantitative impact in experience", "Include React/Node keys if aiming for full-stack"]
}

Raw Resume Text to Parse:
-----------------------
${text}
-----------------------
`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text().trim();
  
  // Clean potential markdown wrappers
  let jsonString = responseText;
  if (jsonString.startsWith('```')) {
    jsonString = jsonString.replace(/^```(json)?\n?/, '').replace(/\n?```$/, '');
  }

  return JSON.parse(jsonString.trim());
}

/**
 * Rule-based fallback parser using regular expressions and term dictionaries
 */
function parseLocalFallback(text) {
  const normalizedText = text.toLowerCase();
  
  // 1. Extract Skills using tech dictionary
  const skills = [];
  TECH_DICTIONARY.forEach(tech => {
    // Look for boundaries around the tech term to avoid substring issues (e.g., 'c' in 'act')
    const regex = new RegExp(`\\b${tech.replace('++', '\\+\\+')}\\b`, 'i');
    if (regex.test(normalizedText)) {
      // Capitalize first letter of each word
      const formattedTech = tech.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      skills.push(formattedTech);
    }
  });

  // 2. Extract CGPA / GPA
  let cgpa = 0.0;
  // Patterns like: cgpa: 8.5, gpa 3.5/4.0, pointer 8.2, 9.1 cgpa
  const cgpaPatterns = [
    /(?:cgpa|gpa|pointer|percentage)\s*(?:of|is|:)?\s*([0-9]+(?:\.[0-9]+)?)/i,
    /([0-9]+(?:\.[0-9]+)?)\s*(?:cgpa|gpa|pointer)/i,
    /\b([0-9]\.[0-9]{1,2})\b/
  ];

  for (const pattern of cgpaPatterns) {
    const match = normalizedText.match(pattern);
    if (match) {
      let val = parseFloat(match[1]);
      // If it looks like a 4-point GPA, scale it to 10
      if (val > 0 && val <= 4.0) {
        val = (val / 4.0) * 10;
      }
      // If it looks like percentage, scale to 10-point
      if (val > 10 && val <= 100) {
        val = val / 10.0;
      }
      if (val > 0 && val <= 10.0) {
        cgpa = Math.round(val * 100) / 100;
        break;
      }
    }
  }

  // 3. Extract Education (basic search for degrees/years)
  const education = [];
  const eduKeywords = ['bachelor', 'master', 'btech', 'mtech', 'b.tech', 'm.tech', 'bsc', 'msc', 'b.sc', 'm.sc', 'phd', 'diploma', 'high school', 'school', 'university', 'college', 'institute'];
  const lines = text.split('\n');
  
  lines.forEach(line => {
    const lineLower = line.toLowerCase();
    const hasEduKeyword = eduKeywords.some(keyword => lineLower.includes(keyword));
    if (hasEduKeyword && line.trim().length > 10) {
      // Extract year if present
      const yearMatch = line.match(/\b(19|20)\d{2}\b/);
      const gradYear = yearMatch ? yearMatch[0] : 'N/A';
      
      // Basic breakdown of the line
      education.push({
        institution: line.substring(0, 40).trim() + (line.length > 40 ? '...' : ''),
        degree: lineLower.includes('bachelor') || lineLower.includes('btech') || lineLower.includes('b.tech') ? 'Bachelor\'s' : 
                lineLower.includes('master') || lineLower.includes('mtech') || lineLower.includes('m.tech') ? 'Master\'s' : 'Degree',
        fieldOfStudy: lineLower.includes('computer') || lineLower.includes('cse') ? 'Computer Science' : 
                      lineLower.includes('information') || lineLower.includes('it') ? 'Information Technology' : 'Technology',
        gradYear
      });
    }
  });

  // Ensure at least a dummy education if nothing is parsed
  if (education.length === 0) {
    education.push({
      institution: "Extracted from Resume",
      degree: "Degree Candidate",
      fieldOfStudy: "Technical Field",
      gradYear: "N/A"
    });
  }

  // 4. Extract Experience (Search for jobs/internships)
  const experience = [];
  const expKeywords = ['intern', 'developer', 'engineer', 'analyst', 'manager', 'executive', 'assistant', 'lead'];
  
  lines.forEach(line => {
    const lineLower = line.toLowerCase();
    const hasExpKeyword = expKeywords.some(keyword => lineLower.includes(keyword));
    // Exclude education lines
    const isEduLine = eduKeywords.some(k => lineLower.includes(k));
    if (hasExpKeyword && !isEduLine && line.trim().length > 15) {
      const yearMatches = line.match(/\b(19|20)\d{2}\b/g);
      let duration = 'N/A';
      if (yearMatches) {
        duration = yearMatches.length > 1 ? `${yearMatches[0]} - ${yearMatches[1]}` : yearMatches[0];
      }
      
      experience.push({
        title: line.split(/at|for|in|-|:/)[0].trim(),
        company: line.includes('at') ? line.split('at')[1].split(/[^a-zA-Z0-9\s]/)[0].trim() : 'Company Info',
        duration,
        description: line.trim()
      });
    }
  });

  if (experience.length === 0) {
    experience.push({
      title: "Projects / Independent Work",
      company: "Personal / Academic",
      duration: "N/A",
      description: "Parsed academic projects or general experience."
    });
  }

  // 5. Calculate ATS Score based on parsed quality
  // Base score structure:
  // - Has skills: 30 pts (proportionate to size, cap at 10 skills)
  // - Has education: 20 pts
  // - Has experience: 20 pts
  // - Has CGPA specified: 15 pts
  // - Formatting density (file length): 15 pts
  let atsScore = 0;
  
  const skillCount = skills.length;
  atsScore += Math.min(30, skillCount * 3); // 3 pts per skill, max 30
  
  if (education.length > 0) atsScore += 20;
  if (experience.length > 0 && experience[0].title !== 'Projects / Independent Work') atsScore += 20;
  else if (experience.length > 0) atsScore += 10;
  if (cgpa > 0) atsScore += 15;
  if (text.length > 400) atsScore += 15;
  else if (text.length > 150) atsScore += 8;

  // 6. Generate improvement suggestions
  const suggestions = [];
  if (skills.length < 5) {
    suggestions.push("Add more technical skills to your resume to increase visibility.");
  }
  if (cgpa === 0.0) {
    suggestions.push("Include your CGPA/GPA if it meets the cutoff requirements for companies.");
  }
  if (education.length === 0 || (education.length === 1 && education[0].institution === 'Extracted from Resume')) {
    suggestions.push("Specify detailed educational history including graduation years.");
  }
  if (experience.length === 0 || (experience.length === 1 && experience[0].title === 'Projects / Independent Work')) {
    suggestions.push("Detail your internships or academic project work with clear job titles.");
  }
  if (text.length < 500) {
    suggestions.push("Expand on project descriptions. Describe technologies used and quantifiable results achieved.");
  }
  if (suggestions.length === 0) {
    suggestions.push("Resume is well structured. Tailor keywords for specific internship descriptions before submitting.");
  }

  return {
    skills,
    education,
    experience,
    cgpa,
    atsScore,
    suggestions
  };
}
