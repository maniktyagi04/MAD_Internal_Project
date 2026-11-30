export type SignupDraft = {
  username: string;
  email: string;
  password: string;
  universityOrg?: string;
};

let pendingDraft: SignupDraft | null = null;

export function setSignupDraft(draft: SignupDraft | null) {
  pendingDraft = draft;
}

export function getSignupDraft() {
  return pendingDraft;
}
