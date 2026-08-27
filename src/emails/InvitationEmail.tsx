import React from "react";

import {
    Body,
    Button,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Link,
    Preview,
    Section,
    Text,
} from "@react-email/components";

interface InvitationEmailProps {
    organizationName: string;
    invitationUrl: string;
}

export default function InvitationEmail({
    organizationName,
    invitationUrl,
}: InvitationEmailProps) {
    return (
        <Html>
            <Head />

            <Preview>
                You're invited to join {organizationName} on Project Intelligence
            </Preview>

            <Body style={styles.body}>
                <Container style={styles.container}>

                    {/* Header */}
                    <Section style={styles.header}>
                        <Text style={styles.logo}>
                            Project Intelligence
                        </Text>
                    </Section>

                    {/* Main content */}
                    <Section style={styles.content}>
                        <Text style={styles.eyebrow}>
                            ORGANIZATION INVITATION
                        </Text>

                        <Heading style={styles.heading}>
                            You're invited to join {organizationName}
                        </Heading>

                        <Text style={styles.text}>
                            You've been invited to join{" "}
                            <strong>{organizationName}</strong> on Project Intelligence.
                        </Text>

                        {/* CTA */}
                        <Section style={styles.buttonSection}>
                            <Button
                                href={invitationUrl}
                                style={styles.button}
                            >
                                Accept Invitation
                            </Button>
                        </Section>

                        <Text style={styles.expiry}>
                            This invitation will expire in 7 days.
                        </Text>

                        <Hr style={styles.divider} />

                        {/* Fallback link */}
                        <Text style={styles.smallText}>
                            If the button above doesn't work, copy and paste
                            the following link into your browser:
                        </Text>

                        <Link
                            href={invitationUrl}
                            style={styles.link}
                        >
                            {invitationUrl}
                        </Link>

                        <Text style={styles.securityText}>
                            If you weren't expecting this invitation, you can
                            safely ignore this email. No account will be created
                            unless you accept the invitation.
                        </Text>
                    </Section>

                    {/* Footer */}
                    <Section style={styles.footer}>
                        <Text style={styles.footerText}>
                            This email was sent by Project Intelligence.
                        </Text>

                        <Text style={styles.footerText}>
                            Please do not reply to this email.
                        </Text>
                    </Section>

                </Container>
            </Body>
        </Html>
    );
}

const styles = {
    body: {
        backgroundColor: "#f4f7f9",
        fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        margin: 0,
        padding: "40px 20px",
    },

    container: {
        maxWidth: "600px",
        margin: "0 auto",
        backgroundColor: "#ffffff",
        borderRadius: "8px",
        overflow: "hidden",
    },

    header: {
        padding: "28px 40px",
        borderBottom: "1px solid #e5e7eb",
    },

    logo: {
        margin: 0,
        fontSize: "24px",
        fontWeight: "700",
        letterSpacing: "-0.5px",
    },

    content: {
        padding: "40px",
    },

    eyebrow: {
        margin: "0 0 12px",
        fontSize: "12px",
        fontWeight: "600",
        letterSpacing: "1px",
    },

    heading: {
        margin: "0 0 20px",
        fontSize: "28px",
        lineHeight: "1.25",
        fontWeight: "700",
    },

    text: {
        margin: "0 0 16px",
        fontSize: "16px",
        lineHeight: "1.6",
    },

    buttonSection: {
        margin: "32px 0",
        textAlign: "center" as const,
    },

    button: {
        backgroundColor: "#2563eb",
        borderRadius: "6px",
        color: "#ffffff",
        display: "inline-block",
        fontSize: "16px",
        fontWeight: "600",
        padding: "13px 24px",
        textDecoration: "none",
    },

    expiry: {
        margin: 0,
        fontSize: "14px",
        lineHeight: "1.5",
    },

    divider: {
        borderColor: "#e5e7eb",
        margin: "32px 0",
    },

    smallText: {
        margin: "0 0 8px",
        fontSize: "13px",
        lineHeight: "1.5",
    },

    link: {
        display: "block",
        fontSize: "13px",
        lineHeight: "1.5",
        wordBreak: "break-all" as const,
    },

    securityText: {
        margin: "28px 0 0",
        fontSize: "13px",
        lineHeight: "1.5",
    },

    footer: {
        padding: "24px 40px",
        borderTop: "1px solid #e5e7eb",
    },

    footerText: {
        margin: "4px 0",
        fontSize: "12px",
        lineHeight: "1.5",
    },
};