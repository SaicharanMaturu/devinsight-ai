import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

export async function POST(request: NextRequest) {
  try {
    // Check if API key exists FIRST
    if (!process.env.RESEND_API_KEY) {
      console.error('❌ Resend API key is not configured in environment')
      return NextResponse.json(
        { error: 'Email service is not configured. Please check your environment variables.' },
        { status: 500 }
      )
    }

    // Initialize Resend inside the function with the API key
    const resend = new Resend(process.env.RESEND_API_KEY)
    
    const { email, resetLink } = await request.json()
    
    console.log('📧 Reset email request for:', email)

    if (!email || !resetLink) {
      console.error('❌ Missing email or resetLink')
      return NextResponse.json(
        { error: 'Email and reset link are required' },
        { status: 400 }
      )
    }
    
    console.log('✅ Resend API key found, sending email...')

    // Send the password reset email via Resend
    const { error: resendError, data } = await resend.emails.send({
      from: 'onboarding@resend.dev',  // Use Resend's default test email
      to: email,
      subject: '🔐 Reset Your DevInsight Password',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
                background: #0f172a; 
                color: #f1f5f9;
                margin: 0;
                padding: 0;
              }
              .container { 
                max-width: 600px; 
                margin: 0 auto; 
                padding: 20px; 
              }
              .header { 
                background: linear-gradient(135deg, #ff6b35 0%, #004e89 100%); 
                padding: 40px 20px; 
                border-radius: 12px 12px 0 0;
                text-align: center; 
              }
              .header h1 { 
                margin: 0; 
                color: white; 
                font-size: 28px;
                font-weight: 700;
              }
              .content { 
                background: #1e293b; 
                padding: 30px 20px; 
                border-radius: 0 0 12px 12px;
                border: 1px solid #334155;
                border-top: none;
              }
              .content p { 
                line-height: 1.6; 
                margin: 15px 0; 
                font-size: 14px;
              }
              .button-container {
                text-align: center;
                margin: 30px 0;
              }
              .button { 
                display: inline-block; 
                background: linear-gradient(135deg, #ff6b35 0%, #004e89 100%); 
                color: white; 
                padding: 14px 40px; 
                border-radius: 8px; 
                text-decoration: none; 
                font-weight: 600;
                font-size: 16px;
                transition: transform 0.2s ease;
              }
              .button:hover {
                transform: scale(1.05);
              }
              .footer { 
                text-align: center; 
                margin-top: 30px; 
                font-size: 12px; 
                color: #94a3b8;
                border-top: 1px solid #334155;
                padding-top: 20px;
              }
              .link-text { 
                word-break: break-all; 
                color: #f97316; 
                font-size: 12px; 
                font-family: 'Courier New', monospace;
                background: #0f172a;
                padding: 10px;
                border-radius: 4px;
                border: 1px solid #334155;
              }
              .warning {
                background: #7c2d12;
                color: #ffedd5;
                padding: 10px 15px;
                border-radius: 6px;
                font-size: 12px;
                margin: 15px 0;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔐 Password Reset</h1>
              </div>
              <div class="content">
                <p>Hi,</p>
                <p>We received a request to reset the password for your DevInsight account. Click the button below to create a new password:</p>
                
                <div class="button-container">
                  <a href="${resetLink}" class="button">Reset Password</a>
                </div>
                
                <p>Or copy and paste this link in your browser:</p>
                <div class="link-text">${resetLink}</div>
                
                <div class="warning">
                  <strong>⏱️ This link will expire in 1 hour.</strong> If you don't reset your password within this time, you'll need to request a new reset link.
                </div>
                
                <p>If you didn't request this password reset, you can safely ignore this email. Your account is secure.</p>
                
                <p style="margin-top: 30px;">Best regards,<br/><strong>DevInsight Team</strong></p>
              </div>
              <div class="footer">
                <p>© 2026 DevInsight AI. All rights reserved.</p>
                <p>This is an automated email. Please do not reply to this message.</p>
              </div>
            </div>
          </body>
        </html>
      `,
    })

    if (resendError) {
      console.error('❌ Resend error:', resendError)
      return NextResponse.json(
        { error: 'Failed to send reset email. Please try again later.' },
        { status: 500 }
      )
    }

    console.log('✅ Password reset email sent successfully')

    return NextResponse.json(
      { 
        success: true, 
        message: 'Password reset email sent successfully. Please check your email.',
        emailId: data?.id,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('❌ API error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: `Internal server error: ${errorMessage}` },
      { status: 500 }
    )
  }
}
