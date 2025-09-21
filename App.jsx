import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

// Components
import Header from './components/Header';
import RequirementsForm from './components/RequirementsForm';
import GenerationProgress from './components/GenerationProgress';
import ResultsPanel from './components/ResultsPanel';
import StatusIndicator from './components/StatusIndicator';
import ErrorBoundary from './components/ErrorBoundary';

// Hooks
import { useGeneration } from './hooks/useGeneration';

// Styles
import './App.css';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});

function AppContent() {
  const [activeTab, setActiveTab] = useState('requirements');
  const generation = useGeneration();

  const handleGenerationStart = (requirements) => {
    generation.startGeneration(requirements);
    setActiveTab('progress');
  };

  const handleReset = () => {
    generation.resetGeneration();
    setActiveTab('requirements');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <Header 
        isConnected={generation.isConnected}
        isServerHealthy={generation.isServerHealthy}
        socketState={generation.socketState}
      />

      {/* Status Indicator */}
      <StatusIndicator 
        status={generation.status}
        isConnected={generation.isConnected}
        isServerHealthy={generation.isServerHealthy}
        error={generation.error}
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel - Form and Controls */}
          <div className="lg:col-span-5 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <RequirementsForm
                onSubmit={handleGenerationStart}
                onReset={handleReset}
                isGenerating={generation.isGenerating}
                isCompleted={generation.isCompleted}
                error={generation.error}
              />
            </motion.div>

            {/* Generation Stats */}
            {generation.sessionId && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-card border rounded-lg p-4"
              >
                <h3 className="font-semibold text-sm text-muted-foreground mb-2">
                  Generation Stats
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Session ID:</span>
                    <p className="font-mono text-xs truncate">{generation.sessionId}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <p className="capitalize font-medium">{generation.status}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Files Generated:</span>
                    <p className="font-medium">{generation.generatedFiles.length}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Progress Events:</span>
                    <p className="font-medium">{generation.progress.length}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Panel - Progress and Results */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!generation.sessionId ? (
                <motion.div
                  key="welcome"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="bg-card border rounded-lg p-8 text-center"
                >
                  <div className="max-w-md mx-auto">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg
                        className="w-8 h-8 text-primary"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                        />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">AI Code Generation Platform</h2>
                    <p className="text-muted-foreground mb-6">
                      Describe your application requirements and watch as our AI agents 
                      collaborate to build a complete, production-ready codebase.
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="bg-muted/50 rounded-lg p-3">
                        <div className="font-semibold text-primary">Frontend</div>
                        <div className="text-muted-foreground">React + TypeScript</div>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <div className="font-semibold text-primary">Backend</div>
                        <div className="text-muted-foreground">FastAPI + Python</div>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <div className="font-semibold text-primary">Database</div>
                        <div className="text-muted-foreground">PostgreSQL</div>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <div className="font-semibold text-primary">Deployment</div>
                        <div className="text-muted-foreground">Docker Ready</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="generation"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="space-y-6"
                >
                  {/* Progress Panel */}
                  <GenerationProgress
                    progress={generation.progress}
                    status={generation.status}
                    isGenerating={generation.isGenerating}
                    generatedFiles={generation.generatedFiles}
                  />

                  {/* Results Panel */}
                  {(generation.isCompleted || generation.previewUrl) && (
                    <ResultsPanel
                      sessionId={generation.sessionId}
                      previewUrl={generation.previewUrl}
                      generatedFiles={generation.generatedFiles}
                      getPreviewUrl={generation.getPreviewUrl}
                      onReset={handleReset}
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Toast notifications */}
      <Toaster 
        position="bottom-right" 
        richColors 
        closeButton
        toastOptions={{
          duration: 5000,
        }}
      />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AppContent />
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
