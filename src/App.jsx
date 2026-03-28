import { useState, useEffect } from 'react';
import { CreateMLCEngine } from '@mlc-ai/web-llm';
import './App.css'; // You can delete this import if you want raw unstyled HTML

function App() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('Awaiting your prompt...');
  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [engine, setEngine] = useState(null);

  // 1. Initialize the WebGPU Engine and Download Gemma
  const initEngine = async () => {
    try {
      setLoading(true);
      // We are using a 2B parameter Gemma model optimized for WebGPU
      const selectedModel = "gemma-2b-it-q4f16_1-MLC";
      
      const newEngine = await CreateMLCEngine(selectedModel, {
        initProgressCallback: (progress) => {
          setProgressText(progress.text); // e.g. "Downloading 45%..."
        },
      });
      
      setEngine(newEngine);
      setProgressText('✅ Gemma is loaded into your browser cache!');
    } catch (err) {
      setProgressText(`Error: ${err.message}. Make sure you are using Chrome/Edge with WebGPU enabled!`);
    } finally {
      setLoading(false);
    }
  };

  // 2. Chat with Gemma offline
  const handleChat = async () => {
    if (!prompt || !engine) return;
    
    setLoading(true);
    setResponse('Gemma is typing...');
    
    try {
      const messages = [
        { role: 'system', content: 'You are a helpful, offline AI assistant running in a browser.' },
        { role: 'user', content: prompt }
      ];

      // Generate the response
      const reply = await engine.chat.completions.create({
        messages,
      });

      setResponse(reply.choices[0].message.content);
    } catch (err) {
      setResponse(`Generation Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1>ZeroTrust Web AI (Gemma)</h1>
      
      {!engine ? (
        <div style={{ marginBottom: '20px' }}>
          <button onClick={initEngine} disabled={loading} style={{ padding: '10px' }}>
            {loading ? 'Initializing WebGPU...' : '1. Download & Load Gemma'}
          </button>
          <p style={{ color: '#555', fontSize: '14px' }}>{progressText}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <p style={{ color: 'green', fontWeight: 'bold' }}>{progressText}</p>
          <input 
            type="text" 
            placeholder="Ask Gemma something..." 
            value={prompt} 
            onChange={(e) => setPrompt(e.target.value)}
            style={{ padding: '10px', fontSize: '16px' }}
          />
          <button onClick={handleChat} disabled={loading || !prompt} style={{ padding: '10px' }}>
            {loading ? 'Thinking...' : '2. Send to Gemma'}
          </button>
        </div>
      )}

      <div style={{ marginTop: '20px', padding: '20px', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
        <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{response}</p>
      </div>
    </div>
  );
}

export default App;
