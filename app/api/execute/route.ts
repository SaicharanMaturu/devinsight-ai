import { NextResponse } from 'next/server';
import axios from 'axios';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const { code, compiler, user_id } = await request.json();

    if (!code || !compiler) {
      return NextResponse.json({ error: 'Code and compiler are required' }, { status: 400 });
    }

    const response = await axios.post('https://wandbox.org/api/compile.json', {
      compiler: compiler,
      code: code,
      save: false
    });
    
    const result = response.data;

    // Compute execution status & output (needed by both Supabase and AI)
    let executionStatus = 'success';
    if (result.status !== '0') {
      executionStatus = result.compiler_error ? 'syntax_error' : 'runtime_error';
    }
    const executionOutput = result.status === '0'
      ? (result.program_output || result.program_message || '')
      : (result.compiler_error || result.program_error || result.program_message || '');

    // Save to Supabase only if user is logged in
    if (user_id && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        );
        await supabase.from('code_submissions').insert([{
          user_id,
          code,
          language: compiler,
          status: executionStatus,
          execution_output: executionOutput
        }]);
      } catch (dbError) {
        console.error('Supabase Submission Logging Error:', dbError);
      }
    }

    // 🤖 ALWAYS call Python AI Microservice (no login required!)
    try {
      const aiResponse = await axios.post('http://127.0.0.1:8000/analyze', {
        submission_id: 'anonymous',
        code,
        language: compiler,
        status: executionStatus,
        execution_output: executionOutput
      }, { timeout: 8000 });
      result.ai_analysis = aiResponse.data.agents;
    } catch (aiError) {
      console.error('Python AI Agent Error:', aiError);
      result.ai_analysis = null;
    }

    // Return combined result (compiler output + AI analysis)
    return NextResponse.json(result);

  } catch (error: any) {
    console.error('Wandbox Execution Error:', error?.response?.data || error.message);
    return NextResponse.json(
      { error: 'Failed to execute code', details: error?.response?.data || error.message },
      { status: 500 }
    );
  }
}
