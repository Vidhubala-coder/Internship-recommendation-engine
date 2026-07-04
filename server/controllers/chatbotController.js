const { GoogleGenerativeAI } = require('@google/generative-ai');
const Student = require('../models/Student');

// @desc    Process chatbot message
// @route   POST /api/chatbot/message
// @access  Private (Student)
exports.chat = async (req, res, next) => {
  const { message } = req.body;

  try {
    if (!message) {
      return res.status(400).json({ success: false, message: 'Please provide a message' });
    }

    // Retrieve student info for conversational context
    const student = await Student.findOne({ userId: req.user.id });
    const studentName = student ? student.fullName : 'Student';
    const studentSkills = student && student.skills ? student.skills.join(', ') : 'None specified yet';
    const studentInterests = student && student.interests ? student.interests.join(', ') : 'None specified yet';
    const studentCGPA = student ? student.cgpa : 'N/A';

    if (process.env.GEMINI_API_KEY) {
      try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `
You are a friendly, expert AI Career Coach on an Internship Recommendation platform.
Provide helpful, professional, and encouraging advice to the student.

Context of the student you are chatting with:
- Name: ${studentName}
- CGPA: ${studentCGPA}
- Skills: ${studentSkills}
- Interests: ${studentInterests}

Student's question: "${message}"

Keep your response conversational, concise (1-3 short paragraphs or clean bullet points), and focus on practical steps they can take. Avoid complex markdown where possible (keep it to simple bullet points or bold text).
`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();

        return res.status(200).json({
          success: true,
          reply: responseText
        });
      } catch (geminiError) {
        console.warn('Gemini chat model failed, using local rule-based response:', geminiError.message);
        // Fall back to template responses on Gemini API failure
      }
    }

    // Local smart fallback rule engine
    const reply = getLocalChatResponse(message, studentName, studentSkills, studentInterests, studentCGPA);
    res.status(200).json({
      success: true,
      reply
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Keyword-based local conversational router (Fallback)
 */
function getLocalChatResponse(msg, name, skills, interests, cgpa) {
  const lowerMsg = msg.toLowerCase();
  
  if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
    return `Hello ${name}! I am your AI Career Advisor. I see you are interested in **${interests}** and have skills like **${skills}**. How can I help you accelerate your internship search today?`;
  }
  
  if (lowerMsg.includes('resume') || lowerMsg.includes('ats') || lowerMsg.includes('cv')) {
    return `To optimize your resume for ATS score:\n\n1. Use a **clean chronological template** (avoid complex multi-column grids or graphics).\n2. Bold **exact technical keywords** matching the internship descriptions (e.g. React Hooks, Node Express).\n3. Quantify accomplishments with numbers (e.g. 'Optimized performance by 30%').\n\nYou can head over to our **Resume Upload** section to get a detailed breakdown score!`;
  }
  
  if (lowerMsg.includes('skill') || lowerMsg.includes('gap') || lowerMsg.includes('learn')) {
    return `Based on your profile, your skills are **${skills}**. To identify and close gap regions, check out the **Skill Gap Analysis** dashboard. Developing expertise in high-demand skills like **TypeScript, React, Node.js, and Python** will greatly boost your recommendation compatibility.`;
  }

  if (lowerMsg.includes('cgpa') || lowerMsg.includes('gpa') || lowerMsg.includes('cutoff')) {
    return `Your CGPA is currently listed as **${cgpa}/10**. While some companies mandate a cutoff (e.g. 7.5 or 8.0) to filter candidate pipelines, many focus entirely on project portfolios and skill matching. If you meet the cutoff, emphasize it; otherwise, highlight core projects!`;
  }

  if (lowerMsg.includes('recommend') || lowerMsg.includes('match') || lowerMsg.includes('suit')) {
    return `I analyze your skill set (**${skills}**) and interests (**${interests}**) using TF-IDF and Cosine Similarity to score matching internships. Go to the **AI Recommendations** tab on your dashboard to see a ranked listing with match percentages and missing skill logs.`;
  }

  if (lowerMsg.includes('interview') || lowerMsg.includes('question')) {
    return `Great preparation is key! When you view any internship on our platform, I generate **AI-tailored interview questions** based on the required skills. For general technical interviews, practice: \n\n- Data structures & Algorithms basics\n- Explanation of your resume projects\n- Behavioral scenarios (using the STAR method)`;
  }

  return `Thanks for reaching out, ${name}! That's an interesting question. To help you best: if you want to know about **resumes/ATS**, type 'resume'. If you want to review **skills**, type 'skills'. If you are curious about your **internship matches**, type 'recommendations'. (Note: You can unlock advanced conversational AI by adding a \`GEMINI_API_KEY\` to the server configuration).`;
}
