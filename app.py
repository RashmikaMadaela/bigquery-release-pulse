import os
import requests
import feedparser
from bs4 import BeautifulSoup
from flask import Flask, jsonify, render_template

app = Flask(__name__)

# Cache for parsed release notes to avoid hitting Google's servers too often
# Keys: 'data', 'timestamp'
notes_cache = {}

def parse_release_notes():
    feed_url = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    response = requests.get(feed_url, headers=headers, timeout=15)
    response.raise_for_status()
    
    feed = feedparser.parse(response.text)
    all_updates = []
    
    # Track existing IDs or content hashes to prevent duplicates
    seen_keys = set()
    
    for entry in feed.entries:
        date_str = entry.get('title', '')
        entry_link = entry.get('link', '')
        
        content_html = ""
        if entry.get('summary'):
            content_html = entry.get('summary')
        elif entry.get('content'):
            content_html = entry.content[0].value
            
        if not content_html:
            continue
            
        soup = BeautifulSoup(content_html, 'html.parser')
        
        current_type = "Update"
        current_elements = []
        
        def add_current_update():
            if current_elements:
                html_content = "".join(str(el) for el in current_elements)
                
                # Check for empty content
                soup_check = BeautifulSoup(html_content, 'html.parser')
                text_content = soup_check.get_text(separator=" ").strip()
                text_content = " ".join(text_content.split())
                
                if not text_content:
                    current_elements.clear()
                    return
                
                # Clean up anchor links inside HTML content to make them absolute
                for a in soup_check.find_all('a', href=True):
                    href = a['href']
                    if href.startswith('/'):
                        a['href'] = 'https://docs.cloud.google.com' + href
                        
                html_content_clean = str(soup_check)
                
                # Create a unique key for deduplication
                unique_key = f"{date_str}_{current_type}_{text_content[:50]}"
                if unique_key not in seen_keys:
                    seen_keys.add(unique_key)
                    all_updates.append({
                        'date': date_str,
                        'link': entry_link,
                        'type': current_type,
                        'html': html_content_clean,
                        'text': text_content
                    })
                
                current_elements.clear()
        
        # Parse child elements of the HTML content
        # Google's release notes XML includes h3 elements for update categories (Feature, Changed, Resolved, Deprecated, etc.)
        for child in soup.contents:
            if child.name == 'h3':
                add_current_update()
                current_type = child.get_text().strip()
            elif child.name is not None:
                current_elements.append(child)
                
        # Handle residual updates
        add_current_update()
        
    return all_updates

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/notes')
def get_notes():
    try:
        updates = parse_release_notes()
        return jsonify({
            'success': True,
            'count': len(updates),
            'updates': updates
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
