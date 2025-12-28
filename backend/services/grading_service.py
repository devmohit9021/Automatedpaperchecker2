from sentence_transformers import SentenceTransformer, util
import json

class GradingService:
    def __init__(self):
        # Load the model only once. 'all-MiniLM-L6-v2' is fast and good.
        try:
            self.model = SentenceTransformer('all-MiniLM-L6-v2')
        except Exception as e:
            print(f"Error loading SBERT model: {e}")
            with open("debug.log", "a") as f:
                f.write(f"Error loading SBERT model: {e}\n")
            self.model = None

    def calculate_similarity(self, student_answer: str, model_answer: str) -> float:
        if not self.model:
            return 0.0
        
        embeddings = self.model.encode([student_answer, model_answer])
        cosine_scores = util.cos_sim(embeddings[0], embeddings[1])
        return float(cosine_scores[0][0])

    def extract_keywords(self, text: str) -> set:
        # Simple stopword list to avoid dependency issues with NLTK
        STOPWORDS = {
            "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", "yourself", "yourselves",
            "he", "him", "his", "himself", "she", "her", "hers", "herself", "it", "its", "itself", "they", "them", "their",
            "theirs", "themselves", "what", "which", "who", "whom", "this", "that", "these", "those", "am", "is", "are",
            "was", "were", "be", "been", "being", "have", "has", "had", "having", "do", "does", "did", "doing", "a", "an",
            "the", "and", "but", "if", "or", "because", "as", "until", "while", "of", "at", "by", "for", "with", "about",
            "against", "between", "into", "through", "during", "before", "after", "above", "below", "to", "from", "up",
            "down", "in", "out", "on", "off", "over", "under", "again", "further", "then", "once", "here", "there", "when",
            "where", "why", "how", "all", "any", "both", "each", "few", "more", "most", "other", "some", "such", "no", 
            "nor", "not", "only", "own", "same", "so", "than", "too", "very", "s", "t", "can", "will", "just", "don", 
            "should", "now"
        }
        
        words = text.lower().replace(".", "").replace(",", "").split()
        keywords = {w for w in words if w not in STOPWORDS and len(w) > 2}
        return keywords

    def evaluate_submission(self, student_text: str, questions: list) -> dict:
        results = []
        total_score = 0
        
        # Log to file for debugging
        with open("debug.log", "a") as f:
            f.write(f"\n--- HYBRID GRADING DEBUG ---\n")
            f.write(f"Student Text Length: {len(student_text)}\n")
            
            for q in questions:
                f.write(f"Grading Q{q.question_id} (Weight: {q.marks_weightage})\n")
                
                # Use entire text as answer for now (MVP limitation)
                # In properly segmented version, we'd pick relevant part
                student_answer = student_text 
                
                # 1. Semantic Similarity (0.0 to 1.0)
                semantic_sim = self.calculate_similarity(student_answer, q.model_answer)
                semantic_sim = max(0.0, min(1.0, semantic_sim))
                
                # 2. Keyword Match (0.0 to 1.0)
                model_keywords = self.extract_keywords(q.model_answer)
                student_keywords = self.extract_keywords(student_answer)
                
                if model_keywords:
                    common = model_keywords.intersection(student_keywords)
                    keyword_score = len(common) / len(model_keywords)
                else:
                    keyword_score = 0.0
                
                # 3. Length Scaling
                len_ratio = len(student_answer) / len(q.model_answer) if len(q.model_answer) > 0 else 1
                length_scale = 1.0
                # Penalize if extremely short relative to model answer (implies missing content)
                # But since we use FULL text, this check is loose. 
                # Ideally check actual answer segment length.
                if len_ratio < 0.35:
                    length_scale = max(0.4, len_ratio / 0.35)
                
                # Hybrid Weights: Semantic 60%, Keyword 40%
                raw_score = (semantic_sim * 0.6) + (keyword_score * 0.4)
                final_similarity = raw_score * length_scale
                
                weighted_score = final_similarity * q.marks_weightage
                total_score += weighted_score
                
                f.write(f"  Semantic: {semantic_sim:.4f}\n")
                f.write(f"  Keywords: {keyword_score:.4f} (Matched: {len(common)})\n")
                f.write(f"  Length Scale: {length_scale:.2f}\n")
                f.write(f"  Final Sim: {final_similarity:.4f}\n")
                f.write(f"  Awarded: {weighted_score:.4f} / {q.marks_weightage}\n")
                
                # Generate Constructive Feedback
                feedback_parts = []
                if length_scale < 1.0:
                    feedback_parts.append("Answer is too short. Try to elaborate more.")
                if semantic_sim < 0.5:
                    feedback_parts.append("Content does not strongly match the model answer's meaning.")
                if keyword_score < 0.3:
                    feedback_parts.append("Missing key terminology.")
                
                feedback_str = " ".join(feedback_parts) if feedback_parts else "Good answer."

                results.append({
                    "question_id": q.question_id,
                    "score": weighted_score,
                    "similarity": final_similarity,
                    "feedback": feedback_str,
                    "technical_details": f"Semantic: {semantic_sim:.2f}, Keywords: {keyword_score:.2f}, LenScale: {length_scale:.2f}"
                })
                
            f.write(f"Total Score: {total_score}\n")
            f.write(f"---------------------\n")
        
        return {"total_score": total_score, "details": results}
