#!/usr/bin/env python3
"""Simple test without external dependencies"""

from excel_manager import ExcelManager
from auth import authenticate_user, get_user_by_id

print("=" * 60)
print("🧪 Testing Excel Manager & Auth")
print("=" * 60)

# Test 1: Initialize Excel Manager
print("\n1️⃣ Initializing Excel Manager...")
manager = ExcelManager()
manager.initialize_files()
print("   ✅ Excel files initialized")

# Test 2: Get all users
print("\n2️⃣ Getting all users...")
users = manager.get_all_users()
print(f"   Found {len(users)} users:")
for user in users:
    print(f"   - {user['email_address']} ({user['type']})")

# Test 3: Test authentication
print("\n3️⃣ Testing authentication...")
print("   Attempting login: marwan@essark.com / 123456")
result = authenticate_user('marwan@essark.com', '123456')
if result:
    print(f"   ✅ Login successful!")
    print(f"   User: {result['fullname']} ({result['type']})")
else:
    print(f"   ❌ Login failed!")

# Test 4: Test wrong password
print("\n4️⃣ Testing wrong password...")
result = authenticate_user('marwan@essark.com', 'wrongpassword')
if result:
    print(f"   ❌ Security issue - wrong password accepted!")
else:
    print(f"   ✅ Correctly rejected wrong password")

# Test 5: Get user by ID
print("\n5️⃣ Testing get_user_by_id...")
user = get_user_by_id('U-004')
if user:
    print(f"   ✅ Found user: {user['fullname']}")
else:
    print(f"   ❌ User not found")

print("\n" + "=" * 60)
print("✅ All tests completed!")
print("=" * 60)
print("\n💡 Check the following files:")
print("   - data/users.xlsx")
print("   - data/activities.xlsx")