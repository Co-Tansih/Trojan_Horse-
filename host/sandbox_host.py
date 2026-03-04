import sys
import json
import struct
import logging
import os

# Setup logging to a file in the same directory
log_file = os.path.join(os.path.dirname(os.path.abspath(__file__) if '__file__' in locals() else os.getcwd()), 'host_log.txt')
logging.basicConfig(filename=log_file, level=logging.INFO, 
                    format='%(asctime)s - %(levelname)s - %(message)s')

def get_message():
    raw_length = sys.stdin.buffer.read(4)
    if len(raw_length) == 0:
        sys.exit(0)
    message_length = struct.unpack('@I', raw_length)[0]
    message = sys.stdin.buffer.read(message_length).decode('utf-8')
    return json.loads(message)

def send_message(message_content):
    encoded_content = json.dumps(message_content).encode('utf-8')
    encoded_length = struct.pack('@I', len(encoded_content))
    sys.stdout.buffer.write(encoded_length)
    sys.stdout.buffer.write(encoded_content)
    sys.stdout.buffer.flush()

def analyze_download(metadata):
    """
    Simulated analysis logic.
    In a real scenario, this would spin up Docker and pass the metadata.
    """
    filename = metadata.get('filename', '').lower()
    
    # Simple simulated blocklist
    suspicious_extensions = ['.exe', '.sh', '.bat', '.ps1', '.vbs']
    
    logging.info(f"Analyzing: {filename}")
    
    for ext in suspicious_extensions:
        if filename.endswith(ext):
            logging.warning(f"Malicious file detected based on simulated rules: {filename}")
            return {"action": "cancel", "reason": "suspicious_extension"}
            
    logging.info(f"File judged safe: {filename}")
    return {"action": "resume", "reason": "safe"}

def main():
    logging.info("Native Host Started.")
    while True:
        try:
            message = get_message()
            logging.info(f"Received message: {message}")
            
            if message.get('text') == 'new_download':
                response = analyze_download(message)
                send_message(response)
                logging.info(f"Sent response: {response}")
            else:
                send_message({"action": "error", "message": "Unknown command"})
                
        except Exception as e:
            logging.error(f"Error: {e}")
            break

if __name__ == '__main__':
    main()
