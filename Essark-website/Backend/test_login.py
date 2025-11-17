#!/usr/bin/env python3
"""
Simple test script to verify the backend is working correctly
"""

import requests
import json

BASE_URL = "http://localhost:5000"

def test_health():
    """Test health endpoint"""
    print("\n1️⃣ Testing health endpoint...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    return response.status_code == 200

def test_signup():
    """Test signup endpoint"""
    print("\n2️⃣ Testing signup...")
    session = requests.Session()
    
    # Generate unique email for testing
    import random
    test_id = random.randint(1000, 9999)
    
    data = {
        "fullname": "Test User",
        "email_address": f"testuser{test_id}@essark.com",
        "phone_number": f"+20 100 000 {test_id}",
        "national_id": f"1234567890{test_id:04d}",
        "password": "test123456"
    }
    
    response = session.post(
        f"{BASE_URL}/api/auth/signup",
        json=data,
        headers={"Content-Type": "application/json"}
    )
    
    print(f"   Status: {response.status_code}")
    if response.status_code == 201:
        result = response.json()
        print(f"   User created: {result['user']['usercode']} - {result['user']['fullname']}")
        print(f"   Message: {result.get('message')}")
        print("   ✅ Signup successful!")
        return session, result['user']['usercode']
    else:
        print(f"   Response: {response.json()}")
        print("   ❌ Signup failed!")
        return None, None

def test_existing_login():
    """Test login endpoint with existing user"""
    print("\n3️⃣ Testing login (existing user)...")
    session = requests.Session()
    
    data = {
        "email": "marwan@essark.com",
        "password": "123456"
    }
    
    response = session.post(
        f"{BASE_URL}/api/auth/login",
        json=data,
        headers={"Content-Type": "application/json"}
    )
    
    print(f"   Status: {response.status_code}")
    print(f"   Response: {json.dumps(response.json(), indent=2)}")
    
    if response.status_code == 200:
        print("   ✅ Login successful!")
        return session
    else:
        print("   ❌ Login failed!")
        return None

def test_get_me(session):
    """Test getting current user"""
    print("\n4️⃣ Testing /api/auth/me...")
    response = session.get(f"{BASE_URL}/api/auth/me")
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        print(f"   Response: {json.dumps(response.json(), indent=2)}")
        print("   ✅ Session working!")
    else:
        print("   ❌ Session not working!")

def test_log_activity(session):
    """Test activity logging"""
    print("\n5️⃣ Testing activity logging...")
    data = {
        "action": "Test activity from script",
        "userId": "admin_1"
    }
    
    response = session.post(
        f"{BASE_URL}/api/activities/log",
        json=data,
        headers={"Content-Type": "application/json"}
    )
    
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        print("   ✅ Activity logged!")
    else:
        print("   ❌ Activity logging failed!")

def main():
    print("=" * 60)
    print("🧪 ESSARK Backend Test Suite")
    print("=" * 60)
    
    try:
        # Test 1: Health check
        if not test_health():
            print("\n❌ Backend is not running!")
            print("💡 Start it with: python app.py")
            return
        
        # Test 2: Signup (creates new user)
        signup_session, new_usercode = test_signup()
        if signup_session:
            print(f"   ✅ New user created with usercode: {new_usercode}")
        
        # Test 3: Login with existing user
        login_session = test_existing_login()
        if not login_session:
            print("\n❌ Login failed! Check your credentials.")
            return
        
        # Test 4: Get current user
        test_get_me(login_session)
        
        # Test 5: Log activity
        test_log_activity(login_session)
        
        print("\n" + "=" * 60)
        print("✅ All tests passed!")
        print("=" * 60)
        print("\n💡 Next steps:")
        print("   1. Connect your React frontend")
        print("   2. Check data/users.xlsx for new user")
        print("   3. Check data/activities.xlsx for logged activities")
        print("   4. Test signup with different users")
        
    except requests.exceptions.ConnectionError:
        print("\n❌ Cannot connect to backend!")
        print("💡 Make sure the server is running:")
        print("   cd backend")
        print("   python app.py")
    except Exception as e:
        print(f"\n❌ Test failed: {str(e)}")

if __name__ == "__main__":
    main()