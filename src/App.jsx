import { useState } from 'react';
import { Loader2, Globe, Sparkles, FileText, AlertCircle } from 'lucide-react';

export default function App() {
  const [url, setUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const extractTextFromHtml = (html) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    // Remove unwanted elements
    const unwanted = tempDiv.querySelectorAll('script, style, noscript, iframe, nav, header, footer, aside');
    unwanted.forEach(el => el.remove());
    
    return tempDiv.textContent || tempDiv.innerText || '';
  };

  const createSummary = (text) => {
    // Clean and normalize text
    const cleanText = text
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim();

    // Split into sentences
    const sentences = cleanText
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 40 && s.length < 300)
      .slice(0, 8);

    if (sentences.length === 0) {
      return "No readable content found on this page.";
    }

    const summary = sentences.slice(0, 5).join('. ') + '.';
    const wordCount = cleanText.split(/\s+/).length;
    
    return `📝 Summary:\n\n${summary}\n\n📊 Statistics:\n• Total words: ${wordCount}\n• Sentences extracted: ${sentences.length}\n• Reading time: ~${Math.ceil(wordCount / 200)} min`;
  };

  const handleSubmit = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    let validUrl = url.trim();
    if (!validUrl.match(/^https?:\/\//i)) {
      validUrl = 'https://' + validUrl;
    }

    try {
      new URL(validUrl);
    } catch {
      setError('Invalid URL format. Example: example.com');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');

    try {
      // Try multiple CORS proxies
      const proxies = [
        `https://corsproxy.io/?${encodeURIComponent(validUrl)}`,
        `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(validUrl)}`,
        `https://thingproxy.freeboard.io/fetch/${encodeURIComponent(validUrl)}`
      ];

      let html = null;
      let lastError = null;

      for (const proxy of proxies) {
        try {
          const response = await fetch(proxy, {
            method: 'GET',
            headers: {
              'Accept': 'text/html,application/xhtml+xml'
            }
          });

          if (response.ok) {
            html = await response.text();
            break;
          }
        } catch (e) {
          lastError = e;
          continue;
        }
      }

      if (!html) {
        throw new Error('Unable to access this webpage. The site may block automated access.');
      }

      const text = extractTextFromHtml(html);
      
      if (text.length < 100) {
        throw new Error('Page content is too short or blocked');
      }

      const summaryText = createSummary(text);
      setSummary(summaryText);

    } catch (err) {
      console.error('Error:', err);
      setError(err.message || 'Failed to fetch the webpage. Some sites block automated access. Try a different URL like wikipedia.org or simple blog sites.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <FileText size={48} color="#000000" strokeWidth={2} />
          <h1 style={styles.title}>Website Summarizer</h1>
          <p style={styles.subtitle}>Extract and summarize webpage content instantly</p>
        </div>

        <div style={styles.notice}>
          <AlertCircle size={18} color="#000000" />
          <span style={styles.noticeText}>
            Works best with: Wikipedia, blogs, news articles, documentation sites
          </span>
        </div>

        <div style={styles.inputSection}>
          <input
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError('');
            }}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Enter URL: wikipedia.org/wiki/Artificial_intelligence"
            style={styles.input}
            disabled={loading}
          />
          <button 
            onClick={handleSubmit}
            style={{...styles.button, ...(loading && styles.buttonDisabled)}}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={20} style={styles.spinner} />
                Processing...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Summarize
              </>
            )}
          </button>
        </div>

        <div style={styles.quickLinks}>
          <span style={styles.quickLabel}>Try these:</span>
          <button onClick={() => setUrl('en.wikipedia.org/wiki/React_(software)')} style={styles.quickButton}>
            React Wiki
          </button>
          <button onClick={() => setUrl('developer.mozilla.org/en-US/docs/Web/JavaScript')} style={styles.quickButton}>
            MDN Docs
          </button>
          <button onClick={() => setUrl('medium.com/@jrsinclair/what-is-a-web-component-8b92b8ed40b5')} style={styles.quickButton}>
            Medium Article
          </button>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={22} color="#000000" />
            <div>
              <strong style={styles.errorTitle}>Error</strong>
              <p style={styles.errorText}>{error}</p>
            </div>
          </div>
        )}

        {loading && (
          <div style={styles.loadingBox}>
            <Loader2 size={48} style={styles.loadingSpinner} />
            <p style={styles.loadingText}>Fetching webpage...</p>
            <p style={styles.loadingSubtext}>Trying multiple methods</p>
          </div>
        )}

        {summary && !loading && (
          <div style={styles.resultBox}>
            <div style={styles.resultHeader}>
              <Sparkles size={24} color="#000000" />
              <h2 style={styles.resultTitle}>Summary</h2>
            </div>
            <div style={styles.resultContent}>{summary}</div>
            <button 
              onClick={() => {
                setUrl('');
                setSummary('');
                setError('');
              }}
              style={styles.resetButton}
            >
              Summarize Another
            </button>
          </div>
        )}

        {!summary && !loading && !error && (
          <div style={styles.placeholder}>
            <Globe size={80} color="#cccccc" strokeWidth={1.5} />
            <p style={styles.placeholderText}>Enter a URL above to get started</p>
          </div>
        )}
      </div>

      <div style={styles.footer}>
        <p style={styles.footerText}>Built with React • Client-side Processing</p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#ffffff',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  card: {
    maxWidth: '800px',
    margin: '0 auto',
    background: '#ffffff',
    borderRadius: '0px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    padding: '40px',
    border: '1px solid #e5e5e5',
  },
  header: {
    textAlign: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#000000',
    margin: '16px 0 8px 0',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#666666',
    margin: 0,
    fontWeight: '400',
  },
  notice: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    background: '#f5f5f5',
    border: '1px solid #e5e5e5',
    borderRadius: '0px',
    marginBottom: '24px',
  },
  noticeText: {
    fontSize: '14px',
    color: '#333333',
    fontWeight: '500',
  },
  inputSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '16px',
  },
  input: {
    width: '100%',
    padding: '16px 20px',
    fontSize: '16px',
    border: '2px solid #000000',
    borderRadius: '0px',
    outline: 'none',
    transition: 'border 0.2s',
    boxSizing: 'border-box',
    background: '#ffffff',
    color: '#000000',
  },
  button: {
    padding: '16px 28px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#ffffff',
    background: '#000000',
    border: '2px solid #000000',
    borderRadius: '0px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    transition: 'all 0.2s',
    letterSpacing: '0.5px',
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    background: '#666666',
  },
  spinner: {
    animation: 'spin 1s linear infinite',
  },
  quickLinks: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'center',
    marginBottom: '24px',
  },
  quickLabel: {
    fontSize: '13px',
    color: '#666666',
    fontWeight: '500',
  },
  quickButton: {
    padding: '6px 12px',
    fontSize: '13px',
    color: '#000000',
    background: '#ffffff',
    border: '1px solid #000000',
    borderRadius: '0px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontWeight: '500',
  },
  errorBox: {
    display: 'flex',
    gap: '12px',
    padding: '16px',
    background: '#f5f5f5',
    border: '1px solid #cccccc',
    borderRadius: '0px',
    marginTop: '16px',
  },
  errorTitle: {
    display: 'block',
    color: '#000000',
    fontSize: '15px',
    marginBottom: '4px',
    fontWeight: '600',
  },
  errorText: {
    color: '#333333',
    fontSize: '14px',
    margin: 0,
    lineHeight: '1.5',
  },
  loadingBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '60px 20px',
  },
  loadingSpinner: {
    color: '#000000',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    marginTop: '20px',
    fontSize: '18px',
    fontWeight: '600',
    color: '#000000',
    margin: '20px 0 8px 0',
  },
  loadingSubtext: {
    fontSize: '14px',
    color: '#666666',
    margin: 0,
  },
  resultBox: {
    marginTop: '24px',
    padding: '28px',
    background: '#f5f5f5',
    borderRadius: '0px',
    border: '1px solid #e5e5e5',
  },
  resultHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '20px',
  },
  resultTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#000000',
    margin: 0,
    letterSpacing: '-0.5px',
  },
  resultContent: {
    fontSize: '15px',
    lineHeight: '1.7',
    color: '#333333',
    whiteSpace: 'pre-wrap',
    padding: '20px',
    background: '#ffffff',
    borderRadius: '0px',
    marginBottom: '20px',
    border: '1px solid #e5e5e5',
  },
  resetButton: {
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: '600',
    color: '#ffffff',
    background: '#000000',
    border: '2px solid #000000',
    borderRadius: '0px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'block',
    margin: '0 auto',
    letterSpacing: '0.5px',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '60px 20px',
  },
  placeholderText: {
    marginTop: '20px',
    fontSize: '16px',
    color: '#999999',
    fontWeight: '500',
  },
  footer: {
    textAlign: 'center',
    marginTop: '32px',
  },
  footerText: {
    color: '#666666',
    fontSize: '14px',
    fontWeight: '500',
  },
};

const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  input:focus { 
    border-color: #000000 !important; 
    box-shadow: 0 0 0 1px rgba(0,0,0,0.2); 
  }
  button:hover:not(:disabled) { 
    background: #333333 !important;
    border-color: #333333 !important;
  }
  .quickButton:hover {
    background: #000000 !important;
    color: #ffffff !important;
  }
  .resetButton:hover {
    background: #333333 !important;
    border-color: #333333 !important;
  }
  @media (min-width: 640px) {
    .inputSection { flex-direction: row !important; }
  }
  body {
    margin: 0;
    background: #ffffff;
  }
  * {
    box-sizing: border-box;
  }
`;
document.head.appendChild(styleSheet);