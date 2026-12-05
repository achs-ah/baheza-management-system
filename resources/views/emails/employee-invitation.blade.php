<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invitation to Join Baheza</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #FBF9F5;
            color: #23211F;
            margin: 0;
            padding: 0;
            line-height: 1.6;
        }
        .container {
            max-width: 580px;
            margin: 30px auto;
            background-color: #FFFFFF;
            border: 1px solid #E8E2D8;
            border-radius: 12px;
            overflow: hidden;
        }
        .header {
            background-color: #F2ECE4;
            padding: 24px 32px;
            border-bottom: 1px solid #E8E2D8;
            text-align: left;
        }
        .brand-badge {
            display: inline-block;
            background-color: #3D312A;
            color: #FBF9F5;
            font-weight: 900;
            font-size: 14px;
            padding: 6px 12px;
            border-radius: 6px;
            letter-spacing: 0.5px;
        }
        .content {
            padding: 32px;
        }
        h1 {
            font-size: 20px;
            font-weight: 800;
            color: #23211F;
            margin-top: 0;
            margin-bottom: 16px;
        }
        p {
            font-size: 14px;
            color: #5C5854;
            margin-bottom: 16px;
        }
        .details-box {
            background-color: #FAF7F2;
            border: 1px solid #E8E2D8;
            border-radius: 8px;
            padding: 16px;
            margin: 20px 0;
        }
        .details-row {
            display: flex;
            justify-content: space-between;
            font-size: 13px;
            padding: 4px 0;
        }
        .details-label {
            color: #78716C;
            font-weight: 600;
        }
        .details-value {
            color: #23211F;
            font-weight: 700;
        }
        .btn-container {
            text-align: center;
            margin: 32px 0;
        }
        .btn-activate {
            display: inline-block;
            background-color: #3D312A;
            color: #FFFFFF !important;
            text-decoration: none;
            padding: 14px 28px;
            font-size: 14px;
            font-weight: 700;
            border-radius: 8px;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        .footer {
            background-color: #FAF7F2;
            border-top: 1px solid #E8E2D8;
            padding: 20px 32px;
            font-size: 12px;
            color: #8A847E;
            text-align: center;
        }
        .expiry-note {
            font-size: 12px;
            color: #78716C;
            background-color: #F2ECE4;
            padding: 10px 14px;
            border-radius: 6px;
            margin-top: 16px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <span class="brand-badge">BAHEZA BMS</span>
            <div style="font-size: 12px; color: #78716C; margin-top: 4px;">Baheza Environmental Services Ltd. • Kigali, Rwanda</div>
        </div>

        <div class="content">
            <h1>Welcome to Baheza, {{ $employee->name }}!</h1>

            <p>
                You have been invited by <strong>{{ $inviterName }}</strong> to join the official <strong>Baheza Management System (BMS)</strong>.
            </p>

            <div class="details-box">
                <div class="details-row">
                    <span class="details-label">Assigned Role:</span>
                    <span class="details-value">{{ $roleName }}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Work Email:</span>
                    <span class="details-value">{{ $employee->email }}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Organization:</span>
                    <span class="details-value">Baheza Environmental Services Ltd.</span>
                </div>
            </div>

            <p>
                To get started, please click the button below to choose your secure password and activate your official employee account:
            </p>

            <div class="btn-container">
                <a href="{{ $activationUrl }}" class="btn-activate">Activate Account & Set Password</a>
            </div>

            <div class="expiry-note">
                <strong>Important Security Notice:</strong>
                This activation link is personalized, single-use, and will expire in <strong>{{ $expiryHours }} hours</strong>. No temporary or default password has been created.
            </div>

            <p style="font-size: 12px; color: #8A847E; margin-top: 24px; word-break: break-all;">
                If the button above does not work, copy and paste this link into your web browser:<br>
                <a href="{{ $activationUrl }}" style="color: #3D312A;">{{ $activationUrl }}</a>
            </p>
        </div>

        <div class="footer">
            &copy; {{ date('Y') }} Baheza Environmental Services Ltd. All rights reserved.<br>
            KG 11 Ave, Kigali, Rwanda • Automated System Notification
        </div>
    </div>
</body>
</html>
