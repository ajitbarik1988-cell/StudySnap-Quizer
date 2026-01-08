import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppState, QuizConfigData, UserProfile, GeneratedQuiz, QuizResult } from './types';
import Onboarding from './components/Onboarding';
import Capture from './components/Capture';
import Config from './components/Config';
import Loading from './components/Loading';
import QuizGame from './components/QuizGame';
import Results from './components/Results';
import { generateQuizQuestions } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('onboarding');
  
  // State Containers
  const [capturedTopic, setCapturedTopic] = useState('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedPdf, setCapturedPdf] = useState<string | null>(null);
  const [quizData, setQuizData] = useState<GeneratedQuiz | null>(null);
  const [results, setResults] = useState<QuizResult | null>(null);

  const transitionTo = (state: AppState) => {
    setAppState(state);
  };

  const handleCaptureNext = (topic: string, image: string | null, pdf: string | null) => {
    setCapturedTopic(topic);
    setCapturedImage(image);
    setCapturedPdf(pdf);
    transitionTo('config');
  };

  const handleBack = () => {
    if (appState === 'capture') transitionTo('onboarding');
    if (appState === 'config') transitionTo('capture');
  };

  const handleConfigStart = async (config: QuizConfigData, profile: UserProfile) => {
    transitionTo('generating');
    
    try {
      // Adding a small delay to allow UI to update to 'generating' before heavy processing starts
      await new Promise(resolve => setTimeout(resolve, 100));

      const questions = await generateQuizQuestions(
        capturedImage,
        capturedPdf,
        null, // Text input not used in this flow
        config.topic,
        config.patterns,
        config.difficulty
      );
      
      if (!questions || questions.length === 0) {
        throw new Error("No questions were generated.");
      }

      setQuizData({
        topic: config.topic,
        questions: questions,
        config: config
      });
      
      transitionTo('playing');
    } catch (error: any) {
      console.error("Failed to generate quiz", error);
      alert(`Failed to generate quiz: ${error.message || "Unknown error"}. Please check your API key and try again.`);
      transitionTo('config');
    }
  };

  const handleQuizComplete = (result: QuizResult) => {
    setResults(result);
    transitionTo('results');
  };

  const renderScreen = () => {
    switch (appState) {
      case 'onboarding':
        return <Onboarding onStart={() => transitionTo('capture')} />;
      case 'capture':
        return <Capture onNext={handleCaptureNext} onBack={handleBack} />;
      case 'config':
        return <Config initialTopic={capturedTopic} onStart={handleConfigStart} onBack={handleBack} />;
      case 'generating':
        return <Loading />;
      case 'playing':
        return quizData ? (
          <QuizGame 
            questions={quizData.questions} 
            timerSeconds={quizData.config.timerSeconds}
            onComplete={handleQuizComplete}
          />
        ) : null;
      case 'results':
        return results ? (
          <Results 
            results={results} 
            onRestart={() => transitionTo('capture')}
            onHome={() => transitionTo('onboarding')}
          />
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-slate-800 font-sans overflow-hidden relative">
      {/* Background Particles (Visual Decoration) */}
      <div className="absolute inset-0 pointer-events-none">
         {[...Array(10)].map((_, i) => (
           <div 
             key={i}
             className="absolute bg-white rounded-full opacity-5"
             style={{
               width: Math.random() * 100 + 20 + 'px',
               height: Math.random() * 100 + 20 + 'px',
               top: Math.random() * 100 + '%',
               left: Math.random() * 100 + '%',
               animation: `float ${Math.random() * 10 + 10}s infinite linear`
             }}
           />
         ))}
      </div>

      {/* Main Container */}
      <div className="relative z-10 h-full w-full max-w-lg mx-auto bg-white/5 backdrop-blur-sm md:border-x border-white/10 shadow-2xl overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={appState}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.3 }}
            className="h-full w-full"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </div>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
          100% { transform: translateY(0px); }
        }
      `}</style>
    </div>
  );
};

export default App;