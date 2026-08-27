export interface CreateInvitationRequest {
    email: string;
    roles: SystemRoleName[];
}

type SystemRoleName =
    | "SYSTEM_ADMIN"
    | "ORG_ADMIN"
    | "ORG_MEMBER";

export interface AcceptInvitationInput {
    token: string;
    name: string;
    password: string;
}