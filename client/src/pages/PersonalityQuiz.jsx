import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { Brain, Heart, ChevronRight, ChevronLeft, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is your primary career area of interest?",
    field: "preferredDomain",
    options: [
      { label: "Software Engineering", value: "Software Engineering", interest: "Web Development" },
      { label: "Data Science & Artificial Intelligence", value: "Artificial Intelligence", interest: "Machine Learning" },
      { label: "Product & UI/UX Design", value: "Product Design", interest: "UI/UX" },
      { label: "Cyber Security & Networks", value: "Cyber Security", interest: "Security" },
      { label: "Mobile Apps Development", value: "Mobile Development", interest: "Android" }
    ]
  },
  {
    id: 2,
    question: "What is your preferred programming language or tool?",
    field: "skills",
    options: [
      { label: "JavaScript & TypeScript", value: ["JavaScript", "TypeScript"] },
      { label: "Python & R Data Analytics", value: ["Python", "Pandas", "NumPy"] },
      { label: "Java & Kotlin Backend", value: ["Java", "Spring Boot"] },
      { label: "C++ & C# Core Systems", value: ["C++", "C#"] },
      { label: "Figma & Tailwind Styling", value: ["Figma", "HTML", "CSS", "Tailwind"] }
    ]
  },
  {
    id: 3,
    question: "What kind of work environment fits you best?",
    field: "interests",
    options: [
      { label: "Fast-Paced Startup (High learning, multiple hats)", value: "Startup" },
      { label: "Corporate Enterprise (Structured, processes, scaling)", value: "Enterprise" },
      { label: "Research Lab (Deep dive, innovation, algorithms)", value: "Research" },
      { label: "Design Studio (Creative, user-centric, prototyping)", value: "Creative" }
    ]
  },
  {
    id: 4,
    question: "What is your preferred internship work type?",
    field: "type", // Maps to interests as remote/onsite
    options: [
      { label: "Remote (Work from anywhere, flexible hours)", value: "Remote Work" },
      { label: "On-Site (Collaborative office atmosphere)", value: "On-Site Collaboration" },
      { label: "Hybrid (Mix of office and remote days)", value: "Hybrid Workspace" }
    ]
  },
  {
    id: 5,
    question: "Which technology stack would you love to learn or master during your internship?",
    field: "skills",
    options: [
      { label: "React, Vue, or Next.js Frontend Frameworks", value: ["React", "Next.js"] },
      { label: "Node.js, Express, and MongoDB Backend Stack", value: ["Node.js", "Express", "MongoDB"] },
      { label: "TensorFlow, PyTorch, and NLP Models", value: ["PyTorch", "TensorFlow", "NLP"] },
      { label: "Docker, Kubernetes, and AWS Cloud Pipelines", value: ["Docker", "AWS", "Git"] },
      { label: "SQL Databases and REST API integrations", value: ["SQL", "PostgreSQL", "Rest API"] }
    ]
  }
];

const PersonalityQuiz = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentQ = QUIZ_QUESTIONS[step];

  const handleSelectOption = (value) => {
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: value
    }));
  };

  const handleNext = () => {
    if (!answers[currentQ.id]) return;
    if (step < QUIZ_QUESTIONS.length - 1) {
      setStep(prev => prev + 1);
    } else {
      handleSubmitQuiz();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    setLoading(true);
    try {
      // Map quiz choices to profile payload
      const choiceDomain = answers[1]; // e.g. "Software Engineering"
      const choiceSkills1 = answers[2] || []; // e.g. ["JavaScript"]
      const choiceInterest = answers[3]; // e.g. "Startup"
      const choiceType = answers[4]; // e.g. "Remote Work"
      const choiceSkills2 = answers[5] || []; // e.g. ["React"]

      // Compile final lists
      const finalSkills = Array.from(new Set([
        ...(user.profile?.skills || []),
        ...choiceSkills1,
        ...choiceSkills2
      ]));

      // Get interest category label from choice Q1 option mapping
      const q1SelectedOption = QUIZ_QUESTIONS[0].options.find(opt => opt.value === choiceDomain);
      const interestDomainTag = q1SelectedOption ? q1SelectedOption.interest : "";

      const finalInterests = Array.from(new Set([
        ...(user.profile?.interests || []),
        interestDomainTag,
        choiceInterest,
        choiceType
      ].filter(Boolean)));

      const payload = {
        fullName: user.profile?.fullName || "Student",
        location: user.profile?.location || "New York, NY",
        cgpa: user.profile?.cgpa || 7.5,
        skills: finalSkills,
        interests: finalInterests,
        education: user.profile?.education || [],
        experience: user.profile?.experience || [],
        preferredDomain: choiceDomain
      };

      const res = await userAPI.updateStudent(payload);
      if (res.data.success) {
        setFinished(true);
        await refreshProfile();
      }
    } catch (err) {
      console.error('Quiz submission failed:', err);
      alert('Failed to save assessment results. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (finished) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center max-w-lg mx-auto space-y-6">
        <div className="h-16 w-16 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-center text-emerald-500 animate-bounce">
          <CheckCircle2 size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight">Assessment Completed!</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Our AI engine has mapped your career preferences, skills, and work style indicators. Recommendations have been re-calibrated.
          </p>
        </div>
        
        <button
          onClick={() => navigate('/recommendations')}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          View AI Matches <ArrowRight size={18} />
        </button>
      </div>
    );
  }

  const progressPercent = Math.round(((step) / QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Brain className="text-indigo-500" /> Career Profile Assessment
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Quick 5-step quiz to identify interests and tech preferences for AI matching.
          </p>
        </div>
        <div className="text-sm font-bold text-indigo-500">
          Step {step + 1} of {QUIZ_QUESTIONS.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
        <div 
          className="bg-indigo-500 h-full transition-all duration-300"
          style={{ width: `${progressPercent || 5}%` }}
        ></div>
      </div>

      {/* Question Card */}
      <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          {currentQ.question}
        </h3>

        <div className="space-y-3">
          {currentQ.options.map((opt, idx) => {
            const isSelected = JSON.stringify(answers[currentQ.id]) === JSON.stringify(opt.value);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(opt.value)}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-sm ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold scale-[1.01]'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#111827]/40 text-slate-700 dark:text-slate-300 font-medium'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Sparkles size={16} className="text-indigo-500" />}
              </button>
            );
          })}
        </div>

        {/* Next/Prev Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/40">
          <button
            type="button"
            onClick={handlePrev}
            disabled={step === 0}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft size={16} /> Previous
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!answers[currentQ.id] || loading}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              'Submitting...'
            ) : step === QUIZ_QUESTIONS.length - 1 ? (
              <>Finish Quiz <Sparkles size={14} /></>
            ) : (
              <>Next <ChevronRight size={16} /></>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default PersonalityQuiz;
