import requests
import sys
import json
from datetime import datetime, timedelta

class TCBackendTester:
    def __init__(self, base_url="https://transaction-guard-5.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f", Response: {response.text[:100]}"

            self.log_test(name, success, details)
            return success, response.json() if success and response.content else {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health endpoint"""
        success, _ = self.run_test("Health Check", "GET", "health", 200)
        return success

    def test_user_registration(self):
        """Test user registration"""
        timestamp = int(datetime.now().timestamp())
        test_user = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}",
            "role": "agent"
        }
        
        success, response = self.run_test("User Registration", "POST", "auth/register", 200, test_user)
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['user_id']
            print(f"   Token obtained: {self.token[:20]}...")
        return success

    def test_user_login(self):
        """Test user login with existing credentials"""
        if not self.token:
            print("⚠️  Skipping login test - no token from registration")
            return False
            
        # We'll use the registered user credentials
        # For now, just test if we can get user info with existing token
        success, _ = self.run_test("Get Current User", "GET", "auth/me", 200)
        return success

    def test_transactions_crud(self):
        """Test transaction CRUD operations"""
        if not self.token:
            print("⚠️  Skipping transaction tests - not authenticated")
            return False

        # Test GET transactions (empty list initially)
        success, _ = self.run_test("Get Transactions", "GET", "transactions", 200)
        if not success:
            return False

        # Test CREATE transaction
        closing_date = (datetime.now() + timedelta(days=30)).isoformat()
        transaction_data = {
            "property_address": "123 Test Street, Test City, TS 12345",
            "buyer_name": "John Test Buyer",
            "seller_name": "Jane Test Seller",
            "listing_price": 500000.0,
            "closing_date": closing_date,
            "status": "pending"
        }
        
        success, tx_response = self.run_test("Create Transaction", "POST", "transactions", 200, transaction_data)
        if not success:
            return False
            
        transaction_id = tx_response.get('transaction_id')
        if not transaction_id:
            self.log_test("Transaction ID Check", False, "No transaction_id in response")
            return False

        # Test GET specific transaction
        success, _ = self.run_test("Get Transaction Details", "GET", f"transactions/{transaction_id}", 200)
        if not success:
            return False

        # Test UPDATE transaction
        update_data = {"status": "active"}
        success, _ = self.run_test("Update Transaction", "PUT", f"transactions/{transaction_id}", 200, update_data)
        
        return success

    def test_documents_crud(self):
        """Test document CRUD operations"""
        if not self.token:
            print("⚠️  Skipping document tests - not authenticated")
            return False

        # First create a transaction to associate documents with
        closing_date = (datetime.now() + timedelta(days=30)).isoformat()
        transaction_data = {
            "property_address": "456 Doc Test Street, Test City, TS 12345",
            "buyer_name": "Doc Test Buyer",
            "seller_name": "Doc Test Seller",
            "listing_price": 400000.0,
            "closing_date": closing_date,
            "status": "pending"
        }
        
        success, tx_response = self.run_test("Create Transaction for Docs", "POST", "transactions", 200, transaction_data)
        if not success:
            return False
            
        transaction_id = tx_response.get('transaction_id')

        # Test GET documents
        success, _ = self.run_test("Get Documents", "GET", "documents", 200)
        if not success:
            return False

        # Test CREATE document
        document_data = {
            "transaction_id": transaction_id,
            "name": "Purchase Agreement",
            "doc_type": "contract",
            "content": "This is a test purchase agreement document content for testing purposes."
        }
        
        success, doc_response = self.run_test("Create Document", "POST", "documents", 200, document_data)
        if not success:
            return False
            
        document_id = doc_response.get('document_id')
        if not document_id:
            self.log_test("Document ID Check", False, "No document_id in response")
            return False

        # Test AI document analysis
        success, _ = self.run_test("Analyze Document", "POST", f"documents/{document_id}/analyze", 200)
        
        return success

    def test_deadlines_crud(self):
        """Test deadline CRUD operations"""
        if not self.token:
            print("⚠️  Skipping deadline tests - not authenticated")
            return False

        # Create transaction for deadlines
        closing_date = (datetime.now() + timedelta(days=30)).isoformat()
        transaction_data = {
            "property_address": "789 Deadline Test Street, Test City, TS 12345",
            "buyer_name": "Deadline Test Buyer",
            "seller_name": "Deadline Test Seller",
            "listing_price": 350000.0,
            "closing_date": closing_date,
            "status": "pending"
        }
        
        success, tx_response = self.run_test("Create Transaction for Deadlines", "POST", "transactions", 200, transaction_data)
        if not success:
            return False
            
        transaction_id = tx_response.get('transaction_id')

        # Test GET deadlines
        success, _ = self.run_test("Get Deadlines", "GET", "deadlines", 200)
        if not success:
            return False

        # Test CREATE deadline
        due_date = (datetime.now() + timedelta(days=14)).isoformat()
        deadline_data = {
            "transaction_id": transaction_id,
            "title": "Inspection Deadline",
            "due_date": due_date,
            "priority": "high",
            "description": "Property inspection must be completed"
        }
        
        success, dl_response = self.run_test("Create Deadline", "POST", "deadlines", 200, deadline_data)
        if not success:
            return False
            
        deadline_id = dl_response.get('deadline_id')
        if not deadline_id:
            self.log_test("Deadline ID Check", False, "No deadline_id in response")
            return False

        # Test UPDATE deadline
        update_data = {"status": "completed"}
        success, _ = self.run_test("Update Deadline", "PUT", f"deadlines/{deadline_id}", 200, update_data)
        
        return success

    def test_stakeholders_crud(self):
        """Test stakeholder CRUD operations"""
        if not self.token:
            print("⚠️  Skipping stakeholder tests - not authenticated")
            return False

        # Create transaction for stakeholders
        closing_date = (datetime.now() + timedelta(days=30)).isoformat()
        transaction_data = {
            "property_address": "321 Stakeholder Test Street, Test City, TS 12345",
            "buyer_name": "Stakeholder Test Buyer",
            "seller_name": "Stakeholder Test Seller",
            "listing_price": 600000.0,
            "closing_date": closing_date,
            "status": "pending"
        }
        
        success, tx_response = self.run_test("Create Transaction for Stakeholders", "POST", "transactions", 200, transaction_data)
        if not success:
            return False
            
        transaction_id = tx_response.get('transaction_id')

        # Test GET stakeholders
        success, _ = self.run_test("Get Stakeholders", "GET", "stakeholders", 200)
        if not success:
            return False

        # Test CREATE stakeholder
        stakeholder_data = {
            "transaction_id": transaction_id,
            "name": "John Lender",
            "role": "lender",
            "email": "john.lender@bank.com",
            "phone": "+1-555-0123"
        }
        
        success, _ = self.run_test("Create Stakeholder", "POST", "stakeholders", 200, stakeholder_data)
        return success

    def test_risk_radar(self):
        """Test risk radar functionality"""
        if not self.token:
            print("⚠️  Skipping risk radar tests - not authenticated")
            return False

        # Test GET risk alerts
        success, _ = self.run_test("Get Risk Alerts", "GET", "risks/alerts", 200)
        if not success:
            return False

        # Test risk scan
        success, _ = self.run_test("Scan Risks", "POST", "risks/scan", 200)
        return success

    def test_analytics(self):
        """Test analytics endpoints"""
        if not self.token:
            print("⚠️  Skipping analytics tests - not authenticated")
            return False

        # Test analytics overview
        success, _ = self.run_test("Analytics Overview", "GET", "analytics/overview", 200)
        if not success:
            return False

        # Test agent analytics
        success, _ = self.run_test("Agent Analytics", "GET", "analytics/agents", 200)
        if not success:
            return False

        # Test timeline analytics
        success, _ = self.run_test("Timeline Analytics", "GET", "analytics/timeline", 200)
        return success

    def test_ai_analysis(self):
        """Test AI analysis endpoint"""
        if not self.token:
            print("⚠️  Skipping AI analysis tests - not authenticated")
            return False

        ai_request = {
            "document_content": "This is a test real estate contract for AI analysis.",
            "document_type": "contract"
        }
        
        success, _ = self.run_test("AI Analysis", "POST", "ai/analyze", 200, ai_request)
        return success

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting TC Sentinel Backend API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)

        # Core tests
        self.test_health_check()
        
        # Auth tests
        self.test_user_registration()
        self.test_user_login()
        
        # CRUD tests
        self.test_transactions_crud()
        self.test_documents_crud()
        self.test_deadlines_crud()
        self.test_stakeholders_crud()
        
        # Feature tests
        self.test_risk_radar()
        self.test_analytics()
        self.test_ai_analysis()

        # Print summary
        print("=" * 60)
        print(f"📊 Tests completed: {self.tests_passed}/{self.tests_run}")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success rate: {success_rate:.1f}%")
        
        if success_rate < 70:
            print("❌ Backend has significant issues")
            return 1
        elif success_rate < 90:
            print("⚠️  Backend has some issues")
            return 1
        else:
            print("✅ Backend is working well")
            return 0

def main():
    tester = TCBackendTester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())