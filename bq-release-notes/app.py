import os
import re
import urllib.request
import xml.etree.ElementTree as ET
from html import unescape
from flask import Flask, jsonify, render_template

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def fetch_and_parse_feed():
    try:
        # Fetch the feed
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        req = urllib.request.Request(FEED_URL, headers=headers)
        with urllib.request.urlopen(req) as response:
            xml_data = response.read()
        
        # Parse XML
        root = ET.fromstring(xml_data)
        
        # Atom Namespace
        namespaces = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries = []
        for entry in root.findall('atom:entry', namespaces):
            title = entry.find('atom:title', namespaces)
            date_str = title.text.strip() if title is not None else "Unknown Date"
            
            link_elem = entry.find('atom:link', namespaces)
            link = link_elem.attrib.get('href', '') if link_elem is not None else ''
            
            content_elem = entry.find('atom:content', namespaces)
            content_html = content_elem.text if content_elem is not None else ''
            
            # Split the content HTML into individual updates based on <h3> tags
            # The HTML typically has <h3>Type</h3> followed by paragraphs/lists.
            parts = re.split(r'<h3[^>]*>(.*?)</h3>', content_html, flags=re.DOTALL)
            
            # If there are no <h3> tags, treat the whole content as one update
            if len(parts) <= 1:
                clean_text = re.sub(r'<[^>]+>', '', content_html)
                clean_text = unescape(clean_text)
                clean_text = re.sub(r'\s+', ' ', clean_text).strip()
                
                sub_id = entry.find('atom:id', namespaces).text if entry.find('atom:id', namespaces) is not None else date_str
                entries.append({
                    'id': sub_id,
                    'date': date_str,
                    'type': 'Update',
                    'content': content_html.strip(),
                    'clean_text': clean_text,
                    'link': link
                })
            else:
                # parts[0] is everything before the first <h3> (usually empty or whitespace)
                # parts[1] is the first type (e.g. "Feature")
                # parts[2] is the first update content
                # parts[3] is the second type (e.g. "Breaking")
                # parts[4] is the second update content, etc.
                for i in range(1, len(parts), 2):
                    update_type = parts[i].strip()
                    update_content = parts[i+1].strip() if i+1 < len(parts) else ""
                    
                    # Generate a clean text version of content for tweeting
                    clean_text = re.sub(r'<[^>]+>', '', update_content)
                    clean_text = unescape(clean_text)
                    clean_text = re.sub(r'\s+', ' ', clean_text).strip()
                    
                    # Create a unique ID for this specific sub-update
                    # Using the date and the index
                    sub_id = f"{date_str.replace(' ', '_').replace(',', '')}_{i//2}"
                    
                    entries.append({
                        'id': sub_id,
                        'date': date_str,
                        'type': update_type,
                        'content': update_content,
                        'clean_text': clean_text,
                        'link': link
                    })
                    
        return entries, None
    except Exception as e:
        return [], str(e)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    entries, error = fetch_and_parse_feed()
    if error:
        return jsonify({'error': error}), 500
    return jsonify({'entries': entries})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
