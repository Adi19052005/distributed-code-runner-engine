import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';

export function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white overflow-hidden">
      {/* Navigation */}
      <nav className="flex justify-between items-center px-8 py-6 border-b border-white/10">
        <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          ⚡ CodeRunner
        </div>
        <div className="flex gap-4">
          {isAuthenticated ? (
            <>
              <Button variant="outline" onClick={() => navigate('/editor')}>
                Go to Editor
              </Button>
              <Button onClick={() => navigate('/dashboard')}>Dashboard</Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button onClick={() => navigate('/register')}>Get Started</Button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="min-h-[60vh] flex items-center justify-center px-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-block mb-6 px-4 py-2 rounded-full bg-indigo-500/20 border border-indigo-500/30">
            <span className="text-sm font-medium text-indigo-300">🚀 Powered by Kafka + Docker</span>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
            Run Code at<br />
            <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Distributed Scale
            </span>
          </h1>

          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Write Python, C++, or Java. Submit once. Watch your code execute across isolated Docker workers powered by a real-time Kafka pipeline.
          </p>

          <div className="flex gap-4 justify-center mb-16 flex-wrap">
            <Button
              size="lg"
              onClick={() => navigate(isAuthenticated ? '/editor' : '/register')}
            >
              {isAuthenticated ? 'Start Coding' : 'Start Coding Free'}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              See How It Works
            </Button>
          </div>

          <div className="grid grid-cols-4 gap-4 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-indigo-400 mb-2">3</div>
              <div className="text-sm text-slate-500">Languages</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">&lt;5s</div>
              <div className="text-sm text-slate-500">Avg Execution</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400 mb-2">∞</div>
              <div className="text-sm text-slate-500">Scalable</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400 mb-2">100%</div>
              <div className="text-sm text-slate-500">Sandboxed</div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div id="how-it-works" className="py-20 px-8 bg-slate-900/50 border-t border-white/10">
        <h2 className="text-4xl font-bold text-center mb-12">
          The <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Distributed Pipeline</span>
        </h2>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="mb-4 text-4xl">📝</div>
            <h3 className="text-xl font-bold mb-2">Write Code</h3>
            <p className="text-slate-400">Use our Monaco-powered editor with full syntax highlighting for Python, C++, and Java.</p>
          </div>
          <div className="text-center">
            <div className="mb-4 text-4xl">⚙️</div>
            <h3 className="text-xl font-bold mb-2">Distributed Queue</h3>
            <p className="text-slate-400">Your code is queued through Apache Kafka for reliable, scalable processing.</p>
          </div>
          <div className="text-center">
            <div className="mb-4 text-4xl">✨</div>
            <h3 className="text-xl font-bold mb-2">Instant Results</h3>
            <p className="text-slate-400">Docker workers execute your code in isolated, secure sandboxes with real-time output streaming.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-8 px-8 border-t border-white/10 text-center text-slate-500 text-sm">
        <p>© 2025 Distributed Code Runner. Built with React, Kafka, and Docker.</p>
      </footer>
    </div>
  );
}

export default Landing;
