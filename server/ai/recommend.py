import sys
import json
import numpy as np

# Try to import sklearn. If not available, we report error so Node script can handle fallback.
try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False

def calculate_recommendations(data):
    if not SKLEARN_AVAILABLE:
        return {
            "error": "scikit-learn is not installed. Using local Node.js fallback.",
            "fallback": True
        }

    student = data.get("student", {})
    internships = data.get("internships", [])

    if not internships:
        return []

    # Prepare student text representation: merge skills and interests
    student_skills = [s.lower().strip() for s in student.get("skills", [])]
    student_interests = [i.lower().strip() for i in student.get("interests", [])]
    student_text = " ".join(student_skills + student_interests)

    # Prepare internship text representations
    corpus = [student_text]
    internship_texts = []

    for item in internships:
        title = item.get("title", "")
        desc = item.get("description", "")
        req_skills = [s.lower().strip() for s in item.get("skillsRequired", [])]
        
        # Combine parameters to form document
        text = f"{title} {desc} " + " ".join(req_skills)
        corpus.append(text)
        internship_texts.append(text)

    # Fit TF-IDF Vectorizer
    vectorizer = TfidfVectorizer(stop_words='english')
    try:
        tfidf_matrix = vectorizer.fit_transform(corpus)
    except Exception as e:
        # If corpus is too small or only has stop words, default to basic similarity
        tfidf_matrix = None

    # Compare student (index 0) with all internships (indices 1 to N)
    recommendations = []
    
    for idx, item in enumerate(internships):
        # 1. Calculate TF-IDF Cosine Similarity
        text_sim = 0.0
        if tfidf_matrix is not None:
            # tfidf_matrix[0] is student, tfidf_matrix[idx+1] is internship
            sim = cosine_similarity(tfidf_matrix[0], tfidf_matrix[idx + 1])
            text_sim = float(sim[0][0])

        # 2. Calculate direct Skill Match Percentage (intersection / union)
        req_skills = [s.lower().strip() for s in item.get("skillsRequired", [])]
        matched_skills = [s for s in req_skills if s in student_skills]
        
        skill_match_ratio = 0.0
        if req_skills:
            skill_match_ratio = len(matched_skills) / len(req_skills)

        # 3. Combine scores: 60% TF-IDF Text similarity + 40% exact Skill matches
        base_score = (text_sim * 0.6) + (skill_match_ratio * 0.4)
        
        # Scale to 0-100 range
        match_score = base_score * 100

        # Apply preferred domain match boost
        preferred = student.get("preferredDomain", "").lower().strip()
        if preferred:
            title_lower = title.lower()
            desc_lower = desc.lower()
            if preferred in title_lower or preferred in desc_lower:
                match_score += 15

        # Adjust score based on criteria:
        # CGPA Cutoff penalty
        student_cgpa = float(student.get("cgpa", 0.0))
        cutoff = float(item.get("cgpaCutoff", 0.0))
        cgpa_ok = True
        if cutoff > 0.0 and student_cgpa < cutoff:
            # Penalize match score if CGPA doesn't meet requirement
            match_score *= 0.5
            cgpa_ok = False

        # Location preference match
        internship_loc = item.get("location", "").lower().strip()
        internship_type = item.get("type", "").lower().strip()
        student_loc = student.get("location", "").lower().strip()

        loc_match = True
        if internship_type == "on-site" and student_loc and internship_loc:
            # If on-site, check if city names align (simple search)
            if student_loc not in internship_loc and internship_loc not in student_loc:
                match_score *= 0.8  # Slight location penalty
                loc_match = False

        # Cap score
        match_score = min(100.0, max(0.0, match_score))

        # Identify missing skills
        missing_skills = [s for s in item.get("skillsRequired", []) if s.lower().strip() not in student_skills]

        # Formulate reason
        reason_list = []
        if len(matched_skills) > 0:
            matched_display = ", ".join([s.title() for s in matched_skills[:3]])
            if len(matched_skills) > 3:
                matched_display += f" and {len(matched_skills) - 3} more"
            reason_list.append(f"Matches your skills in: {matched_display}.")
        else:
            reason_list.append("Expands your technical horizon in new tech.")

        if not cgpa_ok:
            reason_list.append(f"Warning: Requires CGPA of {cutoff} (You have {student_cgpa}).")
        
        if internship_type == "remote":
            reason_list.append("Flexible fully-remote workflow.")
        elif loc_match:
            reason_list.append("Located in your preferred area.")

        reason = " ".join(reason_list)

        recommendations.append({
            "internshipId": item.get("_id"),
            "score": round(match_score, 1),
            "reason": reason,
            "missingSkills": missing_skills
        })

    # Sort recommendations by match score descending
    recommendations.sort(key=lambda x: x["score"], reverse=True)
    return recommendations

if __name__ == "__main__":
    try:
        # Read from stdin
        input_data = sys.stdin.read()
        if not input_data.strip():
            print(json.dumps([]))
            sys.exit(0)
            
        data = json.loads(input_data)
        results = calculate_recommendations(data)
        print(json.dumps(results))
    except Exception as e:
        print(json.dumps({"error": str(e), "fallback": True}))
