import unittest
from src.detector import PlagiarismDetector

class TestPlagiarismDetector(unittest.TestCase):
    
    def setUp(self):
        self.detector = PlagiarismDetector()
        
    def test_clean_text(self):
        raw_text = "  Hello, World! This is a DSA Project.   \nNewlines and   multiple   spaces.  "
        expected = "hello world! this is a dsa project. newlines and multiple spaces."
        self.assertEqual(self.detector.clean_text(raw_text), expected)
        
    def test_tokenize_sentences(self):
        cleaned_text = "algorithms and data structures are the foundation of computer science. we define an algorithm as a systematic set of rules. small text. yes."
        sentences = self.detector.tokenize_sentences(cleaned_text)
        
        # Should tokenise sentences properly
        self.assertIn("algorithms and data structures are the foundation of computer science.", sentences)
        self.assertIn("we define an algorithm as a systematic set of rules.", sentences)
        # Should filter out "small text." and "yes." because they are shorter than 12 characters and 3 words
        self.assertNotIn("small text.", sentences)
        self.assertNotIn("yes.", sentences)
        
    def test_naive_search(self):
        text = "abracadabra"
        pattern = "abra"
        # Matches at index 0 and index 7
        self.assertEqual(self.detector.naive_search(text, pattern), [0, 7])
        self.assertEqual(self.detector.naive_search(text, "xyz"), [])
        self.assertEqual(self.detector.naive_search(text, ""), [])
        self.assertEqual(self.detector.naive_search("a", "aaaa"), [])

    def test_compute_lps(self):
        # Textbook KMP LPS tables
        pattern1 = "abacaba"
        # a b a c a b a
        # 0 0 1 0 1 2 3
        self.assertEqual(self.detector.compute_lps(pattern1), [0, 0, 1, 0, 1, 2, 3])
        
        pattern2 = "aaaa"
        # a a a a
        # 0 1 2 3
        self.assertEqual(self.detector.compute_lps(pattern2), [0, 1, 2, 3])

    def test_kmp_search(self):
        text = "abacadabrabacaba"
        pattern = "abacaba"
        self.assertEqual(self.detector.kmp_search(text, pattern), [9])
        
        text2 = "aaaaa"
        pattern2 = "aa"
        # Overlapping matches: indices 0, 1, 2, 3
        self.assertEqual(self.detector.kmp_search(text2, pattern2), [0, 1, 2, 3])

    def test_rabin_karp_search(self):
        text = "abacadabrabacaba"
        pattern = "abacaba"
        self.assertEqual(self.detector.rabin_karp_search(text, pattern), [9])
        
        text2 = "aaaaa"
        pattern2 = "aa"
        self.assertEqual(self.detector.rabin_karp_search(text2, pattern2), [0, 1, 2, 3])
        
    def test_check_plagiarism(self):
        source = "Algorithms and data structures are the foundation of computer science. Data structures organize data."
        submitted = "Algorithms and data structures are the foundation of computer science. Machine learning learns from data."
        
        # Submitted has 2 sentences. One matches exactly, one does not.
        # Plagiarism score should be 50.0%
        result = self.detector.check_plagiarism(source, submitted, 'kmp')
        self.assertEqual(result["similarity_percentage"], 50.0)
        self.assertEqual(result["plagiarized_sentences_count"], 1)
        self.assertEqual(result["total_sentences_count"], 2)
        self.assertEqual(len(result["matched_sentences"]), 1)
        self.assertEqual(result["matched_sentences"][0]["text"], "algorithms and data structures are the foundation of computer science.")

if __name__ == '__main__':
    unittest.main()