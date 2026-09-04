import { render } from "@react-email/components";
import transporter from "../config/mail.js";
import InvitationEmail from "../emails/InvitationEmail.js";

interface SendInvitationEmailInput {
  to: string;
  organizationName: string;
  token: string;
}

export const sendInvitationEmail = async ({
  to,
  organizationName,
  token,
}: SendInvitationEmailInput) => {
  const invitationUrl =
    `${process.env.CLIENT_URL}/invitations/accept?token=${encodeURIComponent(token)}`;

  const html = await render(
    InvitationEmail({
      organizationName,
      invitationUrl,
    })
  );

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject: `You're invited to join ${organizationName}`,
    html,
  });
};