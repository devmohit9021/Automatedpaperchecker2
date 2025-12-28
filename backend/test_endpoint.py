import requests

try:
    # Test localhost access
    url = "http://127.0.0.1:8000/auth/signup"
    print(f"Checking {url}...")
    # We send a dummy POST to see if we get 422 (Validation Error) or 404 (Not Found)
    # 422 means the endpoint exists but data is wrong (GOOD)
    # 404 means the endpoint does not exist (BAD)
    response = requests.post(url, json={})
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")

    if response.status_code == 404:
        print("CRITICAL: Endpoint not found!")
    elif response.status_code == 422:
        print("SUCCESS: Endpoint exists and is validating input.")
    else:
        print("Endpoint exists.")

except Exception as e:
    print(f"Connection failed: {e}")
