const { spawn } = require('child_process');
const path = require('path');

/**
 * Get internship recommendations for a student
 * @param {Object} student - Student profile object
 * @param {Array} internships - Array of Internship objects
 * @returns {Promise<Array>} List of recommendation results
 */
exports.getRecommendations = async (student, internships) => {
  if (!internships || internships.length === 0) {
    return [];
  }

  try {
    return await runPythonRecommendation(student, internships);
  } catch (error) {
    console.warn('Python AI script execution failed, executing JS TF-IDF fallback:', error.message);
    return getRecommendationsJS(student, internships);
  }
};

/**
 * Executes the Python recommendation script using stdin/stdout
 */
function runPythonRecommendation(student, internships) {
  return new Promise((resolve, reject) => {
    const pythonScriptPath = path.join(__dirname, '../ai/recommend.py');
    
    // We try 'python' then fall back to 'python3' if needed inside child_process
    // To be safe, we launch with 'python'
    const pyProcess = spawn('python', [pythonScriptPath]);
    
    let stdoutData = '';
    let stderrData = '';

    pyProcess.stdout.on('data', (data) => {
      stdoutData += data.toString();
    });

    pyProcess.stderr.on('data', (data) => {
      stderrData += data.toString();
    });

    pyProcess.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`Python process exited with code ${code}. Error: ${stderrData}`));
      }
      try {
        const results = JSON.parse(stdoutData);
        if (results && results.error && results.fallback) {
          return reject(new Error(results.error));
        }
        resolve(results);
      } catch (err) {
        reject(new Error(`Failed to parse Python stdout JSON: ${err.message}`));
      }
    });

    pyProcess.on('error', (err) => {
      reject(err);
    });

    // Write input data as JSON string to stdin of the Python process
    const inputPayload = JSON.stringify({ student, internships });
    pyProcess.stdin.write(inputPayload);
    pyProcess.stdin.end();
  });
}

/**
 * Pure JavaScript fallback for TF-IDF + Cosine Similarity matching
 */
function getRecommendationsJS(student, internships) {
  const studentSkills = (student.skills || []).map(s => s.toLowerCase().trim());
  const studentInterests = (student.interests || []).map(i => i.toLowerCase().trim());
  const studentText = [...studentSkills, ...studentInterests].join(' ');

  const docs = [studentText];
  const itemTexts = [];

  for (const item of internships) {
    const title = (item.title || '');
    const desc = (item.description || '');
    const reqSkills = (item.skillsRequired || []).map(s => s.toLowerCase().trim());
    
    const text = `${title} ${desc} ${reqSkills.join(' ')}`;
    docs.push(text);
    itemTexts.push(text);
  }

  // Tokenization helper
  const tokenize = (text) => {
    return text.toLowerCase()
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 2); // filter short words & stop words roughly
  };

  const stopWords = new Set(['and', 'the', 'for', 'with', 'you', 'are', 'this', 'that', 'our', 'their', 'your', 'about', 'from']);
  
  // Calculate term document frequencies
  const allDocTokens = docs.map(doc => {
    const tokens = tokenize(doc).filter(w => !stopWords.has(w));
    return tokens;
  });

  const vocabulary = new Set();
  allDocTokens.forEach(tokens => tokens.forEach(t => vocabulary.add(t)));
  const vocabArray = Array.from(vocabulary);

  // Document frequencies for IDF
  const df = {};
  vocabArray.forEach(term => {
    df[term] = 0;
    allDocTokens.forEach(tokens => {
      if (tokens.includes(term)) {
        df[term]++;
      }
    });
  });

  // Calculate TF-IDF vectors
  const numDocs = docs.length;
  const tfidfVectors = allDocTokens.map(tokens => {
    const tf = {};
    tokens.forEach(t => {
      tf[t] = (tf[t] || 0) + 1;
    });

    const vector = {};
    vocabArray.forEach(term => {
      const termCount = tf[term] || 0;
      if (termCount > 0) {
        const tfVal = termCount / tokens.length;
        const idfVal = Math.log((1 + numDocs) / (1 + df[term])) + 1;
        vector[term] = tfVal * idfVal;
      } else {
        vector[term] = 0;
      }
    });
    return vector;
  });

  // Helper for Cosine Similarity
  const cosineSimilarityJS = (vecA, vecB) => {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    
    vocabArray.forEach(term => {
      const valA = vecA[term] || 0;
      const valB = vecB[term] || 0;
      dotProduct += valA * valB;
      magnitudeA += valA * valA;
      magnitudeB += valB * valB;
    });

    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);

    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (magnitudeA * magnitudeB);
  };

  const studentVector = tfidfVectors[0];

  const recommendations = internships.map((item, idx) => {
    const itemVector = tfidfVectors[idx + 1];
    const textSim = cosineSimilarityJS(studentVector, itemVector);

    // Exact skill match ratio
    const reqSkills = (item.skillsRequired || []).map(s => s.toLowerCase().trim());
    const matchedSkills = reqSkills.filter(s => studentSkills.includes(s));
    
    const skillMatchRatio = reqSkills.length > 0 ? (matchedSkills.length / reqSkills.length) : 0;
    
    // 60% TF-IDF + 40% skills match ratio
    let matchScore = ((textSim * 0.6) + (skillMatchRatio * 0.4)) * 100;

    // Apply preferred domain match boost
    const preferred = (student.preferredDomain || '').toLowerCase().trim();
    if (preferred) {
      const titleLower = title.toLowerCase();
      const descLower = desc.toLowerCase();
      if (titleLower.includes(preferred) || descLower.includes(preferred)) {
        matchScore += 15;
      }
    }

    // Apply CGPA Cutoff
    const studentCGPA = parseFloat(student.cgpa || 0);
    const cutoff = parseFloat(item.cgpaCutoff || 0);
    let cgpaOk = true;
    if (cutoff > 0 && studentCGPA < cutoff) {
      matchScore *= 0.5; // CGPA penalty
      cgpaOk = false;
    }

    // Apply Location preference
    const internshipLoc = (item.location || '').toLowerCase().trim();
    const internshipType = (item.type || '').toLowerCase().trim();
    const studentLoc = (student.location || '').toLowerCase().trim();
    let locMatch = true;

    if (internshipType === 'on-site' && studentLoc && internshipLoc) {
      if (!studentLoc.includes(internshipLoc) && !internshipLoc.includes(studentLoc)) {
        matchScore *= 0.8; // location penalty
        locMatch = false;
      }
    }

    matchScore = Math.min(100, Math.max(0, matchScore));

    const missingSkills = (item.skillsRequired || []).filter(
      s => !studentSkills.includes(s.toLowerCase().trim())
    );

    // Formulate reason
    const reasonList = [];
    if (matchedSkills.length > 0) {
      const displayMatched = matchedSkills.slice(0, 3).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(', ');
      const extraCount = matchedSkills.length - 3;
      reasonList.push(`Matches your skills in: ${displayMatched}${extraCount > 0 ? ` and ${extraCount} more` : ''}.`);
    } else {
      reasonList.append ? reasonList.append("Expands your technical horizon in new tech.") : reasonList.push("Expands your technical horizon in new tech.");
    }

    if (!cgpaOk) {
      reasonList.push(`Warning: Requires CGPA of ${cutoff} (You have ${studentCGPA}).`);
    }

    if (internshipType === 'remote') {
      reasonList.push('Flexible fully-remote workflow.');
    } else if (locMatch) {
      reasonList.push('Located in your preferred area.');
    }

    return {
      internshipId: item._id,
      score: Math.round(matchScore * 10) / 10,
      reason: reasonList.join(' '),
      missingSkills
    };
  });

  // Sort and return
  return recommendations.sort((a, b) => b.score - a.score);
}
