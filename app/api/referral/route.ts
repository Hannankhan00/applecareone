import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export const runtime = 'nodejs';

type ReferralPayload = {
    referrerFirstName?: string;
    referrerSurname?: string;
    referrerEmail?: string;
    referrerPhone?: string;
    referrerPosition?: string;
    personInitials?: string;
    personAge?: string;
    personGender?: string;
    diagnosis?: string;
    currentAccommodation?: string;
    sectioned?: string;
    reasonForPlacement?: string;
    disagreements?: string;
    timescale?: string;
    accommodationType?: string;
    fundingPosition?: string;
    authority?: string;
    dolCopStatus?: string;
    capacityAssessments?: string;
    levelOfSupport?: string;
};

function normalize(value: unknown) {
    return typeof value === 'string' ? value.trim() : '';
}

function escapeHtml(value: string) {
        return value
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\"/g, '&quot;')
                .replace(/'/g, '&#39;');
}

function buildAutoResponseHtml({
        companyName,
        fullName,
        websiteUrl,
        logoUrl,
        recipientEmail,
}: {
        companyName: string;
        fullName: string;
        websiteUrl: string;
        logoUrl: string;
        recipientEmail: string;
}) {
        const safeCompanyName = escapeHtml(companyName);
        const safeFullName = escapeHtml(fullName);
        const safeWebsiteUrl = escapeHtml(websiteUrl);
        const safeLogoUrl = escapeHtml(logoUrl);
        const safeRecipientEmail = escapeHtml(recipientEmail);

        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Message Received</title>
</head>
<body style="margin:0; padding:0; background-color:#f3f8fc; font-family:Arial, Helvetica, sans-serif; color:#1d3557;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f3f8fc; padding:24px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:640px; background-color:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 10px 30px rgba(2,62,138,0.12);">
                    <tr>
                        <td style="background:linear-gradient(135deg,#0077b6 0%, #023e8a 100%); padding:28px 32px; text-align:center;">
                            <img src="${safeLogoUrl}" alt="${safeCompanyName} logo" width="74" height="74" style="display:block; margin:0 auto 12px auto; border-radius:50%; background:#ffffff; padding:8px;" />
                            <p style="margin:0; color:#d9f0ff; font-size:12px; letter-spacing:1.3px; text-transform:uppercase;">Automated Response</p>
                            <h1 style="margin:10px 0 0 0; color:#ffffff; font-size:24px; line-height:1.25;">We Received Your Message</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:30px 32px 24px 32px;">
                            <p style="margin:0 0 16px 0; font-size:16px; line-height:1.6;">Hello ${safeFullName},</p>
                            <p style="margin:0 0 16px 0; font-size:16px; line-height:1.7;">
                                This is an automated response. We received your message.
                                Our team will review your message and get back to you as soon as possible.
                            </p>
                            <p style="margin:0 0 24px 0; font-size:14px; color:#5b7694; line-height:1.7;">
                                Please do not reply to this email.
                            </p>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
                                <tr>
                                    <td align="center" bgcolor="#0077b6" style="border-radius:8px;">
                                        <a href="${safeWebsiteUrl}" style="display:inline-block; padding:12px 24px; color:#ffffff; text-decoration:none; font-size:14px; font-weight:700;">Visit Our Website</a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 32px 24px 32px; background-color:#f7fbff; border-top:1px solid #e0edf8; text-align:center;">
                            <p style="margin:0 0 6px 0; font-size:13px; color:#4d6d8b;">${safeCompanyName}</p>
                            <p style="margin:0; font-size:13px; color:#4d6d8b;">Questions? Email us at <a href="mailto:${safeRecipientEmail}" style="color:#0077b6; text-decoration:none;">${safeRecipientEmail}</a></p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `.trim();
}

function createTransporter() {
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpUser || !smtpPass) {
        throw new Error('SMTP credentials are not configured. Set SMTP_USER and SMTP_PASS.');
    }

    const smtpHost = process.env.SMTP_HOST ?? 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT ?? '465');
    const smtpSecure = process.env.SMTP_SECURE
        ? process.env.SMTP_SECURE.toLowerCase() === 'true'
        : smtpPort === 465;

    return nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: {
            user: smtpUser,
            pass: smtpPass,
        },
    });
}

export async function POST(request: Request) {
    try {
        const payload = (await request.json()) as ReferralPayload;

        const data = {
            referrerFirstName: normalize(payload.referrerFirstName),
            referrerSurname: normalize(payload.referrerSurname),
            referrerEmail: normalize(payload.referrerEmail),
            referrerPhone: normalize(payload.referrerPhone),
            referrerPosition: normalize(payload.referrerPosition),
            personInitials: normalize(payload.personInitials),
            personAge: normalize(payload.personAge),
            personGender: normalize(payload.personGender),
            diagnosis: normalize(payload.diagnosis),
            currentAccommodation: normalize(payload.currentAccommodation),
            sectioned: normalize(payload.sectioned),
            reasonForPlacement: normalize(payload.reasonForPlacement),
            disagreements: normalize(payload.disagreements),
            timescale: normalize(payload.timescale),
            accommodationType: normalize(payload.accommodationType),
            fundingPosition: normalize(payload.fundingPosition),
            authority: normalize(payload.authority),
            dolCopStatus: normalize(payload.dolCopStatus),
            capacityAssessments: normalize(payload.capacityAssessments),
            levelOfSupport: normalize(payload.levelOfSupport),
        };

        const requiredValues = Object.values(data);

        if (requiredValues.some((value) => !value)) {
            return NextResponse.json(
                { error: 'Please complete all required fields before submitting.' },
                { status: 400 }
            );
        }

        const transporter = createTransporter();
        const smtpUser = process.env.SMTP_USER!;
        const recipientEmail = process.env.REFERRAL_FORM_TO ?? 'info@applecareone.co.uk';
        const fromEmail = process.env.REFERRAL_FORM_FROM ?? process.env.JOB_APPLICATION_FROM ?? smtpUser;
        const companyName = process.env.JOB_APPLICATION_COMPANY_NAME ?? 'Apple Care One';
        const websiteUrl = process.env.AUTO_RESPONSE_WEBSITE_URL
            ?? process.env.JOB_APPLICATION_WEBSITE_URL
            ?? 'https://applecareone.co.uk';
        const logoUrl = process.env.AUTO_RESPONSE_LOGO_URL
            ?? process.env.JOB_APPLICATION_LOGO_URL
            ?? 'https://applecareone.co.uk/assets/icon.png';

        const subject = `Referral Submission from ${data.referrerFirstName} ${data.referrerSurname}`;
        const emailBody = [
            'NEW REFERRAL SUBMISSION',
            '',
            '=== REFERRER DETAILS ===',
            `Name: ${data.referrerFirstName} ${data.referrerSurname}`,
            `Email: ${data.referrerEmail}`,
            `Phone: ${data.referrerPhone}`,
            `Position: ${data.referrerPosition}`,
            '',
            '=== PERSON SUPPORTED ===',
            `Initials: ${data.personInitials}`,
            `Age: ${data.personAge}`,
            `Gender: ${data.personGender}`,
            `Diagnosis/Behaviours: ${data.diagnosis}`,
            '',
            '=== CURRENT POSITION ===',
            `Current Accommodation: ${data.currentAccommodation}`,
            `Sectioned: ${data.sectioned}`,
            `Reason for Placement: ${data.reasonForPlacement}`,
            `Disagreements with Provider: ${data.disagreements}`,
            `Timescale: ${data.timescale}`,
            '',
            '=== ACCOMMODATION REQUIRED ===',
            `Type Required: ${data.accommodationType}`,
            `Funding Position: ${data.fundingPosition}`,
            `Authority/Funding Provider: ${data.authority}`,
            `DOL/COP Status: ${data.dolCopStatus}`,
            `Capacity Assessments: ${data.capacityAssessments}`,
            `Level of Support: ${data.levelOfSupport}`,
        ].join('\n');

        await transporter.sendMail({
            to: recipientEmail,
            from: fromEmail,
            replyTo: data.referrerEmail,
            subject,
            text: emailBody,
        });

        await transporter.sendMail({
            to: data.referrerEmail,
            from: fromEmail,
            replyTo: recipientEmail,
            subject: 'We received your referral message - Apple Care One',
            text: [
                `Hello ${data.referrerFirstName} ${data.referrerSurname},`,
                '',
                'This is an automated response.',
                'We received your message.',
                'Our team will review your message and get back to you as soon as possible.',
                '',
                'Kind regards,',
                'Apple Care One',
            ].join('\n'),
            html: buildAutoResponseHtml({
                companyName,
                fullName: `${data.referrerFirstName} ${data.referrerSurname}`,
                websiteUrl,
                logoUrl,
                recipientEmail,
            }),
        });

        return NextResponse.json({
            message: 'Referral submitted successfully. Our team will review it and contact you soon.',
        });
    } catch (error) {
        console.error('Failed to send referral form email', error);

        return NextResponse.json(
            { error: 'We could not send your referral right now. Please try again later.' },
            { status: 500 }
        );
    }
}