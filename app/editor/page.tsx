"use client";

import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { getCurrentUser } from '@/lib/supabase';

const LANGUAGE_TEMPLATES: Record<string, string> = {
  python: `# Welcome to Python Editor!\n# Start coding here...\n\ndef greet(name):\n    print(f"Hello, {name}!")\n\ngreet("World")\n`,
  javascript: `// Welcome to JavaScript Editor!\n// Start coding here...\n\nfunction greet(name) {\n    console.log(\`Hello, \${name}!\`);\n}\n\ngreet("World");\n`,
  java: `// Welcome to Java Editor!\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n`,
  cpp: `// Welcome to C++ Editor!\n\n#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}\n`,
  c: `// Welcome to C Editor!\n\n#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}\n`
};

// Map languages to Wandbox API Compilers
const WANDBOX_COMPILERS: Record<string, string> = {
  python: 'cpython-3.14.0',
  javascript: 'nodejs-20.17.0',
  java: 'openjdk-jdk-22+36',
  cpp: 'gcc-13.2.0',
  c: 'gcc-13.2.0-c'
};

export default function EditorPage() {
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(LANGUAGE_TEMPLATES['python']);
  const [output, setOutput] = useState<string>('Terminal ready...');
  const [isRunning, setIsRunning] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Get the logged in user so we can track their code runs 
    getCurrentUser().then(user => {
      if (user) setUserId(user.id);
    }).catch(err => console.error("Could not fetch user", err));
  }, []);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    setCode(LANGUAGE_TEMPLATES[newLang]);
    setOutput('Terminal ready...');
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput('Compiling and executing...');

    try {
      const compiler = WANDBOX_COMPILERS[language];
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code,
          compiler: compiler,
          user_id: userId
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setOutput(`Execution Error:\n${JSON.stringify(result.details || result.error, null, 2)}`);
        return;
      }

      // Format compiler output based on Wandbox response
      let compilerOutput = '';
      if (result.status === '0') {
        compilerOutput = result.program_output || result.program_message || 'Execution completed with no output.';
      } else {
        if (result.compiler_error) {
          compilerOutput = `Compilation Error:\n${result.compiler_error}`;
        } else if (result.program_error) {
          compilerOutput = `Runtime Error:\n${result.program_error}`;
        } else {
          compilerOutput = `Error:\n${result.program_message || 'An unknown error occurred.'}`;
        }
      }

      // Append AI Agent analysis if available
      if (result.ai_analysis) {
        const ai = result.ai_analysis;
        const divider = '\n\n─────────────────────────────────────────';
        const agentBlock = `${divider}
🤖 DevInsight AI Agent Analysis
─────────────────────────────────────────
🧠 Predicted Skill Level : ${ai.predicted_skill}
⚡ Behavior Score         : ${ai.behavior_score}/100
✨ Code Quality Score     : ${ai.quality_score}/100
📚 AI Feedback            : ${ai.rag_feedback}
─────────────────────────────────────────`;
        setOutput(compilerOutput + agentBlock);
      } else {
        setOutput(compilerOutput);
      }
    } catch (error: any) {
      setOutput(`Failed to connect to execution engine.\n${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#1e1e1e] text-white overflow-hidden">
      {/* HEADER */}
      <div className="h-[70px] px-6 bg-gray-900 border-b border-gray-700 flex items-center justify-between shadow-md shrink-0">
        <h1 className="text-xl font-bold tracking-wider">DevInsight AI Editor</h1>
        
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <label htmlFor="language-select" className="text-sm font-medium text-gray-400">
              Select Language:
            </label>
            <div className="relative">
              <select
                id="language-select"
                value={language}
                onChange={handleLanguageChange}
                className="appearance-none bg-gray-800 border border-gray-600 text-white text-sm rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block pr-8 pl-3 py-2 cursor-pointer outline-none transition-colors hover:border-gray-400 shadow-sm"
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </div>
            </div>
          </div>

          {/* RUN BUTTON */}
          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className={`flex items-center px-6 py-2 rounded-md font-bold text-sm transition-all shadow-md ${
              isRunning 
                ? 'bg-gray-600 cursor-not-allowed text-gray-300' 
                : 'bg-green-600 hover:bg-green-500 hover:shadow-lg hover:shadow-green-500/20 text-white hover:-translate-y-0.5'
            }`}
          >
            {isRunning ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                RUNNING...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"></path>
                </svg>
                RUN CODE
              </>
            )}
          </button>
        </div>
      </div>
      
      {/* 70/30 SPLIT CONTAINER */}
      <div className="flex flex-col flex-grow overflow-hidden">
        {/* EDITOR (70%) */}
        <div className="h-[70%] border-b border-gray-700 bg-[#1e1e1e]">
          <Editor
            height="100%"
            language={language}
            value={code}
            theme="vs-dark"
            onChange={(value) => setCode(value || '')}
            options={{
              minimap: { enabled: false },
              fontSize: 16,
              wordWrap: "on",
              padding: { top: 16 }
            }}
          />
        </div>
        
        {/* TERMINAL OUTPUT (30%) */}
        <div className="h-[30%] bg-[#0d0d0d] flex flex-col font-mono relative shadow-[inset_0_4px_10px_rgba(0,0,0,0.5)]">
          <div className="flex items-center px-4 py-2 bg-[#1a1a1a] border-b border-[#333] shrink-0 sticky top-0">
            <div className="flex space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-sm shadow-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500 shadow-sm shadow-green-500/50"></div>
            </div>
            <span className="ml-4 text-xs text-green-500/70 font-bold uppercase tracking-widest">Compiler Output</span>
          </div>
          <div className="p-4 overflow-y-auto flex-grow flex flex-col justify-start w-full">
            <pre className="text-green-500 text-sm whitespace-pre-wrap font-mono m-0 flex flex-col flex-1 pb-4 leading-relaxed">
              {output}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
