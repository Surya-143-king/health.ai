import requests
import sys
import json
import base64
from datetime import datetime
import time

class HealthAITester:
    def __init__(self, base_url="https://health-companion-41.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.session_id = f"test_session_{int(time.time())}"

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else f"{self.api_url}/"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Non-dict response'}")
                    return True, response_data
                except:
                    return True, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                return False, {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timed out after {timeout} seconds")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test basic health check endpoint"""
        return self.run_test("Health Check", "GET", "", 200)

    def test_chat_functionality(self):
        """Test chat with AI assistant"""
        chat_data = {
            "message": "What are the symptoms of fever?",
            "session_id": self.session_id,
            "language": "English"
        }
        
        success, response = self.run_test(
            "Chat with AI Assistant", 
            "POST", 
            "chat", 
            200, 
            chat_data,
            timeout=60  # Longer timeout for AI response
        )
        
        if success and isinstance(response, dict):
            if 'response' in response and len(response['response']) > 10:
                print(f"   AI Response preview: {response['response'][:100]}...")
                return True
            else:
                print(f"   Warning: AI response seems incomplete or missing")
                return False
        return success

    def test_multilingual_chat(self):
        """Test chat in different language"""
        chat_data = {
            "message": "What is diabetes?",
            "session_id": self.session_id,
            "language": "Hindi"
        }
        
        success, response = self.run_test(
            "Multilingual Chat (Hindi)", 
            "POST", 
            "chat", 
            200, 
            chat_data,
            timeout=60
        )
        
        if success and isinstance(response, dict):
            if 'response' in response and len(response['response']) > 10:
                print(f"   Hindi Response preview: {response['response'][:100]}...")
                return True
        return success

    def test_image_analysis(self):
        """Test image analysis functionality"""
        # Create a simple base64 encoded test image (1x1 pixel PNG)
        test_image_b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
        
        image_data = {
            "image_base64": test_image_b64,
            "session_id": self.session_id,
            "language": "English"
        }
        
        success, response = self.run_test(
            "Image Analysis", 
            "POST", 
            "analyze-image", 
            200, 
            image_data,
            timeout=60
        )
        
        if success and isinstance(response, dict):
            if 'analysis' in response and len(response['analysis']) > 10:
                print(f"   Analysis preview: {response['analysis'][:100]}...")
                return True
        return success

    def test_quiz_questions(self):
        """Test quiz questions endpoint"""
        success, response = self.run_test(
            "Get Quiz Questions", 
            "GET", 
            "quiz/questions", 
            200
        )
        
        if success and isinstance(response, dict):
            if 'questions' in response and len(response['questions']) > 0:
                questions = response['questions']
                print(f"   Found {len(questions)} questions")
                if len(questions) > 0:
                    first_q = questions[0]
                    if 'question' in first_q and 'options' in first_q:
                        print(f"   Sample question: {first_q['question'][:50]}...")
                        print(f"   Options count: {len(first_q['options'])}")
                        return True
                    else:
                        print(f"   Warning: Question format seems incorrect")
                        return False
            else:
                print(f"   Warning: No questions found in response")
                return False
        return success

    def test_quiz_submission(self):
        """Test quiz submission"""
        quiz_data = {
            "session_id": self.session_id,
            "score": 15,
            "total_questions": 25
        }
        
        return self.run_test(
            "Submit Quiz", 
            "POST", 
            "quiz/submit", 
            200, 
            quiz_data
        )

    def test_analytics(self):
        """Test analytics endpoint"""
        success, response = self.run_test(
            "Get Analytics", 
            "GET", 
            "analytics", 
            200
        )
        
        if success and isinstance(response, dict):
            expected_keys = ['total_chats', 'average_quiz_score', 'most_asked_questions', 'popular_categories', 'daily_suggestions']
            found_keys = [key for key in expected_keys if key in response]
            print(f"   Analytics keys found: {found_keys}")
            if len(found_keys) >= 3:  # At least 3 out of 5 keys should be present
                return True
            else:
                print(f"   Warning: Missing expected analytics data")
                return False
        return success

    def test_chat_history(self):
        """Test chat history retrieval"""
        success, response = self.run_test(
            "Get Chat History", 
            "GET", 
            f"chat/history/{self.session_id}", 
            200
        )
        
        if success and isinstance(response, dict):
            if 'history' in response:
                history = response['history']
                print(f"   Found {len(history)} chat messages in history")
                return True
            else:
                print(f"   Warning: No history key in response")
                return False
        return success

def main():
    print("🏥 Health AI Assistant - Backend API Testing")
    print("=" * 50)
    
    tester = HealthAITester()
    
    # Run all tests
    print("\n📋 Running Backend API Tests...")
    
    # Basic health check
    tester.test_health_check()
    
    # Core chat functionality
    tester.test_chat_functionality()
    
    # Multilingual support
    tester.test_multilingual_chat()
    
    # Image analysis
    tester.test_image_analysis()
    
    # Quiz functionality
    tester.test_quiz_questions()
    tester.test_quiz_submission()
    
    # Analytics
    tester.test_analytics()
    
    # Chat history
    tester.test_chat_history()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend tests passed! Backend is working correctly.")
        return 0
    else:
        failed_tests = tester.tests_run - tester.tests_passed
        print(f"⚠️  {failed_tests} test(s) failed. Backend needs attention.")
        return 1

if __name__ == "__main__":
    sys.exit(main())