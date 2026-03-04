import os
import json
import sys

def main():
    print("==================================================")
    print(" Security Sandbox Native Host Configuration")
    print("==================================================")
    print("Instructions:")
    print("1. Open Chrome and go to chrome://extensions/")
    print("2. Enable 'Developer mode' (top right corner)")
    print("3. Click 'Load unpacked' and select the 'extension' folder")
    print("4. Copy the ID of the newly loaded extension.")
    print("\n")
    
    ext_id = input("Paste your Chrome Extension ID here: ").strip()
    
    if len(ext_id) != 32:
        print("\n[WARNING] Standard Chrome Extension IDs are exactly 32 characters long.")
        print("Please double check your ID. Proceeding anyway...\n")
        
    current_dir = os.path.abspath(os.path.dirname(__file__))
    bat_path = os.path.join(current_dir, "host.bat")
    
    manifest = {
      "name": "com.ti.security_sandbox",
      "description": "Chrome Extension to communicate with Local Sandbox Service",
      "path": bat_path, 
      "type": "stdio",
      "allowed_origins": [
        f"chrome-extension://{ext_id}/"
      ]
    }
    
    manifest_path = os.path.join(current_dir, "com.ti.security_sandbox.json")
    
    try:
        with open(manifest_path, "w") as f:
            json.dump(manifest, f, indent=2)
        print(f"\n[SUCCESS] Successfully generated {manifest_path}")
        print("\nNext Steps:")
        print("1. Right-click on 'install_host.bat' and select 'Run as administrator'.")
        print("2. Once installed, test the extension by downloading any file in Chrome.")
        print("   (The extension will pause it, send metadata to the Python host, and then resume/cancel).")
    except Exception as e:
        print(f"\n[ERROR] Failed to write manifest: {e}")

if __name__ == '__main__':
    main()
