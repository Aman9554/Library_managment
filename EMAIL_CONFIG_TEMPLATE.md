# Email Configuration (Add to server/.env file)

# Email Service Configuration (Gmail Example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# For Gmail:
# 1. Enable 2-Step Verification
# 2. Create App Password (https://myaccount.google.com/apppasswords)
# 3. Use the generated 16-character password as EMAIL_PASSWORD

# Alternative SMTP Services:
# SendGrid: EMAIL_HOST=smtp.sendgrid.net, EMAIL_PORT=587
# Mailgun: EMAIL_HOST=smtp.mailgun.org, EMAIL_PORT=587
# AWS SES: EMAIL_HOST=email-smtp.{region}.amazonaws.com, EMAIL_PORT=587
